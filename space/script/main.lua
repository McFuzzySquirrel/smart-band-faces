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

local function container(parent, options)
    local object = lvgl.Object(parent, options)
    object:clear_flag(lvgl.FLAG.SCROLLABLE)
    object:add_flag(lvgl.FLAG.EVENT_BUBBLE)
    return object
end
local function show(object, visible)
    if visible then object:clear_flag(lvgl.FLAG.HIDDEN)
    else object:add_flag(lvgl.FLAG.HIDDEN) end
end
local function image(parent, filename, x, y)
    local object = parent:Image { src = dir .. filename, x = x, y = y }
    object:clear_flag(lvgl.FLAG.CLICKABLE)
    object:add_flag(lvgl.FLAG.EVENT_BUBBLE)
    return object
end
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
local function button(parent, text, x, y, w, h, color, action)
    local object = container(parent, {
        x = x, y = y, w = w, h = h, radius = 16,
        bg_color = color, bg_opa = lvgl.OPA(100), border_width = 0, pad_all = 0,
    })
    object:add_flag(lvgl.FLAG.CLICKABLE)
    local title = lvgl.Label(object, {
        text = text, text_color = 0xffffff,
        text_font = lvgl.Font("MiSans-Demibold", 20, "normal"),
        align = lvgl.ALIGN.CENTER,
    })
    title:clear_flag(lvgl.FLAG.CLICKABLE)
    title:add_flag(lvgl.FLAG.EVENT_BUBBLE)
    object:onevent(lvgl.EVENT.ALL, function(_, code)
        if code == lvgl.EVENT.SHORT_CLICKED then action() end
    end)
    return object
end

image(root, "space.png", 0, 0)
local home = container(root, {
    w = 336, h = 480, bg_opa = lvgl.OPA(0), border_width = 0, pad_all = 0,
})
home:clear_flag(lvgl.FLAG.CLICKABLE)
local date = label(home, "-- / --", 18, 0x94c4e6, 26, 30)
local battery = label(home, "BAT --%", 18, 0x94c4e6, 208, 30)
local clock = label(home, "--:--", 56, 0xffffff, 24, 65)
label(home, "STEPS", 16, 0x80a7c7, 27, 149)
local steps = label(home, "--", 27, 0xeaf7ff, 27, 171)
label(home, "ORBIT  /  01", 16, 0x7293b5, 27, 300)
image(home, "rocket.png", 198, 230)

local start_game
button(home, "PLAY MOON MISSION", 20, 365, 296, 70, 0x176c9c,
    function() start_game() end)

local game = container(root, {
    w = 336, h = 480, bg_opa = lvgl.OPA(0), border_width = 0, pad_all = 0,
})
game:clear_flag(lvgl.FLAG.CLICKABLE)
show(game, false)
label(game, "MOON MISSION", 20, 0xeaf7ff, 20, 20)
local lives_label = label(game, "LIVES 3", 18, 0xffb24c, 225, 22)
local progress_label = label(game, "MOON 0%", 18, 0x94c4e6, 20, 54)
image(game, "moon.png", 138, 82)

local lanes = { 50, 146, 242 }
local rocket = image(game, "rocket.png", lanes[2], 285)
local obstacles = {}
for i = 1, 4 do
    local sprite = image(game, "asteroid.png", 0, 0)
    show(sprite, false)
    obstacles[i] = { sprite = sprite, active = false }
end

local lane, lives, ticks, state = 2, 3, 0, "home"
local return_home, move
button(game, "HOME", 236, 51, 80, 36, 0x314765, function() return_home() end)
button(game, "< LEFT", 20, 408, 140, 55, 0x176c9c, function() move(-1) end)
button(game, "RIGHT >", 176, 408, 140, 55, 0x176c9c, function() move(1) end)

local result = container(game, {
    x = 25, y = 172, w = 286, h = 150, radius = 18,
    bg_color = 0x111e37, bg_opa = lvgl.OPA(100), border_width = 0, pad_all = 0,
})
result:clear_flag(lvgl.FLAG.CLICKABLE)
local result_title = label(result, "", 24, 0xffffff, 22, 18)
local result_detail = label(result, "", 16, 0x9ab8d2, 22, 52)
button(result, "RETRY", 32, 90, 222, 44, 0x176c9c, function() start_game() end)
show(result, false)

local timer
local function finish(won)
    state = won and "won" or "lost"
    timer:pause()
    result_title:set { text = won and "MOON REACHED!" or "MISSION FAILED" }
    result_detail:set { text = won and "YOU MADE IT!" or "OUT OF LIVES" }
    show(result, true)
end
local function spawn()
    for _, obstacle in ipairs(obstacles) do
        if not obstacle.active then
            obstacle.active = true
            obstacle.lane = math.random(3)
            obstacle.y = 110
            obstacle.sprite:set {
                src = dir .. (math.random(2) == 1 and "asteroid.png" or "junk.png"),
                x = lanes[obstacle.lane] + 2, y = obstacle.y,
            }
            show(obstacle.sprite, true)
            return
        end
    end
end
local function tick()
    if state ~= "playing" then return end
    ticks = ticks + 1
    if ticks % 20 == 0 then spawn() end
    for _, obstacle in ipairs(obstacles) do
        if obstacle.active then
            obstacle.y = obstacle.y + 6
            obstacle.sprite:set { y = obstacle.y }
            if obstacle.lane == lane and obstacle.y + 40 >= 310 and obstacle.y <= 370 then
                obstacle.active = false
                show(obstacle.sprite, false)
                lives = lives - 1
                lives_label:set { text = "LIVES " .. lives }
                if lives == 0 then finish(false); return end
            elseif obstacle.y > 390 then
                obstacle.active = false
                show(obstacle.sprite, false)
            end
        end
    end
    if ticks % 10 == 0 then
        progress_label:set { text = "MOON " .. math.min(100, ticks // 6) .. "%" }
    end
    if ticks >= 600 then finish(true) end
end
timer = lvgl.Timer { period = 50, cb = tick }
timer:pause()

start_game = function()
    lane, lives, ticks, state = 2, 3, 0, "playing"
    for _, obstacle in ipairs(obstacles) do
        obstacle.active = false
        show(obstacle.sprite, false)
    end
    rocket:set { x = lanes[lane] }
    lives_label:set { text = "LIVES 3" }
    progress_label:set { text = "MOON 0%" }
    show(result, false)
    show(home, false)
    show(game, true)
    timer:resume()
end
return_home = function()
    timer:pause()
    state = "home"
    show(game, false)
    show(home, true)
end
move = function(delta)
    if state ~= "playing" then return end
    lane = math.max(1, math.min(3, lane + delta))
    rocket:set { x = lanes[lane] }
end

pageOnPause = function() timer:pause() end
pageOnResume = function()
    if state == "playing" then timer:resume() end
end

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
