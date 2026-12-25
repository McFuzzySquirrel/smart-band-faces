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
local moon = image(game, "moon.png", 108, 135)
moon:set { zoom = 80 }
label(game, "MOON MISSION", 20, 0xeaf7ff, 20, 20)
local lives_label = label(game, "LIVES 3", 18, 0xffb24c, 225, 22)
local progress_label = label(game, "MOON 0%", 18, 0x94c4e6, 20, 54)
local score_label = label(game, "SCORE 0", 16, 0xeaf7ff, 20, 82)
local best_label = label(game, "BEST 0", 16, 0xeaf7ff, 225, 82)
local hit_label = label(game, "HIT!", 20, 0xff6b6b, 250, 105)
show(hit_label, false)

local lanes = { 38, 146, 254 }
local rocket = image(game, "rocket.png", lanes[2], 285)
local obstacles = {}
for i = 1, 4 do
    local sprite = image(game, "asteroid.png", 0, 0)
    show(sprite, false)
    obstacles[i] = { sprite = sprite, active = false }
end

local lane, lives, ticks, state = 2, 3, 0, "home"
local next_spawn = 40
local hit_until = 0
local score, best, best_dirty, read_failed = 0, 0, false, false
local storage_error
local save_path = "/data/rocket_launch_highscore.txt"
local notice = label(game, "TAP LEFT / RIGHT", 16, 0x9ab8d2, 83, 449)
local function load_best()
    local ok, value, reason = pcall(function()
        local file, err = io.open(save_path, "r")
        if not file then return nil, err end
        local text = file:read("*l")
        local closed, close_error = file:close()
        if not closed then error(close_error or "close failed") end
        local saved = tonumber(text)
        if not saved or saved < 0 or saved ~= math.floor(saved) then
            error("invalid high score")
        end
        return saved
    end)
    if ok and value ~= nil then
        best = value
    elseif not ok or not reason or not reason:lower():find("no such file", 1, true) then
        read_failed = true
        storage_error = "HIGH SCORE UNAVAILABLE"
        notice:set { text = storage_error }
    end
    best_label:set { text = "BEST " .. best }
end
local function save_best()
    if not best_dirty or read_failed then return end
    local ok = pcall(function()
        local file, err = io.open(save_path, "w")
        if not file then error(err or "open failed") end
        local written, write_error = file:write(tostring(best))
        if not written then
            file:close()
            error(write_error or "write failed")
        end
        local closed, close_error = file:close()
        if not closed then error(close_error or "close failed") end
    end)
    if ok then
        best_dirty = false
        storage_error = nil
        notice:set { text = "TAP LEFT / RIGHT" }
    else
        storage_error = "HIGH SCORE NOT SAVED"
        notice:set { text = storage_error }
    end
end
local function add_points(points)
    score = score + points
    score_label:set { text = "SCORE " .. score }
    if score > best then
        best, best_dirty = score, true
        best_label:set { text = "BEST " .. best }
    end
end
load_best()

local return_home, move
local function touch_zone(x, direction)
    local zone = container(game, {
        x = x, y = 110, w = 168, h = 370, bg_opa = lvgl.OPA(0),
        border_width = 0, pad_all = 0,
    })
    zone:add_flag(lvgl.FLAG.CLICKABLE)
    zone:onevent(lvgl.EVENT.ALL, function(_, code)
        if code == lvgl.EVENT.SHORT_CLICKED then move(direction) end
    end)
    return zone
end
local left_zone = touch_zone(0, -1)
local right_zone = touch_zone(168, 1)
button(game, "HOME", 236, 51, 80, 36, 0x314765, function() return_home() end)

local result = container(game, {
    x = 0, y = 0, w = 336, h = 480,
    bg_color = 0x050a19, bg_opa = lvgl.OPA(100), border_width = 0, pad_all = 0,
})
result:clear_flag(lvgl.FLAG.CLICKABLE)
local result_art = image(result, "landed.png", 0, 0)
local result_title = label(result, "", 24, 0xffffff, 25, 23)
local result_detail = label(result, "", 16, 0xeaf7ff, 25, 55)
local result_notice = label(result, "", 16, 0xffb24c, 25, 376)
button(result, "RETRY", 20, 405, 140, 50, 0x176c9c, function() start_game() end)
button(result, "HOME", 176, 405, 140, 50, 0x314765, function() return_home() end)
show(result, false)

local timer
local function finish(won)
    state = won and "won" or "lost"
    timer:pause()
    show(hit_label, false)
    if won then add_points(100) end
    save_best()
    result_art:set { src = dir .. (won and "landed.png" or "wreck.png") }
    result_title:set { text = won and "MOON REACHED!" or "MISSION FAILED" }
    result_detail:set { text = "SCORE " .. score .. "   BEST " .. best }
    result_notice:set { text = storage_error or "" }
    show(result, true)
end
local function spawn()
    for _, obstacle in ipairs(obstacles) do
        if not obstacle.active then
            obstacle.active = true
            obstacle.lane = math.random(3)
            obstacle.y = 145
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
    if hit_until > 0 and ticks >= hit_until then
        show(hit_label, false)
        hit_until = 0
    end
    if ticks == next_spawn then
        spawn()
        local interval = ticks < 200 and 40 or (ticks < 400 and 32 or 26)
        next_spawn = ticks + interval
    end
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
                hit_until = ticks + 12
                show(hit_label, true)
            elseif obstacle.y > 390 then
                obstacle.active = false
                show(obstacle.sprite, false)
                add_points(10)
            end
        end
    end
    if ticks % 10 == 0 then
        progress_label:set { text = "MOON " .. math.min(100, ticks // 6) .. "%" }
        moon:set { zoom = 80 + ticks * 300 // 600 }
    end
    if ticks >= 600 then finish(true) end
end
timer = lvgl.Timer { period = 50, cb = tick }
timer:pause()

start_game = function()
    lane, lives, ticks, state = 2, 3, 0, "playing"
    next_spawn = 40
    hit_until = 0
    show(hit_label, false)
    score = 0
    for _, obstacle in ipairs(obstacles) do
        obstacle.active = false
        show(obstacle.sprite, false)
    end
    rocket:set { x = lanes[lane] }
    lives_label:set { text = "LIVES 3" }
    progress_label:set { text = "MOON 0%" }
    score_label:set { text = "SCORE 0" }
    moon:set { zoom = 80 }
    show(result, false)
    show(home, false)
    show(game, true)
    timer:resume()
end
return_home = function()
    timer:pause()
    save_best()
    state = "home"
    show(game, false)
    show(home, true)
end
move = function(delta)
    if state ~= "playing" then return end
    lane = math.max(1, math.min(3, lane + delta))
    rocket:set { x = lanes[lane] }
end

pageOnPause = function()
    timer:pause()
    save_best()
end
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
