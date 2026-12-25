import ui from '@zos/ui'
import { localStorage } from '@zos/storage'

const NORMAL = ui.show_level.ONLY_NORMAL
const AOD = ui.show_level.ONLY_AOD
const lanes = [46, 173, 300]
const scoreKey = 'rocket-launch-best'
let gameTimer = null
let paused = false
let screen = 'home'
let ticks = 0
let nextSpawn = 40
let lane = 1
let lives = 3
let score = 0
let best = 0
let bestDirty = false
let storageError = ''
let hitUntil = 0
let homeWidgets = []
let gameWidgets = []
let resultWidgets = []
let obstacles = []
let clock, date, batteryText, stepsText, rocket, moon, livesText, progressText
let scoreText, bestText, hitText, noticeText, resultArt, resultTitle, resultDetail, resultNotice
let timeSensor, batterySensor, stepSensor

function visible(item, value) {
  item.setProperty(ui.prop.VISIBLE, value)
}

function groupVisible(group, value) {
  group.forEach((item) => visible(item, value))
}

function image(group, src, x, y, options = {}) {
  const item = ui.createWidget(ui.widget.IMG, { x, y, src, show_level: NORMAL, ...options })
  group.push(item)
  return item
}

function label(group, text, x, y, w, h, size, color) {
  const item = ui.createWidget(ui.widget.TEXT, {
    x, y, w, h, text, text_size: size, color,
    align_h: ui.align.LEFT, align_v: ui.align.CENTER_V,
    text_style: ui.text_style.ELLIPSIS, show_level: NORMAL,
  })
  group.push(item)
  return item
}

function button(group, text, x, y, w, h, color, callback) {
  const item = ui.createWidget(ui.widget.BUTTON, {
    x, y, w, h, text, text_size: 20, color: 0xffffff,
    normal_color: color, press_color: color, radius: 14,
    click_func: callback, show_level: NORMAL,
  })
  group.push(item)
  return item
}

function setText(item, text) {
  item.setProperty(ui.prop.TEXT, text)
}

function loadBest() {
  try {
    const saved = localStorage.getItem(scoreKey, 0)
    if (!Number.isInteger(saved) || saved < 0) throw new Error('Invalid saved score')
    best = saved
  } catch (error) {
    console.log('Rocket Launch: cannot read high score', error)
    storageError = 'HIGH SCORE UNAVAILABLE'
  }
}

function saveBest() {
  if (!bestDirty || storageError === 'HIGH SCORE UNAVAILABLE') return
  try {
    localStorage.setItem(scoreKey, best)
    bestDirty = false
    storageError = ''
  } catch (error) {
    console.log('Rocket Launch: cannot save high score', error)
    storageError = 'HIGH SCORE NOT SAVED'
  }
}

function updateHome() {
  const two = (n) => String(n).padStart(2, '0')
  setText(clock, `${two(timeSensor.hour)}:${two(timeSensor.minute)}`)
  setText(date, `${two(timeSensor.day)} / ${two(timeSensor.month)}`)
  setText(batteryText, `BAT ${batterySensor.current}%`)
  setText(stepsText, String(stepSensor.current))
}

function stopGameTimer() {
  if (gameTimer !== null) {
    timer.stopTimer(gameTimer)
    gameTimer = null
  }
}

function resumeGameTimer() {
  if (screen === 'playing' && !paused && gameTimer === null) {
    gameTimer = timer.createTimer(50, 50, tick, {})
  }
}

function addPoints(points) {
  score += points
  if (score > best) {
    best = score
    bestDirty = true
  }
  setText(scoreText, `SCORE ${score}`)
  setText(bestText, `BEST ${best}`)
}

function home() {
  stopGameTimer()
  saveBest()
  screen = 'home'
  groupVisible(resultWidgets, false)
  groupVisible(gameWidgets, false)
  groupVisible(homeWidgets, true)
  updateHome()
}

function start() {
  stopGameTimer()
  screen = 'playing'
  ticks = 0
  nextSpawn = 40
  lane = 1
  lives = 3
  score = 0
  hitUntil = 0
  obstacles.forEach((item) => { item.active = false })
  groupVisible(homeWidgets, false)
  groupVisible(resultWidgets, false)
  groupVisible(gameWidgets, true)
  obstacles.forEach((item) => visible(item.sprite, false))
  visible(hitText, false)
  rocket.setProperty(ui.prop.MORE, { x: lanes[lane], y: 270 })
  moon.setProperty(ui.prop.MORE, {
    x: 140, y: 83, w: 110, h: 110, pos_x: 45, pos_y: 45, src: 'moon-0.png',
  })
  setText(livesText, 'LIVES 3')
  setText(progressText, 'MOON 0%')
  setText(scoreText, 'SCORE 0')
  setText(bestText, `BEST ${best}`)
  setText(noticeText, storageError || 'TAP LEFT / RIGHT')
  resumeGameTimer()
}

function finish(won) {
  screen = won ? 'won' : 'lost'
  stopGameTimer()
  visible(hitText, false)
  if (won) addPoints(100)
  saveBest()
  resultArt.setProperty(ui.prop.SRC, won ? 'landed.png' : 'wreck.png')
  setText(resultTitle, won ? 'MOON REACHED!' : 'MISSION FAILED')
  setText(resultDetail, `SCORE ${score}    BEST ${best}`)
  setText(resultNotice, storageError)
  groupVisible(gameWidgets, false)
  groupVisible(resultWidgets, true)
}

function move(delta) {
  if (screen !== 'playing') return
  lane = Math.max(0, Math.min(2, lane + delta))
  rocket.setProperty(ui.prop.MORE, { x: lanes[lane], y: 270 })
}

function spawn() {
  const obstacle = obstacles.find((item) => !item.active)
  if (!obstacle) return
  obstacle.active = true
  obstacle.lane = Math.floor(Math.random() * 3)
  obstacle.y = 135
  obstacle.sprite.setProperty(ui.prop.MORE, {
    x: lanes[obstacle.lane] + 2, y: obstacle.y,
    src: Math.random() < 0.5 ? 'asteroid.png' : 'junk.png',
  })
  visible(obstacle.sprite, true)
}

function tick() {
  if (screen !== 'playing' || paused) return
  ticks++
  if (hitUntil && ticks >= hitUntil) {
    hitUntil = 0
    visible(hitText, false)
  }
  if (ticks === nextSpawn) {
    spawn()
    nextSpawn = ticks + (ticks < 200 ? 40 : ticks < 400 ? 32 : 26)
  }
  for (const obstacle of obstacles) {
    if (!obstacle.active) continue
    obstacle.y += 6
    obstacle.sprite.setProperty(ui.prop.MORE, {
      x: lanes[obstacle.lane] + 2, y: obstacle.y,
    })
    if (obstacle.lane === lane && obstacle.y + 40 >= 295 && obstacle.y <= 355) {
      obstacle.active = false
      visible(obstacle.sprite, false)
      lives--
      setText(livesText, `LIVES ${lives}`)
      if (lives === 0) {
        finish(false)
        return
      }
      hitUntil = ticks + 12
      visible(hitText, true)
    } else if (obstacle.y > 370) {
      obstacle.active = false
      visible(obstacle.sprite, false)
      addPoints(10)
    }
  }
  if (ticks % 10 === 0) {
    const frame = Math.min(15, Math.floor(ticks / 40))
    const size = 20 + frame * 6
    const offset = Math.floor((110 - size) / 2)
    moon.setProperty(ui.prop.MORE, {
      x: 140, y: 83, w: 110, h: 110, pos_x: offset, pos_y: offset,
      src: `moon-${frame}.png`,
    })
    setText(progressText, `MOON ${Math.min(100, Math.floor(ticks / 6))}%`)
  }
  if (ticks >= 600) finish(true)
}

function touchZone(x, direction) {
  const zone = image(gameWidgets, 'touch.png', x, 110)
  zone.addEventListener(ui.event.CLICK_UP, () => move(direction))
}

WatchFace({
  build() {
    stopGameTimer()
    saveBest()
    screen = 'home'
    paused = false
    best = 0
    bestDirty = false
    storageError = ''
    homeWidgets = []
    gameWidgets = []
    resultWidgets = []
    obstacles = []
    timeSensor = hmSensor.createSensor(hmSensor.id.TIME)
    batterySensor = hmSensor.createSensor(hmSensor.id.BATTERY)
    stepSensor = hmSensor.createSensor(hmSensor.id.STEP)
    loadBest()

    image(homeWidgets, 'space.png', 0, 0)
    date = label(homeWidgets, '-- / --', 28, 22, 135, 30, 18, 0x94c4e6)
    batteryText = label(homeWidgets, 'BAT --%', 250, 22, 120, 30, 18, 0x94c4e6)
    clock = label(homeWidgets, '--:--', 26, 54, 250, 70, 56, 0xffffff)
    label(homeWidgets, 'STEPS', 28, 134, 100, 25, 16, 0x80a7c7)
    stepsText = label(homeWidgets, '--', 28, 157, 170, 35, 27, 0xeaf7ff)
    label(homeWidgets, 'ORBIT / 01', 28, 280, 150, 25, 16, 0x7293b5)
    image(homeWidgets, 'rocket.png', 225, 210)
    button(homeWidgets, 'PLAY MOON MISSION', 24, 350, 342, 65, 0x176c9c, start)

    image(gameWidgets, 'space.png', 0, 0)
    moon = image(gameWidgets, 'moon-0.png', 140, 83, {
      w: 110, h: 110, pos_x: 45, pos_y: 45,
    })
    rocket = image(gameWidgets, 'rocket.png', lanes[1], 270)
    for (let i = 0; i < 4; i++) {
      obstacles.push({ sprite: image(gameWidgets, 'asteroid.png', 0, 0), active: false })
    }
    label(gameWidgets, 'MOON MISSION', 20, 15, 195, 32, 20, 0xeaf7ff)
    livesText = label(gameWidgets, 'LIVES 3', 270, 15, 105, 32, 18, 0xffb24c)
    progressText = label(gameWidgets, 'MOON 0%', 20, 48, 180, 28, 18, 0x94c4e6)
    scoreText = label(gameWidgets, 'SCORE 0', 20, 76, 165, 25, 16, 0xeaf7ff)
    bestText = label(gameWidgets, 'BEST 0', 265, 76, 105, 25, 16, 0xeaf7ff)
    hitText = label(gameWidgets, 'HIT!', 285, 103, 70, 26, 20, 0xff6b6b)
    noticeText = label(gameWidgets, '', 100, 418, 260, 25, 16, 0x9ab8d2)
    touchZone(0, -1)
    touchZone(195, 1)
    button(gameWidgets, 'HOME', 285, 45, 80, 34, 0x314765, home)

    resultArt = image(resultWidgets, 'landed.png', 0, 0)
    resultTitle = label(resultWidgets, '', 25, 20, 330, 32, 24, 0xffffff)
    resultDetail = label(resultWidgets, '', 25, 52, 330, 28, 16, 0xeaf7ff)
    resultNotice = label(resultWidgets, '', 25, 350, 340, 26, 16, 0xffb24c)
    button(resultWidgets, 'RETRY', 24, 390, 160, 45, 0x176c9c, start)
    button(resultWidgets, 'HOME', 206, 390, 160, 45, 0x314765, home)
    groupVisible(gameWidgets, false)
    groupVisible(resultWidgets, false)

    const digits = Array.from({ length: 10 }, (_, n) => `digit-${n}.png`)
    ui.createWidget(ui.widget.IMG_TIME, {
      hour_zero: 1, hour_startX: 111, hour_startY: 195, hour_array: digits,
      hour_space: 0, hour_align: ui.align.LEFT,
      minute_zero: 1, minute_startX: 195, minute_startY: 195,
      minute_array: digits, minute_space: 0, minute_align: ui.align.LEFT,
      show_level: AOD,
    })
    ui.createWidget(ui.widget.IMG, { x: 181, y: 195, src: 'colon.png', show_level: AOD })
    timeSensor.addEventListener(hmSensor.event.MINUTEEND, updateHome)
    batterySensor.addEventListener(hmSensor.event.CHANGE, updateHome)
    stepSensor.addEventListener(hmSensor.event.CHANGE, updateHome)
    ui.createWidget(ui.widget.WIDGET_DELEGATE, {
      pause_call: () => { paused = true; stopGameTimer(); saveBest() },
      resume_call: () => { paused = false; updateHome(); resumeGameTimer() },
    })
    updateHome()
  },
  onDestroy() {
    stopGameTimer()
    saveBest()
  },
})
