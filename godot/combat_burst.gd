extends Control

var tint := Color("#77dcff")
var lifetime := 0.0
var duration := 0.42
var seed_value := 1.0

func setup(effect_color: Color, strength: float = 1.0) -> void:
    tint = effect_color
    seed_value = strength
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
    var max_radius := minf(size.x, size.y) * 0.42
    var radius := lerpf(max_radius * 0.18, max_radius, progress)
    var alpha := 1.0 - progress
    var ring_color := tint
    ring_color.a = alpha * 0.82
    draw_arc(center, radius, 0.0, TAU, 48, ring_color, maxf(1.0, 4.0 * (1.0 - progress)), true)
    for i in range(12):
        var angle := TAU * float(i) / 12.0 + progress * 0.18
        var direction := Vector2(cos(angle), sin(angle))
        var inner := radius * (0.72 + float(i % 3) * 0.08)
        var outer := inner + max_radius * 0.16 * seed_value * (1.0 - progress)
        var spark := tint
        spark.a = alpha
        draw_line(center + direction * inner, center + direction * outer, spark, 1.4, true)
        draw_circle(center + direction * outer, maxf(0.8, 2.2 * alpha), spark)
