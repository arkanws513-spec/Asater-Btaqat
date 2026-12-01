extends Control

var tint := Color("#77dcff")
var lifetime := 0.0
var duration := 0.48
var seed_value := 1.0
var effect_style := 0

func setup(effect_color: Color, strength: float = 1.0, style: int = 0) -> void:
    tint = effect_color
    seed_value = strength
    effect_style = clampi(style, 0, 5)
    queue_redraw()

func _ready() -> void:
    mouse_filter = Control.MOUSE_FILTER_IGNORE
    set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    set_process(true)

func _process(delta: float) -> void:
    lifetime += delta
    if lifetime >= duration:
        queue_free()
        return
    queue_redraw()

func _draw() -> void:
    var progress := clampf(lifetime / duration, 0.0, 1.0)
    var center := size * 0.5
    var max_radius := minf(size.x, size.y) * 0.43
    var radius := lerpf(max_radius * 0.16, max_radius, progress)
    var alpha := 1.0 - progress
    var ring_color := tint
    ring_color.a = alpha * 0.78
    draw_arc(center, radius, 0.0, TAU, 48, ring_color, maxf(1.0, 4.0 * (1.0 - progress)), true)
    match effect_style:
        1:
            _draw_flame(center, radius, max_radius, alpha)
        2:
            _draw_crystals(center, radius, max_radius, alpha)
        3:
            _draw_lightning(center, radius, max_radius, alpha)
        4:
            _draw_shadow(center, radius, max_radius, alpha)
        5:
            _draw_holy_rays(center, radius, max_radius, alpha)
        _:
            _draw_arcane(center, radius, max_radius, alpha)

func _draw_arcane(center: Vector2, radius: float, max_radius: float, alpha: float) -> void:
    for i in range(12):
        var angle := TAU * float(i) / 12.0 + lifetime * 0.45
        var direction := Vector2(cos(angle), sin(angle))
        _draw_spark(center, direction, radius, max_radius, alpha)

func _draw_flame(center: Vector2, radius: float, max_radius: float, alpha: float) -> void:
    for i in range(9):
        var angle := TAU * float(i) / 9.0 + lifetime * 0.7
        var direction := Vector2(cos(angle), sin(angle))
        var base := center + direction * radius * 0.72
        var tip := center + direction * (radius + max_radius * 0.22 * alpha)
        var side := direction.orthogonal() * max_radius * 0.075 * alpha
        var flame := PackedVector2Array([base - side, tip, base + side])
        var color := Color("#fff0a3") if i % 2 == 0 else tint
        color.a = alpha
        draw_colored_polygon(flame, color)

func _draw_crystals(center: Vector2, radius: float, max_radius: float, alpha: float) -> void:
    for i in range(8):
        var angle := TAU * float(i) / 8.0
        var direction := Vector2(cos(angle), sin(angle))
        var side := direction.orthogonal() * max_radius * 0.07 * alpha
        var inner := center + direction * radius * 0.58
        var outer := center + direction * (radius + max_radius * 0.18 * alpha)
        var shard := PackedVector2Array([inner - side, outer, inner + side, inner + direction * max_radius * 0.12])
        draw_colored_polygon(shard, Color(0.75, 0.94, 1.0, alpha))
        draw_line(inner, outer, Color(1.0, 1.0, 1.0, alpha), 1.2, true)

func _draw_lightning(center: Vector2, radius: float, max_radius: float, alpha: float) -> void:
    for i in range(6):
        var angle := TAU * float(i) / 6.0 + lifetime * 0.25
        var direction := Vector2(cos(angle), sin(angle))
        var side := direction.orthogonal()
        var start := center + direction * radius * 0.45
        var end := center + direction * (radius + max_radius * 0.22 * alpha)
        var bolt := PackedVector2Array([start, start + direction * max_radius * 0.14 + side * max_radius * 0.08, end - side * max_radius * 0.05, end])
        draw_polyline(bolt, Color("#f5fbff"), 2.2, true)
        draw_polyline(bolt, Color(tint.r, tint.g, tint.b, alpha), 4.2, true)

func _draw_shadow(center: Vector2, radius: float, max_radius: float, alpha: float) -> void:
    for i in range(7):
        var angle := TAU * float(i) / 7.0 - lifetime * 0.32
        var direction := Vector2(cos(angle), sin(angle))
        var orb := center + direction * radius * 0.82
        draw_circle(orb, max_radius * 0.085 * alpha, Color(tint.r, tint.g, tint.b, alpha * 0.5))
        draw_arc(orb, max_radius * 0.12, 0.0, TAU, 24, Color("#d9c6ff"), 1.4, true)

func _draw_holy_rays(center: Vector2, radius: float, max_radius: float, alpha: float) -> void:
    for i in range(10):
        var angle := TAU * float(i) / 10.0
        var direction := Vector2(cos(angle), sin(angle))
        var inner := center + direction * radius * 0.52
        var outer := center + direction * (radius + max_radius * 0.2 * alpha)
        draw_line(inner, outer, Color("#fff4c2"), 2.0, true)
        draw_circle(outer, maxf(1.0, 2.8 * alpha), tint)

func _draw_spark(center: Vector2, direction: Vector2, radius: float, max_radius: float, alpha: float) -> void:
    var inner := radius * (0.72 + fposmod(direction.x + 1.0, 0.3) * 0.2)
    var outer := inner + max_radius * 0.16 * seed_value * alpha
    var spark := tint
    spark.a = alpha
    draw_line(center + direction * inner, center + direction * outer, spark, 1.4, true)
    draw_circle(center + direction * outer, maxf(0.8, 2.2 * alpha), spark)
