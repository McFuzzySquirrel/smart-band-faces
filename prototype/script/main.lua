local lvgl = require("lvgl")
local dataman = require("dataman")

local root = lvgl.Object(nil, {
    w = 336, h = 480, bg_color = 0x050b1a, bg_opa = lvgl.OPA(100),
    border_width = 0, pad_all = 0,
})
root:clear_flag(lvgl.FLAG.SCROLLABLE)
root:clear_flag(lvgl.FLAG.CLICKABLE)
root:add_flag(lvgl.FLAG.EVENT_BUBBLE)

local function label(text, size, color, y)
    return lvgl.Label(root, {
        text = text, text_color = color,
        text_font = lvgl.Font("MiSans-Demibold", size, "normal"),
        align = { type = lvgl.ALIGN.TOP_MID, x_ofs = 0, y_ofs = y },
    })
end

label("SPACE TEST", 28, 0x72d9ff, 65)
local clock = label("--:--", 48, 0xffffff, 130)
label("TAP THE BUTTON", 20, 0xb9c9e8, 225)

local button = lvgl.Object(root, {
    w = 220, h = 70, radius = 20, bg_color = 0x176c9c,
    bg_opa = lvgl.OPA(100), border_width = 0, pad_all = 0,
    align = { type = lvgl.ALIGN.TOP_MID, x_ofs = 0, y_ofs = 270 },
})
button:clear_flag(lvgl.FLAG.SCROLLABLE)
button:add_flag(lvgl.FLAG.CLICKABLE)
button:add_flag(lvgl.FLAG.EVENT_BUBBLE)
local button_text = lvgl.Label(button, {
    text = "TAP: 0", text_color = 0xffffff,
    text_font = lvgl.Font("MiSans-Demibold", 28, "normal"),
    align = lvgl.ALIGN.CENTER,
})
button_text:add_flag(lvgl.FLAG.EVENT_BUBBLE)
local taps = 0
button:onevent(lvgl.EVENT.ALL, function(_, code)
    if code == lvgl.EVENT.SHORT_CLICKED then
        taps = taps + 1
        button_text:set { text = "TAP: " .. taps }
    end
end)

local hour, minute
local function update_clock()
    if hour ~= nil and minute ~= nil then
        clock:set { text = string.format("%02d:%02d", hour, minute) }
    end
end
dataman.subscribe("timeHour", root, function(_, value)
    if type(value) == "number" then
        hour = (value // 256) % 24
        update_clock()
    end
end)
dataman.subscribe("timeMinute", root, function(_, value)
    if type(value) == "number" then
        minute = (value // 256) % 60
        update_clock()
    end
end)
