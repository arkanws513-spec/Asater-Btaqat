extends Control

const PLAYER_START_HP := 120
const ENEMY_START_HP := 110
const START_ENERGY := 3
const CARD_POOL := [
    {"name": "نصل الفجر", "icon": "🗡️", "attack": 18, "cost": 1},
    {"name": "درع العرش", "icon": "👑", "attack": 10, "cost": 1},
    {"name": "سهم العاصفة", "icon": "🏹", "attack": 25, "cost": 2},
    {"name": "ملك البرق", "icon": "⚡", "attack": 32, "cost": 3},
    {"name": "عين الليل", "icon": "🌌", "attack": 15, "cost": 1}
]

var player_hp := PLAYER_START_HP
var enemy_hp := ENEMY_START_HP
var energy := START_ENERGY
var round_number := 1
var battle_finished := false
var card_buttons: Array[Button] = []

var status_label: Label
var round_label: Label
var energy_label: Label
var player_hp_label: Label
var enemy_hp_label: Label
var player_bar: ProgressBar
var enemy_bar: ProgressBar
var hand_box: GridContainer

func _ready() -> void:
    layout_direction = Control.LAYOUT_DIRECTION_RTL
    _build_interface()
    _refresh()

func _build_interface() -> void:
    var background := ColorRect.new()
    background.color = Color("#090e20")
    background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    add_child(background)

    var margin := MarginContainer.new()
    margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    for side in ["left", "right"]:
        margin.add_theme_constant_override("margin_" + side, 22)
    margin.add_theme_constant_override("margin_top", 26)
    margin.add_theme_constant_override("margin_bottom", 26)
    add_child(margin)

    var column := VBoxContainer.new()
    column.add_theme_constant_override("separation", 15)
    margin.add_child(column)

    var title := Label.new()
    title.text = "𓂀 أساطير البطاقات"
    title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    title.add_theme_font_size_override("font_size", 32)
    title.add_theme_color_override("font_color", Color("#ffd777"))
    column.add_child(title)

    round_label = Label.new()
    round_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    round_label.add_theme_font_size_override("font_size", 20)
    column.add_child(round_label)

    _add_fighter_panel(column, "مقاتلك", "⚔️ فارس الفجر", true)
    var versus := Label.new()
    versus.text = "✦  ساحة المبارزة  ✦"
    versus.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    versus.add_theme_color_override("font_color", Color("#ffd777"))
    column.add_child(versus)
    _add_fighter_panel(column, "الخصم", "🐉 حارس الظلال", false)

    energy_label = Label.new()
    energy_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    energy_label.add_theme_color_override("font_color", Color("#78c8ff"))
    column.add_child(energy_label)

    var hand_title := Label.new()
    hand_title.text = "اختر بطاقة لتنفيذ حركتك"
    hand_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    hand_title.add_theme_font_size_override("font_size", 20)
    column.add_child(hand_title)

    hand_box = GridContainer.new()
    hand_box.columns = 2
    hand_box.add_theme_constant_override("h_separation", 10)
    hand_box.add_theme_constant_override("v_separation", 10)
    column.add_child(hand_box)

    for i in CARD_POOL.size():
        var card: Dictionary = CARD_POOL[i]
        var button := Button.new()
        button.text = "%s  %s\nضرر %d  ·  طاقة %d" % [card.icon, card.name, card.attack, card.cost]
        button.custom_minimum_size = Vector2(0, 92)
        button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
        button.pressed.connect(_play_card.bind(i))
        hand_box.add_child(button)
        card_buttons.append(button)

    status_label = Label.new()
    status_label.custom_minimum_size.y = 76
    status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    status_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    status_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
    column.add_child(status_label)

    var restart := Button.new()
    restart.text = "إعادة المبارزة"
    restart.custom_minimum_size.y = 52
    restart.pressed.connect(_reset_battle)
    column.add_child(restart)

func _add_fighter_panel(parent: VBoxContainer, heading: String, fighter: String, is_player: bool) -> void:
    var panel := PanelContainer.new()
    panel.custom_minimum_size.y = 128
    parent.add_child(panel)
    var box := VBoxContainer.new()
    box.add_theme_constant_override("separation", 8)
    panel.add_child(box)

    var name_label := Label.new()
    name_label.text = heading + " — " + fighter
    name_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    name_label.add_theme_font_size_override("font_size", 20)
    box.add_child(name_label)

    var hp_label := Label.new()
    hp_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    box.add_child(hp_label)
    var bar := ProgressBar.new()
    bar.min_value = 0
    bar.max_value = PLAYER_START_HP if is_player else ENEMY_START_HP
    bar.show_percentage = false
    bar.custom_minimum_size.y = 22
    box.add_child(bar)

    if is_player:
        player_hp_label = hp_label
        player_bar = bar
    else:
        enemy_hp_label = hp_label
        enemy_bar = bar

func _play_card(index: int) -> void:
    if battle_finished:
        return
    var card: Dictionary = CARD_POOL[index]
    if energy < int(card.cost):
        status_label.text = "طاقة غير كافية لهذه البطاقة. اختر بطاقة أقل تكلفة."
        return

    energy -= int(card.cost)
    enemy_hp = max(0, enemy_hp - int(card.attack))
    status_label.text = "%s أصابت حارس الظلال وألحقت %d نقطة ضرر." % [card.name, card.attack]

    if enemy_hp <= 0:
        battle_finished = true
        status_label.text += "\n🏆 انتصرت في المبارزة!"
    else:
        var enemy_damage := 14
        player_hp = max(0, player_hp - enemy_damage)
        status_label.text += "\nرد الخصم بهجوم مضاد وألحق بك %d نقطة ضرر." % enemy_damage
        if player_hp <= 0:
            battle_finished = true
            status_label.text += "\n💀 خسرت المبارزة."
        else:
            round_number += 1
            energy = min(5, energy + 2)

    _refresh()

func _reset_battle() -> void:
    player_hp = PLAYER_START_HP
    enemy_hp = ENEMY_START_HP
    energy = START_ENERGY
    round_number = 1
    battle_finished = false
    status_label.text = "بدأت مبارزة جديدة. اختر بطاقة."
    _refresh()

func _refresh() -> void:
    player_hp_label.text = "الصحة: %d / %d" % [player_hp, PLAYER_START_HP]
    enemy_hp_label.text = "الصحة: %d / %d" % [enemy_hp, ENEMY_START_HP]
    player_bar.value = player_hp
    enemy_bar.value = enemy_hp
    round_label.text = "الجولة %d" % round_number
    energy_label.text = "⚡ الطاقة المتاحة: %d / 5" % energy
    for i in card_buttons.size():
        card_buttons[i].disabled = battle_finished or energy < int(CARD_POOL[i].cost)
