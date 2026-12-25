const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')

function setup(initialBest = 0, failSave = false) {
  const widgets = []
  const timers = new Map()
  const logs = []
  const saved = new Map([['rocket-launch-best', initialBest]])
  let nextTimer = 1
  let face
  const ui = {
    widget: { IMG: 'img', TEXT: 'text', BUTTON: 'button', IMG_TIME: 'time', WIDGET_DELEGATE: 'delegate' },
    show_level: { ONLY_NORMAL: 1, ONLY_AOD: 2 },
    align: { LEFT: 0, CENTER_V: 0 },
    text_style: { ELLIPSIS: 0 },
    prop: { VISIBLE: 'visible', TEXT: 'text', MORE: 'more', SRC: 'src' },
    event: { CLICK_UP: 'click' },
    createWidget(type, props) {
      const item = {
        type, props: { ...props }, visible: true,
        setProperty(prop, value) {
          if (prop === 'visible') this.visible = value
          else if (prop === 'more') Object.assign(this.props, value)
          else this.props[prop] = value
        },
        addEventListener(event, callback) { this[event] = callback },
      }
      widgets.push(item)
      return item
    },
  }
  const sensors = {
    TIME: { hour: 10, minute: 5, day: 25, month: 12 },
    BATTERY: { current: 80 },
    STEP: { current: 1234 },
  }
  const math = Object.create(Math)
  math.random = () => 0
  const context = vm.createContext({
    ui, Math: math, console: { log: (...args) => logs.push(args) },
    localStorage: {
      getItem: (key, fallback) => saved.has(key) ? saved.get(key) : fallback,
      setItem(key, value) {
        if (failSave) throw new Error('test storage failure')
        saved.set(key, value)
      },
    },
    hmSensor: {
      id: { TIME: 'TIME', BATTERY: 'BATTERY', STEP: 'STEP' },
      event: { MINUTEEND: 'minute', CHANGE: 'change' },
      createSensor(id) { return { ...sensors[id], addEventListener() {} } },
    },
    timer: {
      createTimer(delay, repeat, callback) {
        const id = nextTimer++
        timers.set(id, callback)
        return id
      },
      stopTimer(id) { timers.delete(id) },
    },
    WatchFace(value) { face = value },
  })
  const source = fs.readFileSync(path.join(__dirname, 'watchface/index.js'), 'utf8')
    .replace(/^import .*$/gm, '')
  vm.runInContext(source + '\nglobalThis.hooks = { tick, move, start, home, finish, get: () => ({screen, ticks, lane, lives, score, best, hitUntil, gameTimer, storageError, obstacles, hitText, moon, resultArt}) }', context)
  face.build()
  return { hooks: context.hooks, widgets, timers, saved, face, logs }
}

{
  const { hooks, widgets, timers, saved } = setup(30)
  const findButton = (text) => widgets.find((item) => item.type === 'button' && item.props.text === text)
  const delegate = widgets.find((item) => item.type === 'delegate')
  assert.equal(hooks.get().screen, 'home')
  assert.ok(widgets.some((item) => item.props.text === '10:05'))
  findButton('PLAY MOON MISSION').props.click_func()
  assert.equal(hooks.get().screen, 'playing')
  assert.equal(timers.size, 1)
  const leftTouch = widgets.find((item) => item.props.src === 'touch.png' && item.props.x === 0)
  leftTouch.click()
  assert.equal(hooks.get().lane, 0)
  hooks.move(-1)
  assert.equal(hooks.get().lane, 0)
  for (let i = 0; i < 62; i++) hooks.tick()
  assert.equal(hooks.get().lives, 2)
  assert.equal(hooks.get().hitText.visible, true)
  assert.equal(hooks.get().moon.props.src, 'moon-1.png')
  assert.equal(hooks.get().moon.props.w, 110)
  for (let i = 0; i < 12; i++) hooks.tick()
  assert.equal(hooks.get().hitText.visible, false)
  const before = hooks.get().ticks
  delegate.props.pause_call()
  assert.equal(timers.size, 0)
  hooks.tick()
  assert.equal(hooks.get().ticks, before)
  delegate.props.resume_call()
  assert.equal(timers.size, 1)
  while (hooks.get().screen === 'playing') hooks.tick()
  assert.equal(hooks.get().screen, 'lost')
  assert.equal(hooks.get().resultArt.props.src, 'wreck.png')
  assert.equal(timers.size, 0)
  findButton('RETRY').props.click_func()
  assert.equal(hooks.get().lives, 3)
  assert.equal(hooks.get().hitText.visible, false)
  for (let i = 0; i < 600; i++) hooks.tick()
  assert.equal(hooks.get().screen, 'won')
  assert.equal(hooks.get().resultArt.props.src, 'landed.png')
  assert.ok(saved.get('rocket-launch-best') >= 100)
  hooks.home()
  assert.equal(hooks.get().screen, 'home')
  assert.equal(timers.size, 0)
}

{
  const { hooks, logs } = setup(0, true)
  hooks.start()
  hooks.finish(true)
  assert.equal(hooks.get().storageError, 'HIGH SCORE NOT SAVED')
  assert.equal(logs.length, 1)
}

{
  const { hooks, logs } = setup('invalid')
  hooks.start()
  hooks.finish(true)
  assert.equal(hooks.get().storageError, 'HIGH SCORE UNAVAILABLE')
  assert.equal(logs.length, 1)
}

console.log('Bip 6 face checks passed')
