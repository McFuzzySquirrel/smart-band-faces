const fs = require("node:fs");
const path = require("node:path");

if (!process.argv[2]) {
  throw new Error("Pass the path to Band Face Viewer's fengari-web.js");
}
global.window = global;
const fengari = require(path.resolve(process.argv[2]));
const source = fs.readFileSync(path.join(__dirname, "script/main.lua"), "utf8");

const mock = `
local subscriptions = {}
local objects = {}
package.loaded.lvgl = nil
package.loaded.dataman = nil
local function object(props)
    local o = {props = props or {}, flags = {}}
    objects[#objects + 1] = o
    function o:clear_flag(flag) self.flags[flag] = nil end
    function o:add_flag(flag) self.flags[flag] = true end
    function o:set(values)
        for key, value in pairs(values) do self.props[key] = value end
    end
    function o:onevent(_, callback) self.callback = callback end
    function o:Image(props) return object(props) end
    return o
end
package.preload.lvgl = function()
    return {
        Object = function(_, props) return object(props) end,
        Label = function(_, props) return object(props) end,
        Timer = function(props)
            props.paused = false
            function props:pause() self.paused = true end
            function props:resume() self.paused = false end
            return props
        end,
        Font = function() return {} end,
        OPA = function(value) return value end,
        FLAG = {SCROLLABLE=1, CLICKABLE=2, EVENT_BUBBLE=3, HIDDEN=4},
        EVENT = {ALL=1, SHORT_CLICKED=2},
        ALIGN = {CENTER=1},
    }
end
package.preload.dataman = function()
    return {subscribe = function(name, _, callback) subscriptions[name] = callback end}
end
`;

const checks = `
assert(clock.props.text == "--:--")
subscriptions.timeHour(nil, 23 * 256)
subscriptions.timeMinute(nil, 5 * 256)
assert(clock.props.text == "23:05")
subscriptions.dateDay(nil, 4 * 256)
subscriptions.dateMonth(nil, 12 * 256)
assert(date.props.text == "04 / 12")
subscriptions.systemStatusBattery(nil, 85 * 256)
subscriptions.healthStepCount(nil, 6420 * 256)
assert(battery.props.text == "BAT 85%" and steps.props.text == "6420")

local play, left, right, retry, home_button
for _, o in ipairs(objects) do
    if o.props.w == 296 and o.props.h == 70 then play = o end
    if o.props.w == 140 and o.props.x == 20 then left = o end
    if o.props.w == 140 and o.props.x == 176 then right = o end
    if o.props.w == 222 and o.props.h == 44 then retry = o end
    if o.props.w == 80 and o.props.h == 36 then home_button = o end
end
assert(play and left and right and retry and home_button and game.flags[lvgl.FLAG.HIDDEN])
play.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(state == "playing" and not timer.paused)
assert(home.flags[lvgl.FLAG.HIDDEN] and not game.flags[lvgl.FLAG.HIDDEN])
left.callback(nil, lvgl.EVENT.SHORT_CLICKED)
left.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(lane == 1 and rocket.props.x == lanes[1])
right.callback(nil, lvgl.EVENT.SHORT_CLICKED)
right.callback(nil, lvgl.EVENT.SHORT_CLICKED)
right.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(lane == 3 and rocket.props.x == lanes[3])

local function hit()
    obstacles[1].active, obstacles[1].lane, obstacles[1].y = true, lane, 270
    tick()
end
hit()
assert(lives == 2 and lives_label.props.text == "LIVES 2")
tick()
assert(lives == 2)
hit(); hit()
assert(state == "lost" and lives == 0 and timer.paused)
assert(result_title.props.text == "MISSION FAILED" and not result.flags[lvgl.FLAG.HIDDEN])
move(-1)
assert(lane == 3)
retry.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(lives == 3 and lane == 2 and result.flags[lvgl.FLAG.HIDDEN])
pageOnPause()
assert(timer.paused)
pageOnResume()
assert(not timer.paused)
spawn = function() end
for i = 1, 599 do tick() end
assert(state == "playing" and progress_label.props.text == "MOON 98%")
tick()
assert(state == "won" and timer.paused and progress_label.props.text == "MOON 100%")
assert(result_title.props.text == "MOON REACHED!")
home_button.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(state == "home" and not home.flags[lvgl.FLAG.HIDDEN])
assert(game.flags[lvgl.FLAG.HIDDEN])
pageOnResume()
assert(timer.paused)
`;

fengari.load(`${mock}\n${source}\n${checks}`, "rocket-launch-test")();
console.log("Rocket face checks passed");
