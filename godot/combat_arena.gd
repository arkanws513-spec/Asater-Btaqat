extends Control

var elapsed := 0.0

func _ready() -> void:
    custom_minimum_size = Vector2(300, 104)
    size_flags_horizontal = Control.SIZE_EXPAND_FILL
    mouse_filter = Control.MOUSE_FILTER_IGNORE
    queue_redraw()

func _process(delta: float) -> void:
    elapsed = fmod(elapsed + delta, TAU * 10.0)
    queue_redraw()

func _draw() -> void:
    var center := Vector2(size.x * 0.5, size.y * 0.56)
    var radius := minf(size.x * 0.43, size.y * 0.48)
    var gold := Color("#f2ca78")
    var cyan := Color("#6fdcff")
    var violet := Color("#a88bff")
    draw_set_transform(center, 0.0, Vector2(1.0, 0.48))
    draw_circle(Vector2.ZERO, radius * 1.12, Color(0.08, 0.2, 0.34, 0.18))
    for ring in range(5):
        var r := radius * (0.38 + float(ring) * 0.16)
        var alpha := 0.48 - float(ring) * 0.065
        draw_arc(Vector2.ZERO, r, elapsed * (0.12 if ring % 2 == 0 else -0.1), elapsed * (0.12 if ring % 2 == 0 else -0.1) + TAU, 72, Color(gold.r, gold.g, gold.b, alpha), 1.4 if ring % 2 == 0 else 0.8, true)
    for i in range(12):
        var angle := TAU * float(i) / 12.0 + elapsed * 0.035
        var inner := Vector2(cos(angle), sin(angle)) * radius * 0.42
        var outer := Vector2(cos(angle), sin(angle)) * radius * 0.96
        draw_line(inner, outer, Color(cyan.r, cyan.g, cyan.b, 0.42), 1.2, true)
        draw_circle(outer, 2.0, gold if i % 3 == 0 else cyan)
    for i in range(8):
        var angle := TAU * float(i) / 8.0 - elapsed * 0.11
        var point := Vector2(cos(angle), sin(angle)) * radius * 0.68
        draw_circle(point, 3.0 + 1.2 * sin(elapsed * 2.0 + float(i)), violet if i % 2 == 0 else cyan)
    draw_arc(Vector2.ZERO, radius * 0.22, elapsed * 0.2, elapsed * 0.2 + TAU * 0.72, 48, violet, 2.2, true)
    draw_circle(Vector2.ZERO, radius * 0.09, Color(gold.r, gold.g, gold.b, 0.85))
    draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
    for i in range(18):
        var x := fposmod(float(i) * 73.0 + elapsed * (8.0 + float(i % 3) * 3.0), maxf(1.0, size.x))
        var y := size.y * (0.12 + float((i * 7) % 19) / 24.0)
        var pulse := 0.35 + 0.45 * (0.5 + 0.5 * sin(elapsed * 1.7 + float(i)))
        draw_circle(Vector2(x, y), 1.0 + float(i % 3) * 0.45, Color(cyan.r, cyan.g, cyan.b, pulse))
