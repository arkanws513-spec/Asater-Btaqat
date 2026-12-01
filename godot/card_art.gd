extends Control

@export var card_id: String = "c01":
    set(value):
        card_id = value
        queue_redraw()

var _clock := 0.0

func _ready() -> void:
    mouse_filter = Control.MOUSE_FILTER_IGNORE
    custom_minimum_size = Vector2(120, 150)
    queue_redraw()

func _process(delta: float) -> void:
    _clock += delta
    queue_redraw()

func _notification(what: int) -> void:
    if what == NOTIFICATION_RESIZED:
        pivot_offset = size * 0.5

func _draw() -> void:
    if size.x < 4.0 or size.y < 4.0:
        return
    var w := size.x
    var h := size.y
    var p := _profile(card_id)
    var accent: Color = p.accent
    var light: Color = p.light
    var deep: Color = p.deep
    var center := Vector2(w * 0.5, h * 0.49)
    var pulse := 0.5 + 0.5 * sin(_clock * 1.5)

    # Painterly atmospheric backdrop and distant architecture.
    draw_rect(Rect2(Vector2.ZERO, size), Color("#080e20"))
    _poly([Vector2.ZERO, Vector2(w, 0), Vector2(w, h * .72), Vector2(0, h * .86)], deep)
    draw_circle(Vector2(w * .5, h * .36), w * .48, Color(accent.r, accent.g, accent.b, .12 + pulse * .035))
    for i in range(5):
        var x := w * (0.08 + float(i) * .21)
        var tower_h := h * (0.18 + float((i * 7 + _index()) % 4) * .055)
        var tower := Rect2(x, h * .43 - tower_h, w * .11, tower_h)
        draw_rect(tower, Color("#101a31"))
        _poly([Vector2(x - w*.015, tower.position.y), Vector2(x+w*.055, tower.position.y-h*.075), Vector2(x+w*.125, tower.position.y)], Color("#1a2942"))
        draw_rect(Rect2(x+w*.045, tower.position.y+h*.045, 2, tower_h*.6), Color(accent.r,accent.g,accent.b,.38))
    for i in range(3):
        var rr := w * (0.30 + i * .13)
        draw_arc(Vector2(w*.5,h*.48), rr, PI*1.08, PI*1.92, 64, Color(light.r,light.g,light.b,.17-i*.035), 1.2, true)

    # Ground mist and magical backlight.
    draw_rect(Rect2(0,h*.78,w,h*.22), Color(0.015,0.025,0.06,.72))
    for i in range(12):
        var sx := fposmod(float(i)*w*.173 + _clock*w*.018, w)
        var sy := h*(.16 + fposmod(float(i)*.137,.7))
        var alpha := .25 + .35 * absf(sin(_clock + i))
        draw_circle(Vector2(sx,sy), 1.0 + (i%3), Color(light.r,light.g,light.b,alpha))

    _draw_weapon(center, minf(w,h), p.weapon, light)
    _draw_cape(center, minf(w,h), accent, deep, p.kind)
    _draw_body(center, minf(w,h), accent, light, deep, p.kind)
    _draw_head(center, minf(w,h), accent, light, deep, p.kind)
    _draw_magic(center, minf(w,h), accent, light, p.kind)

    # Premium engraved frame.
    var frame := Color("#d6b66c")
    draw_rect(Rect2(1.5,1.5,w-3,h-3),frame,false,2.2,true)
    draw_rect(Rect2(5,5,w-10,h-10),Color(light.r,light.g,light.b,.45),false,1.0,true)
    var c := minf(w,h)*.12
    for pos in [Vector2(5,5),Vector2(w-5,5),Vector2(5,h-5),Vector2(w-5,h-5)]:
        draw_circle(pos,c*.19,light)
        draw_arc(pos,c,0,TAU,24,Color(frame.r,frame.g,frame.b,.85),1.0,true)
    draw_line(Vector2(w*.18,h-7),Vector2(w*.82,h-7),Color(light.r,light.g,light.b,.55),1.0,true)

func _index() -> int:
    var s := card_id.substr(1) if card_id.length() > 1 else "1"
    var n := maxi(0,int(s)-1)
    return n + (15 if card_id.begins_with("t") else 0)

func _art_profile(id: String) -> Dictionary:
    if id in ["c02","c26","t01","t10","t13"]:
        return {"element":"نار"}
    if id in ["c25","t05","t08"]:
        return {"element":"جليد"}
    if id in ["c06","c12","t04","t07"]:
        return {"element":"برق"}
    if id in ["c04","c14","c22","c29","t03","t06","t09","t12"]:
        return {"element":"ظل"}
    if id in ["c01","c03","c09","c16","c19","c24","c27","c28","t02","t11","t14","t15"]:
        return {"element":"نور"}
    if id in ["c05","c11","c21"]:
        return {"element":"أرض"}
    return {"element":"أثير"}
func _profile(id: String) -> Dictionary:
    var n := _index() % 6
    if id in ["c02","c26","t01","t10","t13"]: n = 1
    elif id in ["c25","t05","t08"]: n = 2
    elif id in ["c06","c12","t04","t07"]: n = 3
    elif id in ["c04","c14","c22","c29","t03","t06","t09","t12"]: n = 4
    elif id in ["c01","c03","c09","c16","c19","c24","c27","c28","t02","t11","t14","t15"]: n = 0
    elif id in ["c05","c11","c21"]: n = 5
    var palettes := [
        [Color("#e5b84f"),Color("#fff0b4"),Color("#382b35")],
        [Color("#f06438"),Color("#ffd18b"),Color("#351a25")],
        [Color("#61c9f2"),Color("#e1fbff"),Color("#142a48")],
        [Color("#8b9bff"),Color("#e4eaff"),Color("#20224d")],
        [Color("#b18aff"),Color("#f0d7ff"),Color("#211631")],
        [Color("#73bd78"),Color("#d8f5a7"),Color("#19352d")]
    ]
    var a: Array = palettes[n]
    return {"accent":a[0],"light":a[1],"deep":a[2],"kind":n,"weapon":n}

func _poly(points: Array[Vector2], color: Color) -> void:
    var pts := PackedVector2Array()
    for v in points:
        pts.append(v)
    draw_colored_polygon(pts,color)

func _draw_cape(c: Vector2, s: float, accent: Color, deep: Color, kind: int) -> void:
    var cape := Color(deep.r,deep.g,deep.b,.98)
    var points := PackedVector2Array([
        c+Vector2(-s*.22,-s*.03),c+Vector2(s*.22,-s*.03),
        c+Vector2(s*.43,s*.60),c+Vector2(s*.16,s*.50),
        c+Vector2(0,s*.66),c+Vector2(-s*.18,s*.53),c+Vector2(-s*.43,s*.60)
    ])
    draw_colored_polygon(points,cape)
    draw_line(points[0],points[6],Color(accent.r,accent.g,accent.b,.8),2.0,true)
    draw_line(points[1],points[2],Color(accent.r,accent.g,accent.b,.8),2.0,true)
    for i in range(4):
        draw_line(c+Vector2(-s*.25+i*s*.16,s*.12),c+Vector2(-s*.19+i*s*.13,s*.48),Color(accent.r,accent.g,accent.b,.24),1.0,true)

func _draw_body(c: Vector2, s: float, accent: Color, light: Color, deep: Color, kind: int) -> void:
    var armor := accent.darkened(.28)
    var shadow := deep.lightened(.12)
    # Neck and broad layered shoulders.
    draw_rect(Rect2(c+Vector2(-s*.105,-s*.10),Vector2(s*.21,s*.27)),shadow)
    _poly([c+Vector2(-s*.10,-s*.06),c+Vector2(-s*.30,-s*.01),c+Vector2(-s*.49,s*.20),c+Vector2(-s*.43,s*.43),c+Vector2(-s*.17,s*.34),c+Vector2(0,s*.23),c+Vector2(s*.17,s*.34),c+Vector2(s*.43,s*.43),c+Vector2(s*.49,s*.20),c+Vector2(s*.30,-s*.01),c+Vector2(s*.10,-s*.06)],armor)
    # Breastplate with bevel facets.
    _poly([c+Vector2(-s*.19,s*.02),c+Vector2(0,s*.10),c+Vector2(s*.19,s*.02),c+Vector2(s*.17,s*.42),c+Vector2(0,s*.55),c+Vector2(-s*.17,s*.42)],accent.lightened(.08))
    _poly([c+Vector2(-s*.16,s*.07),c+Vector2(-s*.03,s*.13),c+Vector2(-s*.04,s*.43),c+Vector2(-s*.15,s*.37)],light.darkened(.22))
    _poly([c+Vector2(s*.16,s*.07),c+Vector2(s*.03,s*.13),c+Vector2(s*.04,s*.43),c+Vector2(s*.15,s*.37)],deep.lightened(.25))
    draw_line(c+Vector2(0,s*.12),c+Vector2(0,s*.48),light,1.8,true)
    draw_line(c+Vector2(-s*.13,s*.22),c+Vector2(s*.13,s*.22),light,1.2,true)
    # Shoulder pauldrons and engraved trim.
    for side in [-1.0,1.0]:
        var sc := c+Vector2(side*s*.34,s*.12)
        draw_circle(sc,s*.14,deep)
        draw_circle(sc,s*.115,accent.lightened(.13))
        draw_arc(sc,s*.12,PI,TAU,32,light,2.0,true)
        draw_line(sc+Vector2(-side*s*.06,0),sc+Vector2(side*s*.06,-s*.08),light,1.5,true)
        draw_circle(sc+Vector2(0,s*.02),s*.025,light)
    # Belt and central sigil.
    draw_rect(Rect2(c+Vector2(-s*.19,s*.42),Vector2(s*.38,s*.075)),deep)
    draw_rect(Rect2(c+Vector2(-s*.055,s*.41),Vector2(s*.11,s*.09)),light)
    draw_circle(c+Vector2(0,s*.45),s*.025,accent)

func _draw_head(c: Vector2, s: float, accent: Color, light: Color, deep: Color, kind: int) -> void:
    var head := c+Vector2(0,-s*.25)
    # Hair silhouette, face, jaw, eyes and crown/helm.
    draw_circle(head+Vector2(0,s*.015),s*.19,deep.darkened(.1))
    _poly([head+Vector2(-s*.16,-s*.06),head+Vector2(-s*.12,-s*.22),head+Vector2(0,-s*.29),head+Vector2(s*.14,-s*.20),head+Vector2(s*.17,-s*.04),head+Vector2(s*.12,s*.14),head+Vector2(0,s*.20),head+Vector2(-s*.12,s*.13)],Color("#b87954"))
    draw_rect(Rect2(head+Vector2(-s*.12,-s*.015),Vector2(s*.24,s*.035)),Color("#7d483b"))
    draw_circle(head+Vector2(-s*.065,-s*.015),s*.018,Color("#171927"))
    draw_circle(head+Vector2(s*.065,-s*.015),s*.018,Color("#171927"))
    draw_line(head+Vector2(-s*.095,-s*.045),head+Vector2(-s*.035,-s*.055),deep,1.7,true)
    draw_line(head+Vector2(s*.035,-s*.055),head+Vector2(s*.095,-s*.045),deep,1.7,true)
    draw_line(head+Vector2(-s*.045,s*.09),head+Vector2(s*.045,s*.09),Color("#5a2931"),1.1,true)
    # Crown / helmet changes silhouette by archetype.
    match kind:
        0:
            _poly([head+Vector2(-s*.19,-s*.12),head+Vector2(-s*.15,-s*.25),head+Vector2(0,-s*.42),head+Vector2(s*.15,-s*.25),head+Vector2(s*.19,-s*.12),head+Vector2(0,-s*.17)],light)
            draw_circle(head+Vector2(0,-s*.25),s*.035,Color("#ffffff"))
        1:
            _poly([head+Vector2(-s*.2,-s*.12),head+Vector2(-s*.17,-s*.27),head+Vector2(-s*.29,-s*.42),head+Vector2(-s*.06,-s*.29),head+Vector2(0,-s*.4),head+Vector2(s*.08,-s*.27),head+Vector2(s*.28,-s*.42),head+Vector2(s*.18,-s*.12)],Color("#3c252b"))
            draw_line(head+Vector2(-s*.16,-s*.17),head+Vector2(s*.16,-s*.17),light,2.0,true)
        2:
            _poly([head+Vector2(-s*.18,-s*.12),head+Vector2(-s*.17,-s*.28),head+Vector2(0,-s*.39),head+Vector2(s*.17,-s*.28),head+Vector2(s*.18,-s*.12),head+Vector2(0,-s*.18)],light.darkened(.1))
            draw_line(head+Vector2(-s*.13,-s*.18),head+Vector2(s*.13,-s*.18),Color("#b9f6ff"),2.0,true)
        3:
            draw_arc(head+Vector2(0,-s*.11),s*.23,PI,TAU,32,light,4.0,true)
            draw_circle(head+Vector2(0,-s*.33),s*.045,light)
        4:
            _poly([head+Vector2(-s*.19,-s*.08),head+Vector2(-s*.15,-s*.25),head+Vector2(0,-s*.37),head+Vector2(s*.15,-s*.25),head+Vector2(s*.19,-s*.08)],Color("#21172d"))
            draw_line(head+Vector2(-s*.12,-s*.16),head+Vector2(s*.12,-s*.16),light,2.0,true)
        _:
            draw_arc(head+Vector2(0,-s*.13),s*.25,PI*1.05,PI*1.95,36,light,4.0,true)
            for side in [-1.0,1.0]:
                draw_line(head+Vector2(side*s*.14,-s*.18),head+Vector2(side*s*.32,-s*.38),light,3.0,true)

func _draw_weapon(c: Vector2, s: float, kind: int, light: Color) -> void:
    var hand := c+Vector2(s*.38,s*.22)
    var tip := c+Vector2(s*.49,-s*.53)
    draw_line(hand,tip,Color("#b9b4ae"),s*.055,true)
    draw_line(hand.lerp(tip,.12),tip,light,s*.018,true)
    draw_line(hand+Vector2(-s*.10,s*.03),hand+Vector2(s*.10,-s*.03),Color("#d9bd79"),s*.045,true)
    draw_circle(tip,s*.045,light)
    draw_arc(tip,s*.075,0,TAU,24,Color(light.r,light.g,light.b,.55),1.3,true)

func _draw_magic(c: Vector2, s: float, accent: Color, light: Color, kind: int) -> void:
    var pulse := .6 + .4 * sin(_clock*2.0)
    draw_circle(c+Vector2(0,s*.22),s*.09,Color(accent.r,accent.g,accent.b,.10+pulse*.12))
    draw_circle(c+Vector2(0,s*.22),s*.035,Color(light.r,light.g,light.b,.45))
    for i in range(7):
        var a := TAU*float(i)/7.0 + _clock*.12
        var pos := c+Vector2(cos(a),sin(a))*s*(.48+.02*sin(_clock+i))
        draw_circle(pos,1.3,Color(light.r,light.g,light.b,.7))
