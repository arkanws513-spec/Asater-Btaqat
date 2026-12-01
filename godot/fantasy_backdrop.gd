extends Control

var elapsed := 0.0
var redraw_clock := 0.0

func _ready() -> void:
    mouse_filter = Control.MOUSE_FILTER_IGNORE
    set_process(true)

func _process(delta: float) -> void:
    elapsed += delta
    redraw_clock += delta
    if redraw_clock >= 0.05:
        redraw_clock = 0.0
        queue_redraw()

func _draw() -> void:
    var w := size.x
    var h := size.y
    if w < 2.0 or h < 2.0:
        return
    draw_rect(Rect2(Vector2.ZERO, size), Color("#050916"))
    for band in range(18):
        var y := float(band) * h / 18.0
        var blend := float(band) / 18.0
        var color := Color("#111b3b").lerp(Color("#090d1c"), blend)
        draw_rect(Rect2(0, y, w, h / 18.0 + 1.0), color)
    _draw_nebula(Vector2(w * 0.18, h * 0.24), minf(w, h) * 0.42, Color("#5639a5"), 0.10)
    _draw_nebula(Vector2(w * 0.88, h * 0.48), minf(w, h) * 0.36, Color("#087b9a"), 0.08)
    _draw_stars(w, h)
    _draw_distant_spires(w, h)
    _draw_floating_islands(w, h)
    _draw_arcane_seal(Vector2(w * 0.5, h * 0.48), minf(w, h) * 0.29)
    _draw_foreground_ruins(w, h)

func _draw_nebula(center: Vector2, radius: float, color: Color, alpha: float) -> void:
    for i in range(9, 0, -1):
        var r := radius * float(i) / 9.0
        var tint := color
        tint.a = alpha * (1.0 - float(i) / 11.0)
        draw_circle(center, r, tint)

func _draw_stars(w: float, h: float) -> void:
    for i in range(74):
        var x := fposmod(float(i * 83 + 19), maxf(1.0, w))
        var y := fposmod(float(i * 137 + 47), maxf(1.0, h * 0.78))
        var pulse := 0.45 + 0.35 * sin(elapsed * (0.7 + float(i % 5) * 0.17) + float(i))
        var radius := 0.7 + float(i % 4) * 0.34
        var tint := Color("#d7e8ff")
        tint.a = pulse
        draw_circle(Vector2(x, y), radius, tint)
        if i % 13 == 0:
            draw_line(Vector2(x - 4, y), Vector2(x + 4, y), Color(0.65, 0.82, 1.0, pulse * 0.5), 1.0)
            draw_line(Vector2(x, y - 4), Vector2(x, y + 4), Color(0.65, 0.82, 1.0, pulse * 0.5), 1.0)

func _draw_distant_spires(w: float, h: float) -> void:
    var base := h * 0.70
    for i in range(11):
        var x := float(i) * w / 10.0
        var tower_h := h * (0.08 + float((i * 7) % 5) * 0.025)
        var width := maxf(8.0, w * 0.035)
        var points := PackedVector2Array([
            Vector2(x - width, base), Vector2(x - width * 0.58, base - tower_h * 0.72),
            Vector2(x, base - tower_h), Vector2(x + width * 0.58, base - tower_h * 0.72),
            Vector2(x + width, base)
        ])
        draw_colored_polygon(points, Color("#111c38"))
        draw_line(Vector2(x, base - tower_h * 0.82), Vector2(x, base - tower_h * 0.25), Color(0.31, 0.55, 0.82, 0.20), 1.2)
        if i % 3 == 0:
            draw_circle(Vector2(x, base - tower_h * 0.58), 2.2, Color("#78d9ff"))

func _draw_floating_islands(w: float, h: float) -> void:
    for i in range(3):
        var x := w * (0.17 + float(i) * 0.34) + sin(elapsed * 0.35 + float(i)) * 5.0
        var y := h * (0.31 + float(i % 2) * 0.13)
        var points := PackedVector2Array([
            Vector2(x - 38, y), Vector2(x - 23, y - 9), Vector2(x + 19, y - 8),
            Vector2(x + 40, y), Vector2(x + 12, y + 14), Vector2(x - 17, y + 23)
        ])
        draw_colored_polygon(points, Color("#182b4b"))
        draw_line(Vector2(x - 26, y - 1), Vector2(x + 28, y - 1), Color("#78bfe8"), 1.1)
        for j in range(3):
            var drop := Vector2(x + float(j - 1) * 12.0, y + 19.0 + sin(elapsed + float(j)) * 3.0)
            draw_line(drop, drop + Vector2(0, 13), Color(0.27, 0.71, 0.91, 0.36), 1.3)

func _draw_arcane_seal(center: Vector2, radius: float) -> void:
    for i in range(3):
        var rr := radius * (0.72 + float(i) * 0.16)
        draw_arc(center, rr, 0.0, TAU, 100, Color(0.37, 0.62, 0.91, 0.09 + float(i) * 0.025), 1.0, true)
    for i in range(12):
        var angle := TAU * float(i) / 12.0 + elapsed * 0.025
        var direction := Vector2(cos(angle), sin(angle))
        draw_line(center + direction * radius * 0.69, center + direction * radius * 0.91, Color(0.56, 0.76, 1.0, 0.16), 1.0)
        draw_circle(center + direction * radius * 0.93, 2.0, Color(0.54, 0.79, 1.0, 0.22))

func _draw_foreground_ruins(w: float, h: float) -> void:
    var ground := h * 0.83
    draw_colored_polygon(PackedVector2Array([
        Vector2(0, ground + 28), Vector2(w * 0.18, ground - 8), Vector2(w * 0.34, ground + 12),
        Vector2(w * 0.63, ground - 5), Vector2(w * 0.82, ground + 7), Vector2(w, ground - 18),
        Vector2(w, h), Vector2(0, h)
    ]), Color("#080e20"))
    for i in range(7):
        var x := float(i) * w / 6.0
        draw_line(Vector2(x, ground + 5), Vector2(x + 12, h), Color(0.24, 0.39, 0.62, 0.18), 1.0)
