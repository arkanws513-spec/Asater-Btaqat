extends Control

@export var card_id: String = "c01":
    set(value):
        card_id = value
        queue_redraw()

func _ready() -> void:
    mouse_filter = Control.MOUSE_FILTER_IGNORE
    custom_minimum_size = Vector2(72, 72)
    queue_redraw()

func _notification(what: int) -> void:
    if what == NOTIFICATION_RESIZED:
        pivot_offset = size * 0.5

func _draw() -> void:
    var side := minf(size.x, size.y)
    if side <= 2.0:
        return
    var center := size * 0.5
    var radius := side * 0.36
    var index := _card_index()
    var profile := _art_profile(card_id)
    var accent: Color = profile["color"]
    var highlight := accent.lerp(Color("#fff0c2"), 0.52)
    var shadow := accent.darkened(0.62)

    draw_rect(Rect2(Vector2.ZERO, size), Color("#081326"))
    draw_circle(center, radius * 1.34, Color(accent.r, accent.g, accent.b, 0.12))
    for ring in range(3):
        var ring_radius := radius * (0.72 + float(ring) * 0.29)
        draw_arc(center, ring_radius, 0.0, TAU, 56, Color(highlight.r, highlight.g, highlight.b, 0.36 - ring * 0.08), 1.1, true)
    _draw_hero_silhouette(index % 15, center, radius, accent, highlight, shadow)
    _draw_motif(index % 15, center, radius * 0.78, accent, highlight, shadow)
    _draw_sparks(center, radius, highlight)
    draw_rect(Rect2(Vector2(1, 1), size - Vector2(2, 2)), Color("#d8b76a"), false, 1.4, true)
    var inner_rect := Rect2(Vector2(4, 4), size - Vector2(8, 8))
    draw_rect(inner_rect, Color(0.39, 0.68, 0.91, 0.32), false, 1.0, true)
    var corner := minf(size.x, size.y) * 0.13
    var gold := Color("#f5d58c")
    draw_line(Vector2(3, corner), Vector2(3, 3), gold, 2.0, true)
    draw_line(Vector2(3, 3), Vector2(corner, 3), gold, 2.0, true)
    draw_line(Vector2(size.x - corner, 3), Vector2(size.x - 3, 3), gold, 2.0, true)
    draw_line(Vector2(size.x - 3, 3), Vector2(size.x - 3, corner), gold, 2.0, true)
    draw_line(Vector2(3, size.y - corner), Vector2(3, size.y - 3), gold, 2.0, true)
    draw_line(Vector2(3, size.y - 3), Vector2(corner, size.y - 3), gold, 2.0, true)
    draw_line(Vector2(size.x - corner, size.y - 3), Vector2(size.x - 3, size.y - 3), gold, 2.0, true)
    draw_line(Vector2(size.x - 3, size.y - corner), Vector2(size.x - 3, size.y - 3), gold, 2.0, true)
    draw_circle(Vector2(size.x * 0.5, 5), 2.0, highlight)
    draw_circle(Vector2(size.x * 0.5, size.y - 5), 2.0, highlight)

func _card_index() -> int:
    var suffix := card_id.substr(1) if card_id.length() > 1 else "1"
    var number := maxi(0, int(suffix) - 1)
    if card_id.begins_with("t"):
        number += 15
    return number

func _art_profile(id: String) -> Dictionary:
    match id:
        "c02", "c26", "t01", "t10", "t13":
            return {"element":"نار","color":Color("#ff7043")}
        "c25", "t05", "t08":
            return {"element":"جليد","color":Color("#72dfff")}
        "c06", "c12", "t04", "t07":
            return {"element":"برق","color":Color("#ffe36e")}
        "c04", "c14", "c22", "c29", "t03", "t06", "t09", "t12":
            return {"element":"ظل","color":Color("#b58cff")}
        "c01", "c03", "c09", "c16", "c19", "c24", "c27", "c28", "t02", "t11", "t14", "t15":
            return {"element":"نور","color":Color("#ffe8a1")}
        "c05", "c11", "c21":
            return {"element":"أرض","color":Color("#9acb83")}
        _:
            return {"element":"أثير","color":Color("#77bfe8")}

func _draw_cape(kind: int, c: Vector2, r: float, accent: Color, dark: Color) -> void:
    var cape_color := dark
    cape_color.a = 0.88
    var cape := PackedVector2Array()
    match kind % 5:
        0:
            cape = PackedVector2Array([c + Vector2(-r * 0.55, r * 0.08), c + Vector2(r * 0.55, r * 0.08), c + Vector2(r * 0.72, r * 1.08), c + Vector2(0, r * 0.82), c + Vector2(-r * 0.72, r * 1.08)])
        1:
            cape = PackedVector2Array([c + Vector2(-r * 0.5, r * 0.12), c + Vector2(r * 0.5, r * 0.12), c + Vector2(r * 0.94, r * 0.92), c + Vector2(r * 0.12, r * 0.7), c + Vector2(-r * 0.9, r * 0.88)])
        2:
            cape = PackedVector2Array([c + Vector2(-r * 0.5, r * 0.1), c + Vector2(r * 0.5, r * 0.1), c + Vector2(r * 0.52, r * 1.12), c + Vector2(0, r * 0.72), c + Vector2(-r * 0.52, r * 1.12)])
        3:
            cape = PackedVector2Array([c + Vector2(-r * 0.52, r * 0.1), c + Vector2(r * 0.52, r * 0.1), c + Vector2(r * 1.0, r * 0.72), c + Vector2(0, r * 0.98), c + Vector2(-r * 1.0, r * 0.72)])
        _:
            cape = PackedVector2Array([c + Vector2(-r * 0.48, r * 0.1), c + Vector2(r * 0.48, r * 0.1), c + Vector2(r * 0.64, r * 0.9), c + Vector2(0, r * 1.18), c + Vector2(-r * 0.64, r * 0.9)])
    draw_colored_polygon(cape, cape_color)
    draw_line(cape[0], cape[4], Color(accent.r, accent.g, accent.b, 0.68), 1.6, true)
    draw_line(cape[1], cape[2], Color(accent.r, accent.g, accent.b, 0.68), 1.6, true)

func _draw_weapon(kind: int, c: Vector2, r: float, metal: Color, glow: Color) -> void:
    var hand := c + Vector2(r * 0.7, r * 0.36)
    var tip := c + Vector2(r * 1.12, -r * 0.9)
    match kind % 6:
        0:
            draw_line(hand, tip, metal, maxf(2.0, r * 0.07), true)
            draw_line(hand.lerp(tip, 0.24), tip, glow, 1.4, true)
            draw_line(hand + Vector2(-r * 0.13, r * 0.12), hand + Vector2(r * 0.13, -r * 0.12), metal, 2.2, true)
        1:
            draw_line(c + Vector2(-r * 0.78, r * 0.34), c + Vector2(-r * 1.08, -r * 0.68), metal, 3.0, true)
            draw_arc(c + Vector2(-r * 1.08, -r * 0.72), r * 0.18, PI, TAU, 24, glow, 2.0, true)
        2:
            draw_line(c + Vector2(r * 0.72, r * 0.2), c + Vector2(r * 1.18, -r * 0.64), metal, 3.0, true)
            draw_line(c + Vector2(r * 1.18, -r * 0.64), c + Vector2(r * 1.34, -r * 0.98), glow, 2.0, true)
            draw_circle(c + Vector2(r * 1.18, -r * 0.64), r * 0.09, glow)
        3:
            draw_line(c + Vector2(-r * 0.7, r * 0.28), c + Vector2(-r * 1.18, -r * 0.68), metal, 3.0, true)
            draw_line(c + Vector2(-r * 1.18, -r * 0.68), c + Vector2(-r * 0.9, -r * 0.48), glow, 2.0, true)
            draw_line(c + Vector2(-r * 1.18, -r * 0.68), c + Vector2(-r * 1.28, -r * 0.34), glow, 2.0, true)
        4:
            draw_arc(c + Vector2(r * 0.92, -r * 0.15), r * 0.32, -PI * 0.72, PI * 0.72, 32, metal, 3.0, true)
            draw_line(c + Vector2(r * 0.72, r * 0.2), c + Vector2(r * 0.82, -r * 0.02), glow, 2.0, true)
        _:
            draw_line(c + Vector2(-r * 0.72, r * 0.2), c + Vector2(-r * 1.08, -r * 0.72), metal, 3.2, true)
            draw_circle(c + Vector2(-r * 1.08, -r * 0.72), r * 0.13, glow)
            draw_arc(c + Vector2(-r * 1.08, -r * 0.72), r * 0.22, 0.0, TAU, 24, metal, 1.5, true)

func _draw_hero_silhouette(kind: int, c: Vector2, r: float, accent: Color, hi: Color, dark: Color) -> void:
    var body := accent.darkened(0.48)
    body.a = 0.82
    var metal := hi.darkened(0.18)
    metal.a = 0.88
    _draw_cape(kind, c, r, accent, dark)
    _draw_weapon(kind, c, r, metal, hi)
    var shoulder := PackedVector2Array([
        c + Vector2(-r * 0.92, r * 0.78), c + Vector2(-r * 0.76, r * 0.24),
        c + Vector2(-r * 0.32, r * 0.02), c + Vector2(r * 0.32, r * 0.02),
        c + Vector2(r * 0.76, r * 0.24), c + Vector2(r * 0.92, r * 0.78)
    ])
    draw_colored_polygon(shoulder, body)
    draw_line(c + Vector2(-r * 0.76, r * 0.27), c + Vector2(-r * 0.28, r * 0.1), metal, 1.8, true)
    draw_line(c + Vector2(r * 0.28, r * 0.1), c + Vector2(r * 0.76, r * 0.27), metal, 1.8, true)
    draw_rect(Rect2(c + Vector2(-r * 0.22, -r * 0.06), Vector2(r * 0.44, r * 0.44)), dark)
    var chest := PackedVector2Array([
        c + Vector2(-r * 0.27, r * 0.08), c + Vector2(0, r * 0.18),
        c + Vector2(r * 0.27, r * 0.08), c + Vector2(r * 0.2, r * 0.58),
        c + Vector2(0, r * 0.7), c + Vector2(-r * 0.2, r * 0.58)
    ])
    draw_colored_polygon(chest, body.lightened(0.12))
    draw_line(c + Vector2(0, r * 0.2), c + Vector2(0, r * 0.62), metal, 1.6, true)
    draw_line(c + Vector2(-r * 0.17, r * 0.34), c + Vector2(r * 0.17, r * 0.34), metal, 1.2, true)
    draw_circle(c + Vector2(0, r * 0.43), r * 0.07, hi)
    draw_circle(c + Vector2(0, -r * 0.38), r * 0.32, body)
    draw_arc(c + Vector2(0, -r * 0.39), r * 0.33, PI, TAU, 32, metal, 2.0, true)
    var helm := PackedVector2Array([
        c + Vector2(-r * 0.36, -r * 0.37), c + Vector2(-r * 0.22, -r * 0.72),
        c + Vector2(0, -r * 0.88), c + Vector2(r * 0.22, -r * 0.72),
        c + Vector2(r * 0.36, -r * 0.37), c + Vector2(0, -r * 0.2)
    ])
    draw_colored_polygon(helm, metal)
    draw_line(c + Vector2(-r * 0.19, -r * 0.39), c + Vector2(r * 0.19, -r * 0.39), hi, 1.4, true)
    draw_circle(c + Vector2(-r * 0.13, -r * 0.35), maxf(1.0, r * 0.045), hi)
    draw_circle(c + Vector2(r * 0.13, -r * 0.35), maxf(1.0, r * 0.045), hi)
    if kind % 3 == 0:
        draw_line(c + Vector2(-r * 0.25, -r * 0.62), c + Vector2(-r * 0.56, -r * 0.96), metal, 2.2, true)
        draw_line(c + Vector2(r * 0.25, -r * 0.62), c + Vector2(r * 0.56, -r * 0.96), metal, 2.2, true)
    elif kind % 3 == 1:
        draw_line(c + Vector2(0, -r * 0.82), c + Vector2(0, -r * 1.12), hi, 2.0, true)
        draw_circle(c + Vector2(0, -r * 1.08), r * 0.07, hi)
    else:
        draw_arc(c + Vector2(0, -r * 0.42), r * 0.49, PI * 1.08, PI * 1.92, 28, hi, 2.0, true)

func _draw_motif(kind: int, c: Vector2, r: float, a: Color, hi: Color, dark: Color) -> void:
    match kind:
        0:
            for i in range(12):
                var angle := TAU * float(i) / 12.0
                draw_line(c + Vector2(cos(angle), sin(angle)) * r * 0.55, c + Vector2(cos(angle), sin(angle)) * r * 1.12, hi, 2.0, true)
            _draw_star(c, r * 0.72, 8, 0.48, a)
            draw_circle(c, r * 0.19, hi)
        1:
            _draw_poly([c + Vector2(0, -r * 1.05), c + Vector2(r * 0.55, -r * 0.05), c + Vector2(r * 0.25, r * 0.82), c + Vector2(0, r * 0.52), c + Vector2(-r * 0.28, r * 0.9), c + Vector2(-r * 0.52, 0)], a)
            _draw_poly([c + Vector2(0, -r * 0.58), c + Vector2(r * 0.22, 0), c + Vector2(0, r * 0.45), c + Vector2(-r * 0.2, 0)], hi)
        2:
            _draw_poly([c + Vector2(0, -r), c + Vector2(r * 0.68, -r * 0.18), c + Vector2(r * 0.12, r), c + Vector2(-r * 0.68, r * 0.18)], a)
            draw_line(c + Vector2(0, -r * 0.82), c + Vector2(0, r * 0.82), hi, 2.0, true)
            for i in range(4):
                var y := -r * 0.48 + float(i) * r * 0.31
                draw_line(c + Vector2(0, y), c + Vector2(r * 0.36, y - r * 0.18), hi, 1.3, true)
                draw_line(c + Vector2(0, y), c + Vector2(-r * 0.36, y - r * 0.18), hi, 1.3, true)
        3:
            draw_arc(c, r * 0.78, 0.0, TAU, 64, a, 4.0, true)
            draw_arc(c, r * 0.58, -PI * 0.42, PI * 1.42, 64, hi, 2.0, true)
            draw_line(c + Vector2(0, -r * 0.7), c + Vector2(0, r * 0.7), hi, 1.4, true)
            draw_circle(c, r * 0.12, hi)
        4:
            _draw_poly([c + Vector2(-r, r * 0.62), c + Vector2(-r * 0.25, -r * 0.68), c + Vector2(r * 0.2, r * 0.62)], dark)
            _draw_poly([c + Vector2(-r * 0.25, r * 0.62), c + Vector2(r * 0.36, -r), c + Vector2(r, r * 0.62)], a)
            _draw_poly([c + Vector2(r * 0.36, -r), c + Vector2(r * 0.18, -r * 0.42), c + Vector2(r * 0.53, -r * 0.52)], hi)
        5:
            _draw_poly([c + Vector2(r * 0.1, -r), c + Vector2(-r * 0.42, r * 0.02), c + Vector2(-r * 0.08, r * 0.02), c + Vector2(-r * 0.28, r), c + Vector2(r * 0.48, -r * 0.18), c + Vector2(r * 0.12, -r * 0.18)], hi)
            draw_line(c + Vector2(-r * 0.75, -r * 0.3), c + Vector2(-r * 0.4, -r * 0.58), a, 2.0, true)
            draw_line(c + Vector2(r * 0.55, r * 0.48), c + Vector2(r * 0.82, r * 0.2), a, 2.0, true)
        6:
            _draw_poly([c + Vector2(0, -r), c + Vector2(r * 0.7, -r * 0.3), c + Vector2(r * 0.55, r * 0.62), c, c + Vector2(-r * 0.55, r * 0.62), c + Vector2(-r * 0.7, -r * 0.3)], a)
            _draw_poly([c, c + Vector2(0, -r), c + Vector2(r * 0.7, -r * 0.3)], hi)
            _draw_poly([c, c + Vector2(-r * 0.7, -r * 0.3), c + Vector2(-r * 0.55, r * 0.62)], dark)
            draw_line(c + Vector2(0, -r), c + Vector2(0, r * 0.7), hi, 1.4, true)
        7:
            for i in range(4):
                var rr := r * (0.42 + float(i) * 0.18)
                draw_arc(c + Vector2(-r * 0.16, float(i) * 3.0), rr, -PI * 0.82, PI * 0.55, 48, a if i % 2 == 0 else hi, 2.4, true)
            draw_circle(c + Vector2(r * 0.48, -r * 0.24), r * 0.1, hi)
        8:
            _draw_star(c, r, 5, 0.46, a)
            _draw_star(c, r * 0.46, 5, 0.42, hi)
        9:
            _draw_poly([c + Vector2(-r * 0.82, -r * 0.62), c + Vector2(-r * 0.08, -r * 0.42), c + Vector2(-r * 0.08, r * 0.72), c + Vector2(-r * 0.82, r * 0.48)], a)
            _draw_poly([c + Vector2(r * 0.82, -r * 0.62), c + Vector2(r * 0.08, -r * 0.42), c + Vector2(r * 0.08, r * 0.72), c + Vector2(r * 0.82, r * 0.48)], hi)
            for i in range(3):
                var y := -r * 0.2 + float(i) * r * 0.27
                draw_line(c + Vector2(-r * 0.62, y), c + Vector2(-r * 0.25, y + r * 0.08), hi, 1.2, true)
                draw_line(c + Vector2(r * 0.25, y + r * 0.08), c + Vector2(r * 0.62, y), a, 1.2, true)
        10:
            draw_arc(c + Vector2(0, r * 0.12), r * 0.7, PI, TAU, 48, hi, 3.0, true)
            draw_line(c + Vector2(-r * 0.7, r * 0.12), c + Vector2(-r * 0.7, r * 0.86), a, 3.0, true)
            draw_line(c + Vector2(r * 0.7, r * 0.12), c + Vector2(r * 0.7, r * 0.86), a, 3.0, true)
            for i in range(3):
                var x := -r * 0.35 + float(i) * r * 0.35
                draw_line(c + Vector2(x, r * 0.1), c + Vector2(x, r * 0.78), hi, 1.5, true)
        11:
            for i in range(6):
                var angle := TAU * float(i) / 6.0
                draw_circle(c + Vector2(cos(angle), sin(angle)) * r * 0.46, r * 0.28, a if i % 2 == 0 else hi)
            draw_circle(c, r * 0.24, dark)
            draw_circle(c, r * 0.12, hi)
        12:
            _draw_poly([c + Vector2(0, -r * 0.12), c + Vector2(-r, -r * 0.68), c + Vector2(-r * 0.58, r * 0.18), c + Vector2(0, r * 0.34)], a)
            _draw_poly([c + Vector2(0, -r * 0.12), c + Vector2(r, -r * 0.68), c + Vector2(r * 0.58, r * 0.18), c + Vector2(0, r * 0.34)], hi)
            _draw_poly([c + Vector2(0, -r * 0.38), c + Vector2(r * 0.18, r * 0.65), c + Vector2(-r * 0.18, r * 0.65)], dark)
            draw_circle(c + Vector2(0, -r * 0.22), r * 0.16, hi)
        13:
            draw_circle(c, r * 0.78, hi)
            draw_circle(c + Vector2(r * 0.34, -r * 0.18), r * 0.72, Color("#081326"))
            draw_arc(c, r * 0.88, -PI * 0.45, PI * 0.42, 48, a, 2.0, true)
        _:
            for i in range(4):
                var y := -r * 0.42 + float(i) * r * 0.3
                draw_arc(c + Vector2(0, y), r * 0.75, PI * 0.1, PI * 0.9, 36, a if i % 2 == 0 else hi, 2.5, true)
            draw_circle(c + Vector2(0, -r * 0.35), r * 0.12, hi)

func _draw_star(c: Vector2, r: float, points: int, inner_ratio: float, color: Color) -> void:
    var vertices := PackedVector2Array()
    for i in range(points * 2):
        var angle := -PI * 0.5 + TAU * float(i) / float(points * 2)
        var radius := r if i % 2 == 0 else r * inner_ratio
        vertices.append(c + Vector2(cos(angle), sin(angle)) * radius)
    draw_colored_polygon(vertices, color)

func _draw_poly(points: Array[Vector2], color: Color) -> void:
    var vertices := PackedVector2Array()
    for point in points:
        vertices.append(point)
    draw_colored_polygon(vertices, color)

func _draw_sparks(c: Vector2, r: float, color: Color) -> void:
    for i in range(8):
        var angle := TAU * float(i) / 8.0
        var point := c + Vector2(cos(angle), sin(angle)) * r * 1.16
        draw_circle(point, 1.7, color)
