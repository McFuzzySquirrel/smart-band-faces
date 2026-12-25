local lvgl = require("lvgl")
local dataman = require("dataman")
local dir = SCRIPT_PATH or "/"

local root = lvgl.Object(nil, {
    w = 336, h = 480, bg_color = 0x050a19, bg_opa = lvgl.OPA(100),
    border_width = 0, pad_all = 0,
})
root:clear_flag(lvgl.FLAG.SCROLLABLE)
root:clear_flag(lvgl.FLAG.CLICKABLE)
root:add_flag(lvgl.FLAG.EVENT_BUBBLE)

local background = root:Image { src = dir .. "space.png" }
background:clear_flag(lvgl.FLAG.CLICKABLE)
background:add_flag(lvgl.FLAG.EVENT_BUBBLE)
local rocket = root:Image { src = dir .. "rocket.png", x = 198, y = 230 }
rocket:clear_flag(lvgl.FLAG.CLICKABLE)
rocket:add_flag(lvgl.FLAG.EVENT_BUBBLE)

local function label(parent, text, size, color, x, y)
    local object = lvgl.Label(parent, {
        text = text, text_color = color,
        text_font = lvgl.Font("MiSans-Demibold", size, "normal"),
        x = x, y = y,
    })
    object:clear_flag(lvgl.FLAG.CLICKABLE)
    object:add_flag(lvgl.FLAG.EVENT_BUBBLE)
    return object
end

local date = label(root, "-- / --", 18, 0x94c4e6, 26, 30)
local battery = label(root, "BAT --%", 18, 0x94c4e6, 208, 30)
local clock = label(root, "--:--", 56, 0xffffff, 24, 65)
label(root, "STEPS", 16, 0x80a7c7, 27, 149)
local steps = label(root, "--", 27, 0xeaf7ff, 27, 171)
label(root, "ORBIT  /  01", 16, 0x7293b5, 27, 300)

local panel = lvgl.Object(root, {
    x = 20, y = 346, w = 296, h = 114, radius = 18,
    bg_color = 0x111e37, bg_opa = lvgl.OPA(100),
    border_width = 0, pad_all = 0,
})
panel:clear_flag(lvgl.FLAG.SCROLLABLE)
panel:add_flag(lvgl.FLAG.CLICKABLE)
panel:add_flag(lvgl.FLAG.EVENT_BUBBLE)
local status = label(panel, "TAP TO LAUNCH", 20, 0xeaf7ff, 20, 14)
local hint = label(panel, "STOP IN THE GOLD ZONE", 16, 0x9ab8d2, 20, 78)

local function bar(x, y, w, h, color)
    local object = lvgl.Object(panel, {
        x = x, y = y, w = w, h = h, radius = 4,
        bg_color = color, bg_opa = lvgl.OPA(100), border_width = 0, pad_all = 0,
    })
    object:clear_flag(lvgl.FLAG.SCROLLABLE)
    object:clear_flag(lvgl.FLAG.CLICKABLE)
    object:add_flag(lvgl.FLAG.EVENT_BUBBLE)
    return object
end
bar(20, 55, 256, 8, 0x314765)
bar(138, 53, 20, 12, 0xffb24c)
local marker = bar(20, 50, 8, 18, 0x72d9ff)

local state, position, direction = "ready", 0, 1
local timer = lvgl.Timer { period = 50, cb = function()
    if state ~= "running" then return end
    position = position + direction * 5
    if position >= 100 then position, direction = 100, -1 end
    if position <= 0 then position, direction = 0, 1 end
    marker:set { x = 20 + math.floor(position * 248 / 100) }
    rocket:set { y = 230 - math.floor(position * 45 / 100) }
end }
timer:pause()

panel:onevent(lvgl.EVENT.ALL, function(_, code)
    if code ~= lvgl.EVENT.SHORT_CLICKED then return end
    if state == "running" then
        state = "result"
        timer:pause()
        local score = math.max(0, 100 - math.abs(position - 50) * 2)
        status:set { text = "LAUNCH SCORE: " .. score }
        hint:set { text = "TAP TO TRY AGAIN" }
    else
        state, position, direction = "running", 0, 1
        marker:set { x = 20 }
        rocket:set { y = 230 }
        status:set { text = "TAP TO STOP" }
        hint:set { text = "AIM FOR THE GOLD ZONE" }
        timer:resume()
    end
end)

pageOnPause = function()
    timer:pause()
    if state == "running" then
        state = "ready"
        position, direction = 0, 1
        marker:set { x = 20 }
        rocket:set { y = 230 }
        status:set { text = "TAP TO LAUNCH" }
        hint:set { text = "STOP IN THE GOLD ZONE" }
    end
end
pageOnResume = function() end

local values = {}
local function subscribe(name, key, update)
    dataman.subscribe(name, root, function(_, value)
        if type(value) == "number" then
            values[key] = value // 256
            update()
        end
    end)
end
local function update_clock()
    if values.hour ~= nil and values.minute ~= nil then
        clock:set { text = string.format("%02d:%02d", values.hour % 24, values.minute % 60) }
    end
end
local function update_date()
    if values.day ~= nil and values.month ~= nil then
        date:set { text = string.format("%02d / %02d", values.day, values.month) }
    end
end
subscribe("timeHour", "hour", update_clock)
subscribe("timeMinute", "minute", update_clock)
subscribe("dateDay", "day", update_date)
subscribe("dateMonth", "month", update_date)
subscribe("systemStatusBattery", "battery", function()
    battery:set { text = "BAT " .. math.max(0, math.min(100, values.battery)) .. "%" }
end)
subscribe("healthStepCount", "steps", function()
    steps:set { text = tostring(math.max(0, values.steps)) }
end)
