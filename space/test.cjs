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
local saved_data = "30"
local fail_write = false
local fail_read = false
io = {
    open = function(_, mode)
        if mode == "r" and fail_read then return nil, "permission denied" end
        if mode == "r" and not saved_data then return nil, "No such file or directory" end
        if mode == "w" and fail_write then return nil, "permission denied" end
        return {
            read = function() return saved_data end,
            write = function(self, value) saved_data = value; return self end,
            close = function() return true end,
        }
    end,
}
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

local play, retry, home_button, result_home
for _, o in ipairs(objects) do
    if o.props.w == 296 and o.props.h == 70 then play = o end
    if o.props.w == 140 and o.props.x == 20 and o.props.y == 405 then retry = o end
    if o.props.w == 140 and o.props.x == 176 and o.props.y == 405 then result_home = o end
    if o.props.w == 80 and o.props.h == 36 then home_button = o end
end
assert(play and left_zone and right_zone and retry and home_button and result_home and game.flags[lvgl.FLAG.HIDDEN])
assert(left_zone.props.x == 0 and right_zone.props.x == 168)
assert(left_zone.props.y == 110 and left_zone.props.h == 370)
assert(best == 30 and best_label.props.text == "BEST 30")
play.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(state == "playing" and not timer.paused)
assert(home.flags[lvgl.FLAG.HIDDEN] and not game.flags[lvgl.FLAG.HIDDEN])
left_zone.callback(nil, lvgl.EVENT.SHORT_CLICKED)
left_zone.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(lane == 1 and rocket.props.x == lanes[1])
right_zone.callback(nil, lvgl.EVENT.SHORT_CLICKED)
right_zone.callback(nil, lvgl.EVENT.SHORT_CLICKED)
right_zone.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(lane == 3 and rocket.props.x == lanes[3])

obstacles[1].active, obstacles[1].lane, obstacles[1].y = true, 1, 389
tick(); tick()
assert(score == 10 and score_label.props.text == "SCORE 10" and best == 30)
local function hit()
    obstacles[1].active, obstacles[1].lane, obstacles[1].y = true, lane, 270
    tick()
end
hit()
assert(lives == 2 and lives_label.props.text == "LIVES 2")
assert(not hit_label.flags[lvgl.FLAG.HIDDEN])
for i = 1, 11 do tick() end
assert(lives == 2 and not hit_label.flags[lvgl.FLAG.HIDDEN])
hit()
assert(lives == 1 and not hit_label.flags[lvgl.FLAG.HIDDEN])
for i = 1, 11 do tick() end
assert(not hit_label.flags[lvgl.FLAG.HIDDEN])
tick()
assert(hit_label.flags[lvgl.FLAG.HIDDEN])
hit()
assert(state == "lost" and lives == 0 and timer.paused)
assert(hit_label.flags[lvgl.FLAG.HIDDEN])
assert(result_title.props.text == "MISSION FAILED" and not result.flags[lvgl.FLAG.HIDDEN])
assert(result_art.props.src == dir .. "wreck.png")
move(-1)
assert(lane == 3)
retry.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(lives == 3 and lane == 2 and result.flags[lvgl.FLAG.HIDDEN])
assert(hit_label.flags[lvgl.FLAG.HIDDEN] and hit_until == 0)
add_points(40)
pageOnPause()
assert(timer.paused and saved_data == "40" and not best_dirty)
pageOnResume()
assert(not timer.paused)
fail_write = true
add_points(10)
pageOnPause()
assert(best_dirty and notice.props.text == "HIGH SCORE NOT SAVED")
fail_write = false
save_best()
assert(saved_data == "50" and not best_dirty)
best = 0
load_best()
assert(best == 50 and best_label.props.text == "BEST 50")
retry.callback(nil, lvgl.EVENT.SHORT_CLICKED)
local spawn_ticks = {}
spawn = function() spawn_ticks[#spawn_ticks + 1] = ticks end
for i = 1, 599 do tick() end
assert(state == "playing" and progress_label.props.text == "MOON 98%")
assert(moon.props.zoom >= 370)
assert(spawn_ticks[1] == 40 and spawn_ticks[2] == 80)
for i = 2, #spawn_ticks do
    local elapsed = spawn_ticks[i] - spawn_ticks[i - 1]
    local previous = spawn_ticks[i - 1]
    assert(elapsed == (previous < 200 and 40 or (previous < 400 and 32 or 26)))
    assert(elapsed >= 26)
end
tick()
assert(state == "won" and timer.paused and progress_label.props.text == "MOON 100%")
assert(result_title.props.text == "MOON REACHED!" and score == 100 and saved_data == "100")
assert(result_art.props.src == dir .. "landed.png")
result_home.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(state == "home" and not home.flags[lvgl.FLAG.HIDDEN])
assert(game.flags[lvgl.FLAG.HIDDEN])
pageOnResume()
assert(timer.paused)
saved_data = nil
best, read_failed = 0, false
load_best()
assert(best == 0 and not read_failed)
saved_data, fail_read = "900", true
load_best()
assert(read_failed and notice.props.text == "HIGH SCORE UNAVAILABLE")
add_points(1000)
save_best()
assert(saved_data == "900")
start_game()
finish(false)
assert(result_notice.props.text == "HIGH SCORE UNAVAILABLE")
`;

fengari.load(`${mock}\n${source}\n${checks}`, "rocket-launch-test")();
console.log("Rocket face checks passed");
