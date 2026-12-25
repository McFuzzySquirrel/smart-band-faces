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
package.loaded.lvgl = nil
package.loaded.dataman = nil
local function object(props)
    local o = {props = props or {}}
    function o:clear_flag() end
    function o:add_flag() end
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
        FLAG = {SCROLLABLE=1, CLICKABLE=2, EVENT_BUBBLE=3},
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

panel.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(state == "running" and not timer.paused)
for i = 1, 10 do timer.cb() end
assert(position == 50 and rocket.props.y == 208)
panel.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(state == "result" and timer.paused)
assert(status.props.text == "LAUNCH SCORE: 100")
panel.callback(nil, lvgl.EVENT.SHORT_CLICKED)
for i = 1, 20 do timer.cb() end
panel.callback(nil, lvgl.EVENT.SHORT_CLICKED)
assert(status.props.text == "LAUNCH SCORE: 0")
panel.callback(nil, lvgl.EVENT.SHORT_CLICKED)
for i = 1, 21 do timer.cb() end
assert(position == 95 and direction == -1)
pageOnPause()
assert(state == "ready" and timer.paused and rocket.props.y == 230)
assert(status.props.text == "TAP TO LAUNCH")
pageOnResume()
assert(timer.paused)
`;

fengari.load(`${mock}\n${source}\n${checks}`, "rocket-launch-test")();
console.log("Rocket face checks passed");
