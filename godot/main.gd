extends Control

# Port of the original Asater-Btaqat turn-based rules.
# Source of truth reviewed: index.html cardPool + duel.js + modes.js.
const MAX_ENERGY := 5
const START_ENERGY := 3
const SKY_MILESTONES: Array[int] = [5, 10, 15, 20, 30, 40, 50]
const PROGRESS_PATH := "user://asater_progress.cfg"
const CARD_ART_SCRIPT := preload("res://card_art.gd")
const FANTASY_BACKDROP_SCRIPT := preload("res://fantasy_backdrop.gd")
const COMBAT_BURST_SCRIPT := preload("res://combat_burst.gd")
const COMBAT_ARENA_SCRIPT := preload("res://combat_arena.gd")
var duel_arena: Control

const TOWER_CARDS: Array[Dictionary] = [
    {"id":"t01","name":"نصل الفجر","icon":"◆","role":"هجوم","desc":"هجوم شديد وسرعة عالية.","atk":10,"hp":25,"max":25},
    {"id":"t02","name":"درع العرش","icon":"◆","role":"دفاع","desc":"دفاع وصد مرتفعان.","atk":4,"hp":42,"max":42},
    {"id":"t03","name":"طيف القمر","icon":"◆","role":"مراوغة","desc":"مراوغ بشكل استثنائي.","atk":7,"hp":22,"max":22},
    {"id":"t04","name":"سهم العاصفة","icon":"◆","role":"هجوم","desc":"يضرب بقوة مع دقة عالية.","atk":9,"hp":24,"max":24},
    {"id":"t05","name":"حارس السماء","icon":"◆","role":"دفاع","desc":"يتحمل الضربات الثقيلة.","atk":3,"hp":45,"max":45},
    {"id":"t06","name":"روح السراب","icon":"◆","role":"مراوغة","desc":"يصعب إصابته.","atk":6,"hp":23,"max":23},
    {"id":"t07","name":"ملك البرق","icon":"◆","role":"هجوم","desc":"ضربة انفجارية.","atk":11,"hp":20,"max":20},
    {"id":"t08","name":"حصن النجوم","icon":"◆","role":"دفاع","desc":"أعلى دفاع في بطاقات البرج.","atk":2,"hp":48,"max":48},
    {"id":"t09","name":"عين الليل","icon":"◆","role":"دقة","desc":"توازن بين الهجوم والمراوغة.","atk":8,"hp":27,"max":27},
    {"id":"t10","name":"فارس الشهاب","icon":"◆","role":"هجوم","desc":"هجوم قوي جدًا.","atk":12,"hp":19,"max":19},
    {"id":"t11","name":"حارس البوابة العليا","icon":"◆","role":"دفاع","desc":"صد مرتفع للغاية.","atk":3,"hp":46,"max":46},
    {"id":"t12","name":"راقص الريح","icon":"◆","role":"مراوغة","desc":"مراوغة أسطورية.","atk":7,"hp":21,"max":21},
    {"id":"t13","name":"قاهر العمالقة","icon":"◆","role":"هجوم","desc":"هجوم هائل مقابل دفاع أقل.","atk":13,"hp":18,"max":18},
    {"id":"t14","name":"حارس الأفق","icon":"◆","role":"دفاع","desc":"توازن دفاعي نادر.","atk":5,"hp":40,"max":40},
    {"id":"t15","name":"إمبراطور البرج","icon":"◆","role":"أسطوري","desc":"بطاقة نادرة من الطابق الأخير.","atk":14,"hp":30,"max":30}
]
const TOWER_STATS := {
    "t01":{"rank":"امتياز البرج","def":8,"block":18,"dodge":24,"special":"نصل الفجر"},
    "t02":{"rank":"امتياز البرج","def":34,"block":72,"dodge":2,"special":"درع العرش"},
    "t03":{"rank":"امتياز البرج","def":8,"block":10,"dodge":72,"special":"طيف القمر"},
    "t04":{"rank":"امتياز البرج","def":10,"block":12,"dodge":30,"special":"سهم العاصفة"},
    "t05":{"rank":"امتياز البرج","def":38,"block":66,"dodge":3,"special":"حارس السماء"},
    "t06":{"rank":"امتياز البرج","def":7,"block":9,"dodge":78,"special":"روح السراب"},
    "t07":{"rank":"امتياز البرج","def":3,"block":5,"dodge":18,"special":"ملك البرق"},
    "t08":{"rank":"امتياز البرج","def":42,"block":80,"dodge":1,"special":"حصن النجوم"},
    "t09":{"rank":"امتياز البرج","def":12,"block":18,"dodge":36,"special":"عين الليل"},
    "t10":{"rank":"امتياز البرج","def":2,"block":4,"dodge":20,"special":"فارس الشهاب"},
    "t11":{"rank":"امتياز البرج","def":40,"block":76,"dodge":2,"special":"حارس البوابة العليا"},
    "t12":{"rank":"امتياز البرج","def":8,"block":8,"dodge":82,"special":"راقص الريح"},
    "t13":{"rank":"امتياز البرج","def":1,"block":3,"dodge":14,"special":"قاهر العمالقة"},
    "t14":{"rank":"امتياز البرج","def":30,"block":52,"dodge":10,"special":"حارس الأفق"},
    "t15":{"rank":"امتياز البرج","def":20,"block":28,"dodge":26,"special":"إمبراطور البرج"}
}

const BOT_FIRST_NAMES: Array[String] = ["رعد","ليث","سيف","آسر","يزن","فارس","قيس","شاهين","نادر","مالك","جاسر","برق","آدم","كاسر","سادن","هاشم","نور","عاصف","تميم","زيد"]
const BOT_EPITHETS: Array[String] = ["الأسطوري","حارس الظلال","قاهر التنانين","سيد البرق","فارس الفجر","عين الصقر","ملك الرماد","سيف القمر","حامي العرش","صائد النجوم"]
const BOT_STYLE_IDS: Array[String] = ["aggressive","tactical","defensive","balanced","chaotic"]
const BOT_STYLE_NAMES: Array[String] = ["هجومي","تكتيكي","دفاعي","متوازن","مفاجآت"]

const CARD_POOL: Array[Dictionary] = [
    {"id":"c01","name":"حارس الفجر","icon":"◆","hp":28,"max":28,"atk":6,"cost":1,"role":"دفاع","desc":"يقلل أول ضرر يتلقاه كل دور."},
    {"id":"c02","name":"شعلة زرقاء","icon":"◆","hp":20,"max":20,"atk":9,"cost":2,"role":"سحر","desc":"ضرر مرتفع مقابل طاقة أكبر."},
    {"id":"c03","name":"نسمة الشفاء","icon":"◆","hp":24,"max":24,"atk":3,"cost":1,"role":"دعم","desc":"بعد الهجوم تعالج نفسها قليلًا."},
    {"id":"c04","name":"مرآة الليل","icon":"◆","hp":22,"max":22,"atk":5,"cost":1,"role":"مراوغة","desc":"أول هجوم يصيبها كل مباراة يضعف."},
    {"id":"c05","name":"قلب الجبل","icon":"◆","hp":36,"max":36,"atk":4,"cost":2,"role":"ثبات","desc":"بطيئة لكنها تتحمل ضررًا كبيرًا."},
    {"id":"c06","name":"برق خاطف","icon":"◆","hp":19,"max":19,"atk":8,"cost":2,"role":"سرعة","desc":"إذا بقي الهدف وحيدًا تحصل على +2."},
    {"id":"c07","name":"حارس البلور","icon":"◆","hp":30,"max":30,"atk":4,"cost":1,"role":"حماية","desc":"يمنح نفسه حماية مؤقتة بعد الهجوم."},
    {"id":"c08","name":"دوامة الريح","icon":"◆","hp":23,"max":23,"atk":6,"cost":2,"role":"تحكم","desc":"يؤخر دور الهدف التالي."},
    {"id":"c09","name":"نجمة الشفاء","icon":"◆","hp":21,"max":21,"atk":2,"cost":1,"role":"دعم","desc":"تعيد 5 نقاط لأضعف حليف."},
    {"id":"c10","name":"حكيم الرمال","icon":"◆","hp":25,"max":25,"atk":5,"cost":1,"role":"تكتيك","desc":"يكسب طاقة إضافية إذا لم يهزم هدفًا."},
    {"id":"c11","name":"حارس الغابة","icon":"◆","hp":32,"max":32,"atk":5,"cost":2,"role":"دفاع","desc":"يحمي أضعف حليف من جزء من الضرر."},
    {"id":"c12","name":"طائر الرعد","icon":"◆","hp":18,"max":18,"atk":10,"cost":3,"role":"قوة","desc":"أقوى ضربة في المجموعة."},
    {"id":"c13","name":"قمر فضي","icon":"◆","hp":24,"max":24,"atk":6,"cost":2,"role":"سحر","desc":"يستعيد نقطة طاقة عند إصابة هدف."},
    {"id":"c14","name":"كتاب الأسرار","icon":"◆","hp":17,"max":17,"atk":7,"cost":2,"role":"معرفة","desc":"يتغير تأثيره كل دور."},
    {"id":"c15","name":"حارس البوابة","icon":"◆","hp":34,"max":34,"atk":3,"cost":1,"role":"تحصين","desc":"يمنح نفسه حماية قوية عند انخفاض صحته."},
    {"id":"c16","name":"زهرة الربيع","icon":"◆","hp":22,"max":22,"atk":4,"cost":1,"role":"شفاء","desc":"تعالج نفسها 4 بعد كل هجوم."},
    {"id":"c17","name":"نجم الشمال","icon":"◆","hp":26,"max":26,"atk":5,"cost":1,"role":"دقة","desc":"لا يتأثر بتأثيرات الإبطاء."},
    {"id":"c18","name":"سحابة المطر","icon":"◆","hp":27,"max":27,"atk":4,"cost":2,"role":"دعم","desc":"تقلل هجوم الهدف في الدور القادم."},
    {"id":"c19","name":"شعاع الشمس","icon":"◆","hp":20,"max":20,"atk":8,"cost":2,"role":"نور","desc":"يزداد ضررها إذا كان حليف ضعيفًا."},
    {"id":"c20","name":"حجر الحظ","icon":"◆","hp":23,"max":23,"atk":5,"cost":1,"role":"حظ","desc":"فرصة لاستعادة الطاقة بعد اللعب."},
    {"id":"c21","name":"حوت السحاب","icon":"◆","hp":35,"max":35,"atk":4,"cost":2,"role":"عملاق","desc":"صحته مرتفعة وهجومه ثابت."},
    {"id":"c22","name":"ثعلب الوهم","icon":"◆","hp":19,"max":19,"atk":7,"cost":1,"role":"خداع","desc":"أول ضرر يتلقاه ينخفض بشدة."},
    {"id":"c23","name":"عين الصقر","icon":"◆","hp":21,"max":21,"atk":7,"cost":2,"role":"رصد","desc":"يستفيد من الهدف ذي الصحة الأقل."},
    {"id":"c24","name":"نهر الحياة","icon":"◆","hp":29,"max":29,"atk":3,"cost":2,"role":"شفاء","desc":"يعالج أضعف حليف 7 نقاط."},
    {"id":"c25","name":"حارس الثلج","icon":"◆","hp":31,"max":31,"atk":4,"cost":1,"role":"تحكم","desc":"يخفض سرعة الخصم التالي."},
    {"id":"c26","name":"شعلة النجوم","icon":"◆","hp":18,"max":18,"atk":9,"cost":3,"role":"أسطوري","desc":"ضرر ضخم لكن كلفته عالية."},
    {"id":"c27","name":"فراشة الضوء","icon":"◆","hp":16,"max":16,"atk":6,"cost":1,"role":"سرعة","desc":"تعيد نقطة طاقة مرة واحدة فقط في كل دور."},
    {"id":"c28","name":"شجرة الحكمة","icon":"◆","hp":33,"max":33,"atk":3,"cost":2,"role":"حكمة","desc":"تعطي أضعف حليف حماية مؤقتة."},
    {"id":"c29","name":"بوابة الزمن","icon":"◆","hp":20,"max":20,"atk":6,"cost":2,"role":"زمن","desc":"تؤخر رد الخصم في الدور التالي."},
    {"id":"c30","name":"قلب النجمة","icon":"◆","hp":25,"max":25,"atk":7,"cost":2,"role":"أسطوري","desc":"تزداد قوتها قليلًا مع كل حليف ساقط."}
]

const DUEL_STATS := {
    "c01":{"rank":"نادر","def":14,"block":42,"dodge":6,"special":"درع الفجر: صد إضافي في أول ضربة"},
    "c02":{"rank":"قوي جدًا","def":5,"block":8,"dodge":4,"special":"لهيب أزرق: فرصة ضربة حرجة"},
    "c03":{"rank":"عادي","def":10,"block":12,"dodge":12,"special":"استعادة: يستعيد جزءًا من صحته"},
    "c04":{"rank":"مراوغ","def":8,"block":10,"dodge":48,"special":"مرآة الليل: أول ضربة قد تنعكس"},
    "c05":{"rank":"دفاع أسطوري","def":28,"block":62,"dodge":3,"special":"قلب الجبل: صد هائل"},
    "c06":{"rank":"قوي","def":6,"block":8,"dodge":30,"special":"برق خاطف: ضرر أعلى عند بقاء هدف واحد"},
    "c07":{"rank":"دفاع قوي","def":22,"block":48,"dodge":5,"special":"بلورة الحماية: درع مؤقت"},
    "c08":{"rank":"قوي","def":12,"block":15,"dodge":18,"special":"دوامة: تقلل قوة الخصم"},
    "c09":{"rank":"دعم","def":12,"block":14,"dodge":16,"special":"نور الشفاء: استعادة صحة"},
    "c10":{"rank":"عادي","def":11,"block":18,"dodge":12,"special":"تركيز: يستعيد طاقة"},
    "c11":{"rank":"دفاع قوي","def":24,"block":52,"dodge":4,"special":"جذور: يحمي نفسه"},
    "c12":{"rank":"هجوم أسطوري","def":2,"block":5,"dodge":14,"special":"صاعقة الرعد: هجوم ضخم"},
    "c13":{"rank":"قوي","def":9,"block":13,"dodge":20,"special":"المد القمري: طاقة إضافية"},
    "c14":{"rank":"متقلب","def":7,"block":12,"dodge":22,"special":"كتاب الأسرار: تأثير عشوائي"},
    "c15":{"rank":"دفاع أسطوري","def":30,"block":68,"dodge":2,"special":"حصن البوابة: صد شبه كامل"},
    "c16":{"rank":"شفاء","def":13,"block":16,"dodge":18,"special":"تفتح: استعادة مستمرة"},
    "c17":{"rank":"مراوغ","def":9,"block":15,"dodge":42,"special":"اتجاه: مراوغة عالية"},
    "c18":{"rank":"دعم قوي","def":15,"block":20,"dodge":13,"special":"مطر: إضعاف الخصم"},
    "c19":{"rank":"هجوم قوي","def":5,"block":7,"dodge":17,"special":"وهج الشمس: ضرر إضافي"},
    "c20":{"rank":"حظ","def":10,"block":12,"dodge":28,"special":"مجازفة: فرصة صد أو طاقة"},
    "c21":{"rank":"دفاع قوي","def":26,"block":45,"dodge":2,"special":"عملاق السحاب: ثبات عالٍ"},
    "c22":{"rank":"مراوغ","def":7,"block":8,"dodge":55,"special":"الوهم: يتفادى أول هجوم غالبًا"},
    "c23":{"rank":"هجوم قوي","def":6,"block":8,"dodge":25,"special":"رصد: يضرب نقطة الضعف"},
    "c24":{"rank":"دعم","def":18,"block":25,"dodge":8,"special":"نهر الحياة: شفاء كبير"},
    "c25":{"rank":"دفاع","def":21,"block":38,"dodge":9,"special":"تجميد: يضعف الهجوم التالي"},
    "c26":{"rank":"هجوم أسطوري","def":1,"block":3,"dodge":9,"special":"شعلة النجوم: انفجار هائل"},
    "c27":{"rank":"مراوغ","def":6,"block":9,"dodge":50,"special":"خفة: مراوغة ثم هجوم سريع"},
    "c28":{"rank":"دفاع قوي","def":23,"block":50,"dodge":5,"special":"جذور الحكمة: درع للحظة"},
    "c29":{"rank":"زمني","def":11,"block":14,"dodge":32,"special":"اختلال الزمن: فرصة لإعادة الدور"},
    "c30":{"rank":"هجوم أسطوري","def":12,"block":10,"dodge":18,"special":"ثمن القوة: يزداد الهجوم مع سقوط الحلفاء"}
}

var rng := RandomNumberGenerator.new()
var player_team: Array[Dictionary] = []
var enemy_team: Array[Dictionary] = []
var energy := START_ENERGY
var round_number := 1
var match_number := 1
var player_wins := 0
var enemy_wins := 0
var tower_mode := false
var tower_floor := 1
var tower_points := 0
var tower_owned: Array[String] = []
var free_stats := {"atk":0,"def":0,"block":0,"dodge":0}
var tower_battle_won := false
var tower_completed := false
var bot_mode := false
var active_bot: Dictionary = {}
var virtual_players: Array[Dictionary] = []
var saved_deck_ids: Array[String] = []
var deck_selection: Array[String] = []
var selected_player := -1
var battle_over := false
var duel_active := false
var duel_step := 0
var duel_player_index := -1
var duel_enemy_index := -1
var duel_starter := "player"
var duel_paused := false
var duel_timer: Timer
var duel_used := {"player":false,"enemy":false}

var title_label: Label
var round_label: Label
var energy_label: Label
var status_label: Label
var player_board: GridContainer
var enemy_board: GridContainer
var player_hp_label: Label
var enemy_hp_label: Label
var player_hp_bar: ProgressBar
var enemy_hp_bar: ProgressBar
var duel_panel: PanelContainer
var duel_text: Label
var duel_status: Label
var duel_player_info: Label
var duel_enemy_info: Label
var duel_player_art: Control
var duel_enemy_art: Control
var duel_player_stats: Label
var duel_enemy_stats: Label
var duel_player_hpbar: ProgressBar
var duel_enemy_hpbar: ProgressBar
var duel_attack_button: Button
var duel_pause_button: Button
var duel_finish_button: Button
var player_count_label: Label
var enemy_count_label: Label
var end_turn_button: Button
var next_battle_button: Button
var tower_button: Button
var stat_choice: OptionButton
var spend_point_button: Button
var bot_choice: OptionButton
var challenge_bot_button: Button
var deck_button: Button
var deck_panel: PanelContainer
var deck_grid: GridContainer
var deck_status: Label
var reward_panel: PanelContainer
var reward_grid: GridContainer
var reward_choices: Array[Dictionary] = []
var pending_cleared_floor := 0
var profile_panel: PanelContainer
var profile_content: VBoxContainer
var profile_title: Label
var profile_button: Button
var menu_button: Button
var home_panel: PanelContainer
var profile_xp := 0
var profile_level := 1
var profile_wins := 0
var profile_losses := 0
var profile_matches := 0
var profile_plays := 0
var profile_kills := 0
var unlocked_cards: Array[String] = []
var match_recorded := false

func _ready() -> void:
    rng.randomize()
    layout_direction = Control.LAYOUT_DIRECTION_RTL
    var arabic_font := load("res://fonts/NotoSansArabic.ttf") as Font
    if arabic_font != null:
        var ui_theme := Theme.new()
        ui_theme.default_font = arabic_font
        ui_theme.default_font_size = 24
        theme = ui_theme
    _load_progress()
    virtual_players = _build_virtual_players()
    _build_interface()
    _new_match()
    _open_home_menu()

func _style_home_button(button: Button, primary: bool = false) -> void:
    var normal := StyleBoxFlat.new()
    normal.bg_color = Color("#e6b85d") if primary else Color("#17233d")
    normal.border_color = Color("#f5d58c") if primary else Color("#52658c")
    normal.set_border_width_all(1)
    normal.set_corner_radius_all(12)
    normal.content_margin_left = 12
    normal.content_margin_right = 12
    normal.content_margin_top = 8
    normal.content_margin_bottom = 8
    var hover := normal.duplicate() as StyleBoxFlat
    hover.bg_color = Color("#f5d27e") if primary else Color("#24385b")
    button.add_theme_stylebox_override("normal", normal)
    button.add_theme_stylebox_override("hover", hover)
    button.add_theme_stylebox_override("pressed", hover)
    button.add_theme_color_override("font_color", Color("#17120a") if primary else Color("#e8edf8"))
    button.add_theme_color_override("font_hover_color", Color("#17120a") if primary else Color("#ffffff"))
func _open_home_menu() -> void:
    home_panel.visible = true

func _close_home_menu() -> void:
    home_panel.visible = false

func _menu_start_match() -> void:
    _new_match()
    _close_home_menu()

func _menu_start_tower() -> void:
    _start_tower()
    _close_home_menu()

func _menu_challenge_bot() -> void:
    bot_choice.select(0)
    _challenge_virtual_bot()
    _close_home_menu()

func _menu_open_deck() -> void:
    _close_home_menu()
    _open_deck_builder()

func _menu_open_profile() -> void:
    _close_home_menu()
    _open_profile()

func _menu_open_encyclopedia() -> void:
    _close_home_menu()
    profile_panel.visible = true
    _show_profile_tab("encyclopedia")
func _build_virtual_players() -> Array[Dictionary]:
    var bots: Array[Dictionary] = []
    for i in range(200):
        var style_index := i % BOT_STYLE_IDS.size()
        var deck_ids: Array[String] = []
        for j in range(5):
            deck_ids.append(str(CARD_POOL[(i * 7 + j * 11) % CARD_POOL.size()]["id"]))
        var level := 1 + ((i * 13 + int(floor(float(i) / 7.0)) * 3) % 50)
        bots.append({
            "id":"ai-%03d" % (i + 1),
            "number":i + 1,
            "name":BOT_FIRST_NAMES[int(floor(float(i) / 10.0))] + " " + BOT_EPITHETS[i % BOT_EPITHETS.size()],
            "level":level,
            "rating":650 + ((i * 97) % 1850),
            "style":BOT_STYLE_IDS[style_index],
            "style_name":BOT_STYLE_NAMES[style_index],
            "wins":int(floor(float(level) * 1.7 + float(i % 9))),
            "deck_ids":deck_ids
        })
    return bots

func _challenge_virtual_bot() -> void:
    match_recorded = false
    if bot_choice.selected < 0 or bot_choice.selected >= virtual_players.size():
        return
    active_bot = virtual_players[bot_choice.selected].duplicate(true)
    bot_mode = true
    tower_mode = false
    match_number = 1
    player_wins = 0
    enemy_wins = 0
    _start_bot_battle()

func _start_bot_battle() -> void:
    duel_timer.stop()
    duel_active = false
    duel_panel.visible = false
    var player_pool: Array[Dictionary] = CARD_POOL.duplicate(true)
    for id in tower_owned:
        var owned_card := _card_by_id(id)
        if not owned_card.is_empty():
            player_pool.append(owned_card)
    var player_deck := _get_player_deck(player_pool)
    player_team.clear()
    enemy_team.clear()
    var level := int(active_bot.get("level", 1))
    var hp_boost := 1.0 + minf(0.2, float(level - 1) * 0.004)
    var attack_boost := int(floor(float(level - 1) / 15.0))
    var bot_deck: Array = active_bot.get("deck_ids", [])
    var discovered: Array[String] = []
    for i in range(5):
        player_team.append(_fresh_card(player_deck[i]))
        discovered.append(str(player_deck[i]["id"]))
        var base := _card_by_id(str(bot_deck[i]))
        if base.is_empty():
            base = CARD_POOL[0].duplicate(true)
        var foe := _fresh_card(base)
        foe["max"] = int(round(float(foe["max"]) * hp_boost))
        foe["hp"] = foe["max"]
        foe["atk"] = int(foe["atk"]) + attack_boost
        enemy_team.append(foe)
        discovered.append(str(foe["id"]))
    _discover_cards(discovered)
    energy = START_ENERGY
    round_number = 1
    selected_player = -1
    battle_over = false
    _refresh()
    status_label.text = "بدأت مواجهة %s — المستوى %d · التقييم %d · الأسلوب %s." % [active_bot["name"], level, active_bot["rating"], active_bot["style_name"]]

func _choose_virtual_bot_action() -> Array[int]:
    var style := str(active_bot.get("style", "balanced"))
    var enemy_index := -1
    var target_index := -1
    var enemy_best := -1.0e20
    var target_best := 1.0e20
    for i in range(enemy_team.size()):
        var unit: Dictionary = enemy_team[i]
        if int(unit["hp"]) <= 0:
            continue
        var score: float = 0.0
        match style:
            "aggressive":
                score = float(unit["atk"]) * 2.0 + float(unit["hp"]) * 0.08
            "defensive":
                score = float(unit["hp"]) * 0.35 + float(unit["atk"])
            "tactical":
                score = float(unit["atk"]) * 1.4 - float(unit["hp"]) * 0.08
            "chaotic":
                score = rng.randf() * 20.0 + float(unit["atk"])
            _:
                score = float(unit["atk"]) + float(unit["hp"]) * 0.12
        if score > enemy_best:
            enemy_best = score
            enemy_index = i
    for i in range(player_team.size()):
        var unit: Dictionary = player_team[i]
        if int(unit["hp"]) <= 0:
            continue
        var score: float = 0.0
        match style:
            "aggressive":
                score = float(unit["hp"]) * 0.8 + float(unit["atk"]) * 0.25
            "tactical":
                score = float(unit["hp"]) * 0.65 + float(unit["atk"]) * 0.7
            "defensive":
                score = float(unit["hp"]) * 0.4 + float(unit["atk"]) * 0.3
            "chaotic":
                score = rng.randf() * 30.0 + float(unit["hp"])
            _:
                score = float(unit["hp"]) * 0.55 + float(unit["atk"]) * 0.45
        if score < target_best:
            target_best = score
            target_index = i
    return [enemy_index, target_index]

func _load_progress() -> void:
    var cfg := ConfigFile.new()
    if cfg.load(PROGRESS_PATH) != OK:
        return
    tower_floor = clampi(int(cfg.get_value("tower", "floor", 1)), 1, 50)
    tower_points = maxi(0, int(cfg.get_value("tower", "points", 0)))
    tower_completed = bool(cfg.get_value("tower", "completed", false))
    var saved_owned: Variant = cfg.get_value("tower", "owned", [])
    tower_owned.clear()
    if saved_owned is Array:
        for id in saved_owned:
            if TOWER_STATS.has(str(id)) and not tower_owned.has(str(id)):
                tower_owned.append(str(id))
    var saved_stats: Variant = cfg.get_value("tower", "free_stats", {})
    if saved_stats is Dictionary:
        for key in ["atk", "def", "block", "dodge"]:
            free_stats[key] = maxi(0, int(saved_stats.get(key, 0)))
    var saved_deck: Variant = cfg.get_value("tower", "deck_ids", [])
    saved_deck_ids.clear()
    if saved_deck is Array:
        for id in saved_deck:
            var card_id := str(id)
            var is_owned_tower := not card_id.begins_with("t") or tower_owned.has(card_id)
            if is_owned_tower and not _card_by_id(card_id).is_empty() and not saved_deck_ids.has(card_id):
                saved_deck_ids.append(card_id)
    if saved_deck_ids.size() != 5:
        saved_deck_ids.clear()
    profile_xp = maxi(0, int(cfg.get_value("profile", "xp", 0)))
    profile_level = maxi(1, int(cfg.get_value("profile", "level", 1)))
    profile_wins = maxi(0, int(cfg.get_value("profile", "wins", 0)))
    profile_losses = maxi(0, int(cfg.get_value("profile", "losses", 0)))
    profile_matches = maxi(0, int(cfg.get_value("profile", "matches", 0)))
    profile_plays = maxi(0, int(cfg.get_value("profile", "plays", 0)))
    profile_kills = maxi(0, int(cfg.get_value("profile", "kills", 0)))
    var saved_unlocked: Variant = cfg.get_value("profile", "unlocked", [])
    unlocked_cards.clear()
    if saved_unlocked is Array:
        for id in saved_unlocked:
            if _card_by_id(str(id)).size() > 0 and str(id).begins_with("c") and not unlocked_cards.has(str(id)):
                unlocked_cards.append(str(id))

func _xp_need() -> int:
    return 100 + (profile_level - 1) * 50

func _add_xp(amount: int) -> void:
    profile_xp += amount
    while profile_xp >= _xp_need():
        profile_xp -= _xp_need()
        profile_level += 1
    _save_progress()

func _discover_cards(ids: Array[String]) -> void:
    var changed := false
    for id in ids:
        if id.begins_with("c") and _card_by_id(id).size() > 0 and not unlocked_cards.has(id):
            unlocked_cards.append(id)
            changed = true
    if changed:
        _save_progress()

func _save_progress() -> void:
    if has_meta("test_mode") and bool(get_meta("test_mode")):
        return
    var cfg := ConfigFile.new()
    cfg.set_value("tower", "floor", tower_floor)
    cfg.set_value("tower", "points", tower_points)
    cfg.set_value("tower", "completed", tower_completed)
    cfg.set_value("tower", "owned", tower_owned)
    cfg.set_value("tower", "free_stats", free_stats)
    cfg.set_value("tower", "deck_ids", saved_deck_ids)
    cfg.set_value("profile", "xp", profile_xp)
    cfg.set_value("profile", "level", profile_level)
    cfg.set_value("profile", "wins", profile_wins)
    cfg.set_value("profile", "losses", profile_losses)
    cfg.set_value("profile", "matches", profile_matches)
    cfg.set_value("profile", "plays", profile_plays)
    cfg.set_value("profile", "kills", profile_kills)
    cfg.set_value("profile", "unlocked", unlocked_cards)
    var result := cfg.save(PROGRESS_PATH)
    if result != OK:
        push_warning("Could not save tower progress: %s" % result)

func _get_player_deck(pool: Array[Dictionary]) -> Array[Dictionary]:
    if saved_deck_ids.size() == 5:
        var selected: Array[Dictionary] = []
        var valid := true
        for id in saved_deck_ids:
            if str(id).begins_with("t") and not tower_owned.has(str(id)):
                valid = false
                break
            var card := _card_by_id(str(id))
            if card.is_empty():
                valid = false
                break
            selected.append(card)
        if valid and selected.size() == 5:
            return selected
    var shuffled := CARD_POOL.duplicate(true)
    shuffled.shuffle()
    var result: Array[Dictionary] = []
    for i in range(mini(5, shuffled.size())):
        result.append(shuffled[i])
    return result

func _open_deck_builder() -> void:
    deck_selection = saved_deck_ids.duplicate()
    deck_panel.visible = true
    _render_deck_builder()

func _render_deck_builder() -> void:
    for child in deck_grid.get_children():
        child.queue_free()
    deck_status.text = "اختر %d من 5 بطاقات." % deck_selection.size()
    var pool: Array[Dictionary] = CARD_POOL.duplicate(true)
    pool.append_array(TOWER_CARDS.duplicate(true))
    for card in pool:
        var id := str(card["id"])
        var button := Button.new()
        button.text = ""
        button.custom_minimum_size = Vector2(0, 220)
        button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
        var card_content := VBoxContainer.new()
        card_content.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
        card_content.offset_left = 4
        card_content.offset_top = 3
        card_content.offset_right = -4
        card_content.offset_bottom = -3
        card_content.mouse_filter = Control.MOUSE_FILTER_IGNORE
        card_content.add_theme_constant_override("separation", 2)
        button.add_child(card_content)
        card_content.add_child(_card_art_holder(id, 118))
        var card_label := Label.new()
        card_label.text = "%s · %s\\nهجوم %d · صحة %d" % [card["name"], card["role"], card["atk"], card["max"]]
        card_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
        card_label.add_theme_font_size_override("font_size", 12)
        card_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
        card_content.add_child(card_label)
        button.disabled = str(id).begins_with("t") and not tower_owned.has(id)
        if deck_selection.has(id):
            button.modulate = Color("#ffd777")
        button.pressed.connect(_toggle_deck_card.bind(id))
        deck_grid.add_child(button)

func _toggle_deck_card(card_id: String) -> void:
    if deck_selection.has(card_id):
        deck_selection.erase(card_id)
    elif deck_selection.size() < 5:
        if card_id.begins_with("t") and not tower_owned.has(card_id):
            deck_status.text = "يجب اكتساب بطاقة البرج أولاً."
            return
        deck_selection.append(card_id)
    else:
        deck_status.text = "التشكيلة مكتملة. أزل بطاقة أولاً."
        return
    _render_deck_builder()

func _save_deck_builder() -> void:
    if deck_selection.size() != 5:
        deck_status.text = "يجب اختيار خمس بطاقات بالضبط."
        return
    saved_deck_ids = deck_selection.duplicate()
    _save_progress()
    deck_panel.visible = false
    status_label.text = "تم حفظ تشكيلتك. ستُستخدم في برج السماء وتحديات الخصوم الافتراضيين."

func _card_by_id(card_id: String) -> Dictionary:
    for card in TOWER_CARDS:
        if str(card["id"]) == card_id:
            return card.duplicate(true)
    for card in CARD_POOL:
        if str(card["id"]) == card_id:
            return card.duplicate(true)
    return {}

func _start_tower() -> void:
    if tower_mode:
        _new_match()
        status_label.text = "عدت إلى نمط المباراة العادي."
        _refresh()
        return
    tower_mode = true
    bot_mode = false
    active_bot.clear()
    tower_battle_won = false
    _start_tower_battle()

func _start_tower_battle() -> void:
    duel_timer.stop()
    duel_active = false
    duel_panel.visible = false
    var player_pool: Array[Dictionary] = CARD_POOL.duplicate(true)
    for id in tower_owned:
        var owned_card := _card_by_id(id)
        if not owned_card.is_empty():
            player_pool.append(owned_card)
    var player_deck := _get_player_deck(player_pool)
    var enemy_pool: Array[Dictionary] = CARD_POOL.duplicate(true)
    enemy_pool.shuffle()
    player_team.clear()
    enemy_team.clear()
    for i in range(5):
        player_team.append(_fresh_card(player_deck[i]))
        var foe := _fresh_card(enemy_pool[i])
        foe["max"] = int(round(float(foe["max"]) * (1.0 + float(tower_floor) * 0.035)))
        foe["hp"] = foe["max"]
        foe["atk"] = int(foe["atk"]) + int(floor(float(tower_floor) * 0.18))
        foe["_tower_bonus"] = tower_floor
        enemy_team.append(foe)
    energy = START_ENERGY
    round_number = 1
    selected_player = -1
    battle_over = false
    tower_battle_won = false
    _refresh()
    status_label.text = "برج السماء — الطابق %d من 50. كل انتصار يمنحك نقطتي تطوير." % tower_floor

func _open_tower_reward(cleared_floor: int) -> void:
    reward_choices.clear()
    var available: Array[Dictionary] = []
    for card in TOWER_CARDS:
        if not tower_owned.has(str(card["id"])):
            available.append(card)
    available.shuffle()
    for i in range(available.size()):
        reward_choices.append(available[i].duplicate(true))
    if reward_choices.is_empty():
        _advance_tower_floor(cleared_floor, "اكتملت مجموعة بطاقات امتياز البرج.")
        return
    for child in reward_grid.get_children():
        child.queue_free()
    for i in range(reward_choices.size()):
        var card: Dictionary = reward_choices[i]
        var choice := Button.new()
        choice.text = "امتياز مجهول %d\nاختر هذه البطاقة" % (i + 1)
        choice.custom_minimum_size = Vector2(0, 88)
        choice.size_flags_horizontal = Control.SIZE_EXPAND_FILL
        choice.pressed.connect(_claim_tower_reward.bind(str(card["id"])))
        reward_grid.add_child(choice)
    reward_panel.visible = true

func _claim_tower_reward(card_id: String) -> void:
    for card in reward_choices:
        if str(card["id"]) == card_id and not tower_owned.has(card_id):
            tower_owned.append(card_id)
            var reward_name := str(card["name"])
            _advance_tower_floor(pending_cleared_floor, "حصلت على بطاقة %s %s." % [card["icon"], reward_name])
            return

func _advance_tower_floor(cleared_floor: int, reward_message: String) -> void:
    reward_panel.visible = false
    var summary := ""
    if cleared_floor < 50:
        tower_floor = cleared_floor + 1
        summary = "اجتزت الطابق %d! انتقلت إلى الطابق %d وحصلت على نقطتي تطوير. %s" % [cleared_floor, tower_floor, reward_message]
    else:
        tower_completed = true
        summary = "أكملت برج السماء ذي الطوابق الخمسين! %s" % reward_message
    _save_progress()
    _start_tower_battle()
    status_label.text = summary
    _refresh()


func _spend_tower_point() -> void:
    if tower_points <= 0:
        status_label.text = "لا توجد نقاط تطوير حرة. اكسب نقطتين بعد اجتياز طابق."
        return
    var keys := ["atk", "def", "block", "dodge"]
    var key: String = keys[clampi(stat_choice.selected, 0, 3)]
    free_stats[key] = int(free_stats[key]) + 1
    tower_points -= 1
    _save_progress()
    var names := {"atk":"الهجوم", "def":"الدفاع", "block":"الصد", "dodge":"المراوغة"}
    status_label.text = "تم تطوير %s نقطة واحدة. المتبقي: %d." % [names[key], tower_points]
    _refresh()

func _build_interface() -> void:
    var bg := Control.new()
    bg.set_script(FANTASY_BACKDROP_SCRIPT)
    bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
    add_child(bg)
    var scroll := ScrollContainer.new()
    scroll.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
    add_child(scroll)
    var root := VBoxContainer.new()
    root.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    root.add_theme_constant_override("separation", 6)
    root.add_theme_constant_override("margin_left", 14)
    root.add_theme_constant_override("margin_right", 14)
    root.add_theme_constant_override("margin_top", 14)
    root.add_theme_constant_override("margin_bottom", 14)
    scroll.add_child(root)

    title_label = Label.new()
    title_label.text = "أساطير البطاقات"
    title_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    title_label.add_theme_font_size_override("font_size", 28)
    title_label.add_theme_color_override("font_color", Color("#ffd777"))
    title_label.add_theme_color_override("font_shadow_color", Color("#8d4e20"))
    title_label.add_theme_constant_override("shadow_offset_x", 1)
    title_label.add_theme_constant_override("shadow_offset_y", 2)
    root.add_child(title_label)

    menu_button = Button.new()
    menu_button.text = "القائمة الرئيسية"
    menu_button.custom_minimum_size.y = 36
    menu_button.pressed.connect(_open_home_menu)
    _style_home_button(menu_button)
    root.add_child(menu_button)

    round_label = Label.new()
    round_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    root.add_child(round_label)

    var enemy_heading := Label.new()
    enemy_heading.text = "فريق الخصم"
    enemy_heading.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    enemy_heading.add_theme_color_override("font_color", Color("#ff899c"))
    enemy_heading.add_theme_font_size_override("font_size", 16)
    root.add_child(enemy_heading)
    enemy_count_label = Label.new()
    enemy_count_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    root.add_child(enemy_count_label)
    enemy_board = GridContainer.new()
    enemy_board.columns = 2
    enemy_board.add_theme_constant_override("h_separation", 8)
    enemy_board.add_theme_constant_override("v_separation", 8)
    root.add_child(enemy_board)

    var versus := Label.new()
    versus.text = "ساحة المبارزة"
    versus.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    versus.add_theme_color_override("font_color", Color("#ffd777"))
    root.add_child(versus)

    var player_heading := Label.new()
    player_heading.text = "فريقك"
    player_heading.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    player_heading.add_theme_color_override("font_color", Color("#82d2ff"))
    player_heading.add_theme_font_size_override("font_size", 16)
    root.add_child(player_heading)
    player_count_label = Label.new()
    player_count_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    root.add_child(player_count_label)
    player_board = GridContainer.new()
    player_board.columns = 2
    player_board.add_theme_constant_override("h_separation", 8)
    player_board.add_theme_constant_override("v_separation", 8)
    root.add_child(player_board)

    energy_label = Label.new()
    energy_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    energy_label.add_theme_color_override("font_color", Color("#78c8ff"))
    root.add_child(energy_label)

    status_label = Label.new()
    status_label.custom_minimum_size.y = 44
    status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    status_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    status_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
    root.add_child(status_label)

    var controls := HBoxContainer.new()
    controls.add_theme_constant_override("separation", 8)
    root.add_child(controls)
    end_turn_button = Button.new()
    end_turn_button.text = "إنهاء الدور"
    end_turn_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    end_turn_button.custom_minimum_size.y = 48
    end_turn_button.pressed.connect(_end_player_turn)
    controls.add_child(end_turn_button)
    next_battle_button = Button.new()
    next_battle_button.text = "مباراة جديدة"
    next_battle_button.custom_minimum_size.y = 48
    next_battle_button.pressed.connect(_continue_match)
    controls.add_child(next_battle_button)

    var tower_controls := HBoxContainer.new()
    tower_controls.add_theme_constant_override("separation", 6)
    root.add_child(tower_controls)
    tower_button = Button.new()
    tower_button.text = "برج السماء"
    tower_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    tower_button.custom_minimum_size.y = 42
    tower_button.pressed.connect(_start_tower)
    tower_controls.add_child(tower_button)
    stat_choice = OptionButton.new()
    stat_choice.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    stat_choice.custom_minimum_size.y = 42
    stat_choice.add_item("+ هجوم")
    stat_choice.add_item("+ دفاع")
    stat_choice.add_item("+ صد")
    stat_choice.add_item("+ مراوغة")
    tower_controls.add_child(stat_choice)
    spend_point_button = Button.new()
    spend_point_button.text = "تطوير نقطة"
    spend_point_button.custom_minimum_size.y = 42
    spend_point_button.pressed.connect(_spend_tower_point)
    tower_controls.add_child(spend_point_button)

    var bot_controls := HBoxContainer.new()
    bot_controls.add_theme_constant_override("separation", 6)
    root.add_child(bot_controls)
    bot_choice = OptionButton.new()
    bot_choice.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    bot_choice.custom_minimum_size.y = 42
    for bot in virtual_players:
        bot_choice.add_item("%03d · %s · %s · م%d" % [bot["number"], bot["name"], bot["style_name"], bot["level"]])
    bot_controls.add_child(bot_choice)
    challenge_bot_button = Button.new()
    challenge_bot_button.text = "تحدَّ"
    challenge_bot_button.custom_minimum_size.y = 42
    challenge_bot_button.pressed.connect(_challenge_virtual_bot)
    bot_controls.add_child(challenge_bot_button)
    deck_button = Button.new()
    deck_button.text = "تشكيلتي"
    deck_button.custom_minimum_size.y = 42
    deck_button.pressed.connect(_open_deck_builder)
    bot_controls.add_child(deck_button)
    profile_button = Button.new()
    profile_button.text = "ملفي"
    profile_button.custom_minimum_size.y = 42
    profile_button.pressed.connect(_open_profile)
    bot_controls.add_child(profile_button)

    duel_timer = Timer.new()
    duel_timer.wait_time = 0.9
    duel_timer.one_shot = true
    duel_timer.timeout.connect(_duel_attack)
    add_child(duel_timer)

    duel_panel = PanelContainer.new()
    duel_panel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    duel_panel.visible = false
    var duel_panel_style := StyleBoxFlat.new()
    duel_panel_style.bg_color = Color("#0d1426")
    duel_panel_style.border_color = Color("#d8b75f")
    duel_panel_style.set_border_width_all(2)
    duel_panel_style.set_corner_radius_all(20)
    duel_panel.add_theme_stylebox_override("panel", duel_panel_style)
    add_child(duel_panel)
    var duel_box := VBoxContainer.new()
    duel_box.alignment = BoxContainer.ALIGNMENT_CENTER
    duel_box.add_theme_constant_override("separation", 16)
    duel_panel.add_child(duel_box)
    var duel_title := Label.new()
    duel_title.text = "مواجهة البطاقات"
    duel_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    duel_title.add_theme_font_size_override("font_size", 26)
    duel_title.add_theme_color_override("font_color", Color("#ffd777"))
    duel_box.add_child(duel_title)
    duel_arena = Control.new()
    duel_arena.set_script(COMBAT_ARENA_SCRIPT)
    duel_box.add_child(duel_arena)
    var duel_cards_row := HBoxContainer.new()
    duel_cards_row.add_theme_constant_override("separation", 10)
    duel_box.add_child(duel_cards_row)
    var duel_player_card := PanelContainer.new()
    duel_player_card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    var duel_player_style := StyleBoxFlat.new()
    duel_player_style.bg_color = Color("#172b48")
    duel_player_style.border_color = Color("#63baff")
    duel_player_style.set_border_width_all(2)
    duel_player_style.set_corner_radius_all(14)
    duel_player_card.add_theme_stylebox_override("panel", duel_player_style)
    duel_cards_row.add_child(duel_player_card)
    var duel_player_box := VBoxContainer.new()
    duel_player_box.add_theme_constant_override("separation", 6)
    duel_player_card.add_child(duel_player_box)
    duel_player_info = Label.new()
    duel_player_info.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    duel_player_info.add_theme_color_override("font_color", Color("#a9ddff"))
    duel_player_box.add_child(duel_player_info)
    var player_art_holder := _card_art_holder("c01", 136)
    duel_player_art = player_art_holder.get_child(0) as Control
    duel_player_box.add_child(player_art_holder)
    duel_player_hpbar = ProgressBar.new()
    duel_player_hpbar.show_percentage = false
    duel_player_hpbar.custom_minimum_size.y = 12
    duel_player_box.add_child(duel_player_hpbar)
    duel_player_stats = Label.new()
    duel_player_stats.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    duel_player_stats.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    duel_player_stats.add_theme_font_size_override("font_size", 11)
    duel_player_box.add_child(duel_player_stats)
    var versus_label := Label.new()
    versus_label.text = "VS"
    versus_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
    versus_label.add_theme_color_override("font_color", Color("#ffd777"))
    versus_label.add_theme_font_size_override("font_size", 18)
    duel_cards_row.add_child(versus_label)
    var duel_enemy_card := PanelContainer.new()
    duel_enemy_card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    var duel_enemy_style := StyleBoxFlat.new()
    duel_enemy_style.bg_color = Color("#2a1b31")
    duel_enemy_style.border_color = Color("#ff778b")
    duel_enemy_style.set_border_width_all(2)
    duel_enemy_style.set_corner_radius_all(14)
    duel_enemy_card.add_theme_stylebox_override("panel", duel_enemy_style)
    duel_cards_row.add_child(duel_enemy_card)
    var duel_enemy_box := VBoxContainer.new()
    duel_enemy_box.add_theme_constant_override("separation", 6)
    duel_enemy_card.add_child(duel_enemy_box)
    duel_enemy_info = Label.new()
    duel_enemy_info.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    duel_enemy_info.add_theme_color_override("font_color", Color("#ffadba"))
    duel_enemy_box.add_child(duel_enemy_info)
    var enemy_art_holder := _card_art_holder("c02", 136)
    duel_enemy_art = enemy_art_holder.get_child(0) as Control
    duel_enemy_box.add_child(enemy_art_holder)
    duel_enemy_hpbar = ProgressBar.new()
    duel_enemy_hpbar.show_percentage = false
    duel_enemy_hpbar.custom_minimum_size.y = 12
    duel_enemy_box.add_child(duel_enemy_hpbar)
    duel_enemy_stats = Label.new()
    duel_enemy_stats.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    duel_enemy_stats.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    duel_enemy_stats.add_theme_font_size_override("font_size", 11)
    duel_enemy_box.add_child(duel_enemy_stats)
    duel_text = Label.new()
    duel_text.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    duel_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    duel_text.add_theme_color_override("font_color", Color("#d6dcef"))
    duel_box.add_child(duel_text)
    duel_status = Label.new()
    duel_status.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    duel_status.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    duel_status.custom_minimum_size.y = 70
    duel_box.add_child(duel_status)
    duel_attack_button = Button.new()
    duel_attack_button.text = "بدء الهجوم"
    duel_attack_button.custom_minimum_size.y = 52
    duel_attack_button.pressed.connect(_duel_attack)
    duel_box.add_child(duel_attack_button)
    duel_pause_button = Button.new()
    duel_pause_button.text = "إيقاف"
    duel_pause_button.custom_minimum_size.y = 48
    duel_pause_button.pressed.connect(_toggle_duel_pause)
    duel_box.add_child(duel_pause_button)
    duel_finish_button = Button.new()
    duel_finish_button.text = "الحسم الفوري"
    duel_finish_button.custom_minimum_size.y = 48
    duel_finish_button.pressed.connect(_auto_resolve_duel)
    duel_box.add_child(duel_finish_button)
    var retreat := Button.new()
    retreat.text = "إغلاق المواجهة"
    retreat.custom_minimum_size.y = 48
    retreat.pressed.connect(_close_duel)
    duel_box.add_child(retreat)

    deck_panel = PanelContainer.new()
    deck_panel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    deck_panel.visible = false
    var deck_panel_style := StyleBoxFlat.new()
    deck_panel_style.bg_color = Color("#0d1426")
    deck_panel_style.border_color = Color("#d8b75f")
    deck_panel_style.set_border_width_all(2)
    deck_panel_style.set_corner_radius_all(20)
    deck_panel.add_theme_stylebox_override("panel", deck_panel_style)
    add_child(deck_panel)
    var deck_box := VBoxContainer.new()
    deck_box.add_theme_constant_override("separation", 8)
    deck_panel.add_child(deck_box)
    var deck_title := Label.new()
    deck_title.text = "تشكيلة البرج والخصوم الافتراضيين — اختر 5 بطاقات"
    deck_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    deck_title.add_theme_font_size_override("font_size", 20)
    deck_box.add_child(deck_title)
    deck_status = Label.new()
    deck_status.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    deck_box.add_child(deck_status)
    var deck_scroll := ScrollContainer.new()
    deck_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
    deck_box.add_child(deck_scroll)
    deck_grid = GridContainer.new()
    deck_grid.columns = 2
    deck_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    deck_scroll.add_child(deck_grid)
    var deck_actions := HBoxContainer.new()
    deck_box.add_child(deck_actions)
    var deck_save := Button.new()
    deck_save.text = "حفظ التشكيلة"
    deck_save.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    deck_save.custom_minimum_size.y = 48
    deck_save.pressed.connect(_save_deck_builder)
    deck_actions.add_child(deck_save)
    var deck_close := Button.new()
    deck_close.text = "إغلاق"
    deck_close.custom_minimum_size.y = 48
    deck_close.pressed.connect(func(): deck_panel.visible = false)
    deck_actions.add_child(deck_close)

    reward_panel = PanelContainer.new()
    reward_panel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    reward_panel.visible = false
    var reward_panel_style := StyleBoxFlat.new()
    reward_panel_style.bg_color = Color("#0d1426")
    reward_panel_style.border_color = Color("#d8b75f")
    reward_panel_style.set_border_width_all(2)
    reward_panel_style.set_corner_radius_all(20)
    reward_panel.add_theme_stylebox_override("panel", reward_panel_style)
    add_child(reward_panel)
    var reward_box := VBoxContainer.new()
    reward_box.alignment = BoxContainer.ALIGNMENT_CENTER
    reward_box.add_theme_constant_override("separation", 16)
    reward_panel.add_child(reward_box)
    var reward_title := Label.new()
    reward_title.text = "مكافأة برج السماء"
    reward_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    reward_title.add_theme_font_size_override("font_size", 26)
    reward_box.add_child(reward_title)
    var reward_hint := Label.new()
    reward_hint.text = "اختر بطاقة واحدة من بين 15 بطاقة امتياز مخفية. كل بطاقة مكتسبة تُستبعد من الاختيارات القادمة."
    reward_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    reward_hint.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    reward_box.add_child(reward_hint)
    var reward_scroll := ScrollContainer.new()
    reward_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
    reward_scroll.custom_minimum_size.y = 280
    reward_box.add_child(reward_scroll)
    reward_grid = GridContainer.new()
    reward_grid.columns = 3
    reward_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    reward_grid.add_theme_constant_override("h_separation", 8)
    reward_grid.add_theme_constant_override("v_separation", 8)
    reward_scroll.add_child(reward_grid)

    profile_panel = PanelContainer.new()
    profile_panel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    profile_panel.visible = false
    var profile_panel_style := StyleBoxFlat.new()
    profile_panel_style.bg_color = Color("#0d1426")
    profile_panel_style.border_color = Color("#d8b75f")
    profile_panel_style.set_border_width_all(2)
    profile_panel_style.set_corner_radius_all(20)
    profile_panel.add_theme_stylebox_override("panel", profile_panel_style)
    add_child(profile_panel)
    var profile_box := VBoxContainer.new()
    profile_box.add_theme_constant_override("separation", 8)
    profile_panel.add_child(profile_box)
    profile_title = Label.new()
    profile_title.text = "ملف اللاعب"
    profile_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    profile_title.add_theme_font_size_override("font_size", 24)
    profile_box.add_child(profile_title)
    var profile_tabs := HBoxContainer.new()
    profile_tabs.add_theme_constant_override("separation", 4)
    profile_box.add_child(profile_tabs)
    var tabs := [
        ["الإحصائيات", "stats"],
        ["الأهداف", "quests"],
        ["مجموعتي", "collection"],
        ["الموسوعة", "encyclopedia"]
    ]
    for tab in tabs:
        var tab_button := Button.new()
        tab_button.text = tab[0]
        tab_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
        tab_button.custom_minimum_size.y = 42
        tab_button.pressed.connect(_show_profile_tab.bind(str(tab[1])))
        profile_tabs.add_child(tab_button)
    var profile_scroll := ScrollContainer.new()
    profile_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
    profile_box.add_child(profile_scroll)
    profile_content = VBoxContainer.new()
    profile_content.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    profile_scroll.add_child(profile_content)
    var profile_close := Button.new()
    profile_close.text = "إغلاق الملف"
    profile_close.custom_minimum_size.y = 48
    profile_close.pressed.connect(func(): profile_panel.visible = false)
    profile_box.add_child(profile_close)
    home_panel = PanelContainer.new()
    home_panel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    home_panel.visible = false
    var home_style := StyleBoxFlat.new()
    home_style.bg_color = Color("#080d1b")
    home_style.border_color = Color("#d8b75f")
    home_style.set_border_width_all(2)
    home_style.set_corner_radius_all(22)
    home_panel.add_theme_stylebox_override("panel", home_style)
    add_child(home_panel)
    var home_box := VBoxContainer.new()
    home_box.alignment = BoxContainer.ALIGNMENT_CENTER
    home_box.add_theme_constant_override("separation", 12)
    home_panel.add_child(home_box)
    var home_title := Label.new()
    home_title.text = "أساطير البطاقات"
    home_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    home_title.add_theme_font_size_override("font_size", 30)
    home_title.add_theme_color_override("font_color", Color("#ffd777"))
    home_box.add_child(home_title)
    var home_subtitle := Label.new()
    home_subtitle.text = "اختر ساحة اللعب التي تريد دخولها"
    home_subtitle.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    home_subtitle.add_theme_color_override("font_color", Color("#aebbd4"))
    home_box.add_child(home_subtitle)
    var home_start := Button.new()
    home_start.text = "ابدأ مباراة جديدة"
    home_start.custom_minimum_size.y = 54
    home_start.pressed.connect(_menu_start_match)
    _style_home_button(home_start, true)
    home_box.add_child(home_start)
    var home_tower := Button.new()
    home_tower.text = "برج السماء · 50 طابقًا"
    home_tower.custom_minimum_size.y = 50
    home_tower.pressed.connect(_menu_start_tower)
    _style_home_button(home_tower, false)
    home_box.add_child(home_tower)
    var home_bot := Button.new()
    home_bot.text = "تحدي خصم افتراضي"
    home_bot.custom_minimum_size.y = 50
    home_bot.pressed.connect(_menu_challenge_bot)
    _style_home_button(home_bot, false)
    home_box.add_child(home_bot)
    var home_deck := Button.new()
    home_deck.text = "تعديل تشكيلتي"
    home_deck.custom_minimum_size.y = 46
    home_deck.pressed.connect(_menu_open_deck)
    _style_home_button(home_deck, false)
    home_box.add_child(home_deck)
    var home_profile := Button.new()
    home_profile.text = "ملف اللاعب والمجموعة"
    home_profile.custom_minimum_size.y = 46
    home_profile.pressed.connect(_menu_open_profile)
    _style_home_button(home_profile, false)
    home_box.add_child(home_profile)
    var home_encyclopedia := Button.new()
    home_encyclopedia.text = "موسوعة البطاقات"
    home_encyclopedia.custom_minimum_size.y = 46
    home_encyclopedia.pressed.connect(_menu_open_encyclopedia)
    _style_home_button(home_encyclopedia, false)
    home_box.add_child(home_encyclopedia)
    var home_resume := Button.new()
    home_resume.text = "متابعة المعركة الحالية"
    home_resume.custom_minimum_size.y = 44
    home_resume.pressed.connect(_close_home_menu)
    _style_home_button(home_resume, false)
    home_box.add_child(home_resume)

func _profile_line(text_value: String) -> void:
    var line := Label.new()
    line.text = text_value
    line.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    line.custom_minimum_size.y = 30
    profile_content.add_child(line)

func _open_profile() -> void:
    profile_panel.visible = true
    _show_profile_tab("stats")

func _show_profile_tab(tab: String) -> void:
    var titles := {"stats":"إحصائيات اللاعب", "quests":"الأهداف", "collection":"مجموعتي", "encyclopedia":"موسوعة البطاقات"}
    profile_title.text = str(titles.get(tab, "ملف اللاعب"))
    for child in profile_content.get_children():
        child.queue_free()
    if tab == "stats":
        var rate := 0 if profile_matches == 0 else int(round(float(profile_wins) / float(profile_matches) * 100.0))
        _profile_line("المستوى %d · الخبرة %d / %d" % [profile_level, profile_xp, _xp_need()])
        _profile_line("المباريات %d · الانتصارات %d · الخسائر %d · نسبة الفوز %d%%" % [profile_matches, profile_wins, profile_losses, rate])
        _profile_line("الهجمات %d · البطاقات التي أسقطتها %d" % [profile_plays, profile_kills])
        _profile_line("البرج: الطابق %d / 50 · نقاط التطوير %d · بطاقات الامتياز %d / 15" % [tower_floor, tower_points, tower_owned.size()])
        _profile_line("صفاتك: هجوم %d · دفاع %d · صد %d · مراوغة %d" % [free_stats["atk"], free_stats["def"], free_stats["block"], free_stats["dodge"]])
    elif tab == "quests":
        _profile_line("الأهداف اليومية")
        _profile_line("اربح مباراتين: %d / 2" % mini(profile_wins, 2))
        _profile_line("أسقط 5 بطاقات: %d / 5" % mini(profile_kills, 5))
        _profile_line("نفّذ 10 هجمات: %d / 10" % mini(profile_plays, 10))
        _profile_line("تتقدم هذه الأهداف تلقائياً مع اللعب.")
    elif tab == "collection":
        _profile_line("البطاقات المكتشفة: %d / 30" % unlocked_cards.size())
        for card in CARD_POOL:
            var id := str(card["id"])
            if unlocked_cards.has(id):
                _profile_line("%s · %s" % [card["name"], card["role"]])
            else:
                _profile_line(" بطاقة مقفلة · اكتشفها أثناء المباريات")
        _profile_line("بطاقات امتياز البرج المكتسبة: %d / 15" % tower_owned.size())
        for id in tower_owned:
            var tower_card := _card_by_id(id)
            _profile_line("%s · %s" % [tower_card["name"], tower_card["role"]])
    elif tab == "encyclopedia":
        for card in CARD_POOL:
            var id := str(card["id"])
            if unlocked_cards.has(id):
                _profile_line("%s · صحة %d · هجوم %d · طاقة %d" % [card["name"], card["max"], card["atk"], card["cost"]])
                _profile_line("%s — %s" % [card["role"], card["desc"]])
            else:
                _profile_line(" بطاقة غير مكتشفة — العب لاكتشافها.")

func _fresh_card(source: Dictionary) -> Dictionary:
    var card := source.duplicate(true)
    card["hp"] = int(card["max"])
    card["shield"] = 0
    card["skip"] = 0
    card["used"] = false
    card["duel_used"] = false
    card["atk_debuff"] = 0
    card["_tower_bonus"] = 0
    return card

func _new_match() -> void:
    match_recorded = false
    tower_mode = false
    bot_mode = false
    active_bot.clear()
    tower_battle_won = false
    duel_timer.stop()
    duel_active = false
    duel_panel.visible = false
    battle_over = false
    match_number = 1
    player_wins = 0
    enemy_wins = 0
    _new_battle()

func _continue_match() -> void:
    if not battle_over:
        return
    if tower_mode:
        if tower_battle_won:
            pending_cleared_floor = tower_floor
            if pending_cleared_floor < 50:
                tower_points += 2
                _save_progress()
                if SKY_MILESTONES.has(pending_cleared_floor):
                    _open_tower_reward(pending_cleared_floor)
                    return
                _advance_tower_floor(pending_cleared_floor, "")
            else:
                tower_completed = true
                _save_progress()
                _start_tower_battle()
                status_label.text = "وصلت إلى قمة برج السماء! اكتملت الطوابق الخمسون. يمكنك إعادة تحدي القمة."
                _refresh()
        else:
            _start_tower_battle()
            status_label.text = "لم تجتز الطابق %d. يمكنك المحاولة مرة أخرى." % tower_floor
            _refresh()
        return
    if player_wins >= 2 or enemy_wins >= 2 or match_number >= 3:
        _new_match()
    else:
        match_number += 1
        if bot_mode:
            _start_bot_battle()
        else:
            _new_battle()

func _new_battle() -> void:
    var deck := CARD_POOL.duplicate(true)
    deck.shuffle()
    player_team.clear()
    enemy_team.clear()
    var discovered: Array[String] = []
    for i in range(5):
        player_team.append(_fresh_card(deck[i]))
        enemy_team.append(_fresh_card(deck[i + 5]))
        discovered.append(str(deck[i]["id"]))
        discovered.append(str(deck[i + 5]["id"]))
    _discover_cards(discovered)
    energy = START_ENERGY
    round_number = 1
    selected_player = -1
    battle_over = false
    _refresh()
    status_label.text = "تم توزيع 10 بطاقات مختلفة عشوائيًا: 5 لك و5 للخصم. اختر بطاقة ثم هدفًا."

func _alive(team: Array[Dictionary]) -> Array[Dictionary]:
    var result: Array[Dictionary] = []
    for card in team:
        if int(card["hp"]) > 0:
            result.append(card)
    return result

func _card_art_holder(card_id: String, art_size: float) -> CenterContainer:
    var holder := CenterContainer.new()
    holder.custom_minimum_size.y = art_size
    holder.mouse_filter = Control.MOUSE_FILTER_IGNORE
    var art := Control.new()
    art.set_script(CARD_ART_SCRIPT)
    art.set("card_id", card_id)
    art.name = "CardArtwork"
    art.custom_minimum_size = Vector2(art_size, art_size)
    art.mouse_filter = Control.MOUSE_FILTER_IGNORE
    holder.add_child(art)
    return holder

func _render_team(board: GridContainer, team: Array[Dictionary], is_enemy: bool) -> void:
    for child in board.get_children():
        child.queue_free()
    for i in range(team.size()):
        var card: Dictionary = team[i]
        var button := Button.new()
        var hp := int(card["hp"])
        var max_hp := maxi(1, int(card["max"]))
        var percent := int(round(float(hp) / float(max_hp) * 100.0))
        var stats := _stats(card)
        var selected := not is_enemy and selected_player == i
        var normal := StyleBoxFlat.new()
        normal.bg_color = Color("#21172f") if is_enemy else Color("#102744")
        normal.border_color = Color("#ff778b") if is_enemy else Color("#63baff")
        if selected:
            normal.border_color = Color("#ffd777")
        normal.set_border_width_all(3 if selected else 2)
        normal.set_corner_radius_all(17)
        normal.shadow_color = Color(0.01, 0.02, 0.08, 0.72)
        normal.shadow_size = 9
        var hover := StyleBoxFlat.new()
        hover.bg_color = Color("#3b263d") if is_enemy else Color("#203c60")
        hover.border_color = Color("#ffd777")
        hover.set_border_width_all(2)
        hover.set_corner_radius_all(17)
        var pressed := StyleBoxFlat.new()
        pressed.bg_color = Color("#251a2a") if is_enemy else Color("#12233b")
        pressed.border_color = Color("#ffd777")
        pressed.set_border_width_all(2)
        pressed.set_corner_radius_all(17)
        button.add_theme_stylebox_override("normal", normal)
        button.add_theme_stylebox_override("hover", hover)
        button.add_theme_stylebox_override("pressed", pressed)
        button.add_theme_color_override("font_color", Color("#f7f5ff"))
        button.custom_minimum_size = Vector2(0, 292)
        button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
        button.disabled = hp <= 0 or battle_over
        if not is_enemy:
            button.pressed.connect(_select_player.bind(i))
        else:
            button.pressed.connect(_select_target.bind(i))

        var card_box := VBoxContainer.new()
        card_box.set_anchors_preset(Control.PRESET_FULL_RECT)
        card_box.offset_left = 6
        card_box.offset_top = 5
        card_box.offset_right = -6
        card_box.offset_bottom = -5
        card_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
        card_box.add_theme_constant_override("separation", 2)
        button.add_child(card_box)

        var name_label := Label.new()
        name_label.text = str(card["name"])
        name_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
        name_label.add_theme_font_size_override("font_size", 18)
        name_label.add_theme_color_override("font_color", Color("#ffe5a6") if selected else Color("#f7f5ff"))
        name_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
        card_box.add_child(name_label)
        card_box.add_child(_card_art_holder(str(card["id"]), 154))

        var role_label := Label.new()
        role_label.text = "%s · %s" % [card["role"], stats["rank"]]
        role_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
        role_label.add_theme_font_size_override("font_size", 14)
        role_label.add_theme_color_override("font_color", Color("#ff9eac") if is_enemy else Color("#8fd4ff"))
        role_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
        card_box.add_child(role_label)

        var health := ProgressBar.new()
        health.min_value = 0
        health.max_value = max_hp
        health.value = clampi(hp, 0, max_hp)
        health.show_percentage = false
        health.custom_minimum_size.y = 8
        health.mouse_filter = Control.MOUSE_FILTER_IGNORE
        var bar_bg := StyleBoxFlat.new()
        bar_bg.bg_color = Color("#090d18")
        bar_bg.set_corner_radius_all(5)
        var bar_fill := StyleBoxFlat.new()
        bar_fill.bg_color = Color("#ff697d") if percent <= 25 or is_enemy else Color("#59d6a3")
        bar_fill.set_corner_radius_all(5)
        health.add_theme_stylebox_override("background", bar_bg)
        health.add_theme_stylebox_override("fill", bar_fill)
        card_box.add_child(health)

        var stats_label := Label.new()
        stats_label.text = "صحة %d/%d  |  هجوم %d  |  دفاع %d  |  طاقة %s" % [hp, max_hp, int(card["atk"]) + int(stats["atk_bonus"]), int(stats["def"]), str(card.get("cost", "—"))]
        stats_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
        stats_label.add_theme_font_size_override("font_size", 13)
        stats_label.add_theme_color_override("font_color", Color("#d6dcef"))
        stats_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
        card_box.add_child(stats_label)
        board.add_child(button)

func _refresh() -> void:
    if not is_node_ready():
        return
    _render_team(enemy_board, enemy_team, true)
    _render_team(player_board, player_team, false)
    if tower_mode:
        round_label.text = "برج السماء · الطابق %d / 50 · الجولة %d · نقاط التطوير %d" % [tower_floor, round_number, tower_points]
    elif bot_mode:
        round_label.text = "مواجهة %s · المستوى %d · المعركة %d من 3 · النتيجة %d - %d" % [active_bot.get("name", "خصم افتراضي"), int(active_bot.get("level", 1)), match_number, player_wins, enemy_wins]
    else:
        round_label.text = "المعركة %d من 3  ·  الدور %d  ·  النتيجة %d - %d" % [match_number, round_number, player_wins, enemy_wins]
    end_turn_button.disabled = battle_over or duel_active
    next_battle_button.text = "الطابق التالي" if tower_mode and tower_battle_won else ("إعادة المحاولة" if tower_mode else ("المعركة التالية" if battle_over and match_number < 3 else "مباراة جديدة"))
    tower_button.text = "الوضع العادي" if tower_mode else "برج السماء · الطابق %d" % tower_floor
    profile_button.text = "ملفي · المستوى %d" % profile_level
    energy_label.text = "طاقة الهجوم: %d / %d" % [energy, MAX_ENERGY]
    enemy_count_label.text = "%d بطاقات باقية" % _alive(enemy_team).size()
    player_count_label.text = "%d بطاقات باقية" % _alive(player_team).size()

func _select_player(index: int) -> void:
    if battle_over or duel_active or index < 0 or index >= player_team.size():
        return
    if int(player_team[index]["hp"]) <= 0:
        return
    selected_player = index
    status_label.text = "اختر بطاقة من فريق الخصم لاستهدافها."
    _refresh()

func _select_target(index: int) -> void:
    if battle_over or duel_active or selected_player < 0 or index < 0 or index >= enemy_team.size():
        return
    var attacker: Dictionary = player_team[selected_player]
    var target: Dictionary = enemy_team[index]
    if int(target["hp"]) <= 0:
        return
    _open_duel(selected_player, index, "player")

func _stats(card: Dictionary) -> Dictionary:
    var base: Dictionary = TOWER_STATS.get(str(card["id"]), DUEL_STATS.get(str(card["id"]), {"def":8,"block":10,"dodge":10,"rank":"عادي","special":"مهارة خاصة"}))
    var bonus := int(card.get("_tower_bonus", 0))
    return {
        "def": int(base["def"]) + int(floor(bonus * 0.35)) + int(free_stats["def"]),
        "block": mini(95, int(base["block"]) + int(free_stats["block"])),
        "dodge": mini(90, int(base["dodge"]) + int(free_stats["dodge"])),
        "rank": str(base["rank"]),
        "special": str(base["special"]),
        "atk_bonus": int(floor(bonus * 0.08)) + int(free_stats["atk"])
    }

func _open_duel(player_index: int, enemy_index: int, starter: String) -> void:
    duel_timer.stop()
    duel_player_index = player_index
    duel_enemy_index = enemy_index
    duel_starter = starter
    duel_step = 1 if starter == "enemy" else 0
    duel_paused = false
    duel_used = {"player":false,"enemy":false}
    player_team[player_index]["duel_used"] = false
    enemy_team[enemy_index]["duel_used"] = false
    duel_active = true
    duel_panel.visible = true
    duel_pause_button.text = "إيقاف"
    duel_finish_button.disabled = false
    _refresh_duel()
    duel_status.text = "اختيار المقاتلين تم — كل ضربة ستأتي بالتناوب."
    duel_attack_button.disabled = false

func _refresh_duel() -> void:
    var p: Dictionary = player_team[duel_player_index]
    var e: Dictionary = enemy_team[duel_enemy_index]
    var ps := _stats(p)
    var es := _stats(e)
    duel_player_art.set("card_id", str(p["id"]))
    duel_enemy_art.set("card_id", str(e["id"]))
    duel_player_info.text = "%s · %s" % [p["name"], ps["rank"]]
    duel_enemy_info.text = "%s · %s" % [e["name"], es["rank"]]
    duel_player_hpbar.max_value = maxi(1, int(p["max"]))
    duel_player_hpbar.value = clampi(int(p["hp"]), 0, int(p["max"]))
    duel_enemy_hpbar.max_value = maxi(1, int(e["max"]))
    duel_enemy_hpbar.value = clampi(int(e["hp"]), 0, int(e["max"]))
    duel_player_stats.text = "صحة %d/%d\nهجوم %d · دفاع %d\nصد %d%% · مراوغة %d%%" % [p["hp"], p["max"], int(p["atk"])+int(ps["atk_bonus"]), ps["def"], ps["block"], ps["dodge"]]
    duel_enemy_stats.text = "صحة %d/%d\nهجوم %d · دفاع %d\nصد %d%% · مراوغة %d%%" % [e["hp"], e["max"], int(e["atk"])+int(es["atk_bonus"]), es["def"], es["block"], es["dodge"]]
    var turn_name := "دورك" if duel_step % 2 == 0 else "دور الخصم"
    duel_text.text = "%s · الطاقة المتاحة %d / %d" % [turn_name, energy, MAX_ENERGY]

func _element_profile(card_id: String) -> Dictionary:
    match card_id:
        "c02", "c26", "t01", "t10", "t13":
            return {"name":"نار","color":Color("#ff7043"),"style":1}
        "c25", "t05", "t08":
            return {"name":"جليد","color":Color("#82e6ff"),"style":2}
        "c06", "c12", "t04", "t07":
            return {"name":"برق","color":Color("#ffe36e"),"style":3}
        "c04", "c14", "c22", "c29", "t03", "t06", "t09", "t12":
            return {"name":"ظل","color":Color("#b58cff"),"style":4}
        "c01", "c03", "c09", "c16", "c19", "c24", "c27", "c28", "t02", "t11", "t14", "t15":
            return {"name":"نور","color":Color("#ffe8a1"),"style":5}
        _:
            return {"name":"أثير","color":Color("#77dcff"),"style":0}

func _spawn_combat_burst(target_art: Control, effect_color: Color, strength: float = 1.0, effect_style: int = 0) -> void:
    if not is_instance_valid(target_art):
        return
    var burst: Control = Control.new()
    burst.set_script(COMBAT_BURST_SCRIPT)
    target_art.add_child(burst)
    burst.call("setup", effect_color, strength, effect_style)

func _animate_duel_dodge(target_side: String) -> void:
    var art: Control = duel_player_art if target_side == "player" else duel_enemy_art
    if not is_instance_valid(art):
        return
    art.pivot_offset = art.size * 0.5
    var dodge_tween := art.create_tween()
    dodge_tween.tween_property(art, "rotation", deg_to_rad(-7.0), 0.06)
    dodge_tween.tween_property(art, "rotation", deg_to_rad(7.0), 0.06)
    dodge_tween.tween_property(art, "rotation", 0.0, 0.08)
    var flash_tween := art.create_tween()
    flash_tween.tween_property(art, "modulate", Color("#86dfff"), 0.05)
    flash_tween.tween_property(art, "modulate", Color.WHITE, 0.22)
    _spawn_combat_burst(art, Color("#73dfff"), 0.75)

func _animate_duel_strike(attacker_side: String, target_side: String, hit_type: String, damage_amount: int) -> void:
    var attacker_art: Control = duel_player_art if attacker_side == "player" else duel_enemy_art
    var target_art: Control = duel_player_art if target_side == "player" else duel_enemy_art
    if is_instance_valid(attacker_art):
        attacker_art.pivot_offset = attacker_art.size * 0.5
        var lunge_tween := attacker_art.create_tween()
        lunge_tween.tween_property(attacker_art, "scale", Vector2(1.14, 1.14), 0.07).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
        lunge_tween.tween_property(attacker_art, "scale", Vector2.ONE, 0.16).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
    if is_instance_valid(target_art):
        target_art.pivot_offset = target_art.size * 0.5
        var profile := _element_profile(str((player_team[duel_player_index] if attacker_side == "player" else enemy_team[duel_enemy_index])["id"]))
        var impact_color: Color = Color("#ffe29a") if hit_type == "ضربة حرجة" else Color("#86dfff") if hit_type == "صد" or damage_amount <= 0 else profile["color"]
        var impact_style := 5 if hit_type == "ضربة حرجة" else int(profile["style"])
        var impact_tween := target_art.create_tween()
        impact_tween.tween_property(target_art, "scale", Vector2(0.88, 1.12), 0.06).set_trans(Tween.TRANS_BACK)
        impact_tween.tween_property(target_art, "scale", Vector2.ONE, 0.18).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
        var flash_tween := target_art.create_tween()
        flash_tween.tween_property(target_art, "modulate", impact_color, 0.05)
        flash_tween.tween_property(target_art, "modulate", Color.WHITE, 0.24)
        _spawn_combat_burst(target_art, impact_color, 1.0 if hit_type == "ضربة حرجة" else 0.82, impact_style)

func _duel_attack() -> void:
    if not duel_active or duel_paused:
        return
    var p: Dictionary = player_team[duel_player_index]
    var e: Dictionary = enemy_team[duel_enemy_index]
    if int(p["hp"]) <= 0 or int(e["hp"]) <= 0:
        _close_duel()
        return
    var player_turn := duel_step % 2 == 0
    var attacker: Dictionary = p if player_turn else e
    var target: Dictionary = e if player_turn else p
    var attack_stats := _stats(attacker)
    var target_stats := _stats(target)
    var damage := int(attacker["atk"]) + int(attack_stats["atk_bonus"])
    var effect_text := ""
    var attacker_side := "player" if player_turn else "enemy"
    var target_side := "enemy" if player_turn else "player"

    if player_turn:
        profile_plays += 1
        _save_progress()
        var attack_cost := int(attacker.get("cost", MAX_ENERGY + 1))
        if energy >= attack_cost:
            energy -= attack_cost
        else:
            damage = max(1, damage - 2)
        if str(attacker["id"]) == "c12":
            damage += 5
        if str(attacker["id"]) == "c26":
            damage += 8
        if str(attacker["id"]) == "c19" and int(p["hp"]) < int(p["max"]) * 0.55:
            damage += 4
        if str(attacker["id"]) == "c23" and int(target["hp"]) <= _lowest_hp(_alive(enemy_team)):
            damage += 3
        if str(attacker["id"]) == "c30":
            damage += max(0, 5 - _alive(player_team).size()) * 2
    else:
        damage = max(0, damage - int(attacker.get("atk_debuff", 0)))

    var effective_dodge: int = maxi(5, int(target_stats["dodge"]) - maxi(0, int(attacker["atk"]) - 5) * 2)
    if rng.randf() * 100.0 < effective_dodge:
        effect_text = "%s استخدم المراوغة وتفادى الضربة! (%d%%)" % [target["name"], effective_dodge]
        _animate_duel_dodge(target_side)
        duel_step += 1
        duel_status.text = effect_text
        _refresh_duel()
        _refresh()
        duel_attack_button.disabled = true
        duel_timer.start()
        return

    var armor_pen: int = maxi(0, (int(attacker["atk"]) - 7) * 3)
    var effective_def: int = maxi(0, int(target_stats["def"]) - armor_pen)
    var reduced: int = maxi(1, int(round(float(damage) * (100.0 / (100.0 + float(effective_def))))))
    var hit_type := "ضربة عادية"
    if rng.randf() * 100.0 < float(target_stats["block"]):
        reduced = max(1, int(round(float(reduced) * 0.35)))
        hit_type = "صد"
    if str(attacker["id"]) in ["c02","c12","c26"] and rng.randf() < 0.22:
        reduced *= 2
        hit_type = "ضربة حرجة"
    if str(target["id"]) == "c04" and not bool(target.get("duel_used", false)):
        target["duel_used"] = true
        reduced = max(1, int(floor(reduced * 0.5)))
    if str(target["id"]) == "c22" and not bool(target.get("duel_used", false)):
        target["duel_used"] = true
        reduced = max(1, int(floor(reduced * 0.7)))

    if str(attacker["id"]) == "c20" and rng.randf() < 0.2:
        energy = min(MAX_ENERGY, energy + 1)
        effect_text += " استعاد طاقة."
    if str(attacker["id"]) == "c03" or str(attacker["id"]) == "c16":
        attacker["hp"] = min(int(attacker["max"]), int(attacker["hp"]) + (3 if str(attacker["id"]) == "c16" else 2))
    if str(attacker["id"]) == "c24":
        attacker["hp"] = min(int(attacker["max"]), int(attacker["hp"]) + 4)
    if str(attacker["id"]) == "c28":
        attacker["shield"] = max(int(attacker.get("shield", 0)), 5)
    if str(attacker["id"]) == "c18" or str(attacker["id"]) == "c08":
        target["atk_debuff"] = 2
    if str(attacker["id"]) == "c25":
        target["atk_debuff"] = 3
    if str(attacker["id"]) == "c13":
        energy = min(MAX_ENERGY, energy + 1)
    if str(attacker["id"]) == "c10" and reduced < int(attacker["atk"]):
        energy = min(MAX_ENERGY, energy + 1)
    if str(attacker["id"]) == "c29" and rng.randf() < 0.18:
        duel_step += 1
        effect_text += " اختلال زمني: فرصة لدور إضافي."
    if int(target.get("shield", 0)) > 0:
        reduced = max(0, reduced - int(target["shield"]))
        target["shield"] = 0
    target["hp"] = max(0, int(target["hp"]) - reduced)
    _animate_duel_strike(attacker_side, target_side, hit_type, reduced)
    effect_text = "%s: %s تلقى %d ضرر." % [hit_type, target["name"], reduced] + effect_text

    duel_step += 1
    duel_status.text = effect_text
    _refresh_duel()
    _refresh()
    if int(target["hp"]) <= 0:
        if player_turn:
            profile_kills += 1
            _save_progress()
        duel_status.text += "\n%s حسم المواجهة ضد %s!" % [attacker["name"], target["name"]]
        duel_attack_button.disabled = true
        duel_timer.start(0.9)
        return
    duel_attack_button.disabled = true
    duel_timer.start()

func _lowest_hp(team: Array[Dictionary]) -> int:
    var lowest := 999999
    for card in team:
        lowest = min(lowest, int(card["hp"]))
    return lowest

func _toggle_duel_pause() -> void:
    if not duel_active:
        return
    duel_paused = not duel_paused
    if duel_paused:
        duel_timer.stop()
        duel_pause_button.text = "إيقاف"
        duel_attack_button.disabled = true
        duel_status.text = "المعركة متوقفة مؤقتًا."
    else:
        duel_pause_button.text = "إيقاف"
        duel_attack_button.disabled = false
        duel_status.text = "استؤنفت المعركة — الهجمات بالتناوب."
        duel_timer.start()

func _auto_resolve_duel() -> void:
    if not duel_active:
        return
    duel_timer.stop()
    var p: Dictionary = player_team[duel_player_index]
    var e: Dictionary = enemy_team[duel_enemy_index]
    var sim_p: Dictionary = p.duplicate(true)
    var sim_e: Dictionary = e.duplicate(true)
    sim_p["duel_used"] = false
    sim_e["duel_used"] = false
    var sim_energy := energy
    var sim_step := duel_step
    var turns := 0
    var player_damage := 0
    var enemy_damage := 0

    while int(sim_p["hp"]) > 0 and int(sim_e["hp"]) > 0 and turns < 120:
        var player_turn := sim_step % 2 == 0
        var attacker: Dictionary = sim_p if player_turn else sim_e
        var target: Dictionary = sim_e if player_turn else sim_p
        var attack_stats := _stats(attacker)
        var target_stats := _stats(target)
        var damage := int(attacker["atk"]) + int(attack_stats["atk_bonus"])
        if player_turn:
            var attack_cost := int(attacker.get("cost", MAX_ENERGY + 1))
            if sim_energy >= attack_cost:
                sim_energy -= attack_cost
            else:
                damage = maxi(1, damage - 2)
            if str(attacker["id"]) == "c12":
                damage += 5
            if str(attacker["id"]) == "c26":
                damage += 8
            if str(attacker["id"]) == "c19" and int(sim_p["hp"]) < int(sim_p["max"]) * 0.55:
                damage += 4
            if str(attacker["id"]) == "c23" and int(sim_e["hp"]) <= int(sim_p["hp"]):
                damage += 3
            if str(attacker["id"]) == "c30":
                damage += 8
        else:
            damage = maxi(0, damage - int(attacker.get("atk_debuff", 0)))

        var dodge := maxi(5, int(target_stats["dodge"]) - maxi(0, int(attacker["atk"]) - 5) * 2)
        var hit := 0
        if rng.randf() * 100.0 >= dodge:
            var armor_pen := maxi(0, (int(attacker["atk"]) - 7) * 3)
            var effective_def := maxi(0, int(target_stats["def"]) - armor_pen)
            hit = maxi(1, int(round(float(damage) * (100.0 / (100.0 + float(effective_def))))))
            if rng.randf() * 100.0 < float(target_stats["block"]):
                hit = maxi(1, int(round(float(hit) * 0.35)))
            if str(attacker["id"]) in ["c02", "c12", "c26"] and rng.randf() < 0.22:
                hit *= 2
            if str(target["id"]) == "c04" and not bool(target.get("duel_used", false)):
                target["duel_used"] = true
                hit = maxi(1, int(floor(hit * 0.5)))
            if str(target["id"]) == "c22" and not bool(target.get("duel_used", false)):
                target["duel_used"] = true
                hit = maxi(1, int(floor(hit * 0.7)))
            if str(attacker["id"]) == "c20" and rng.randf() < 0.2:
                sim_energy = mini(MAX_ENERGY, sim_energy + 1)
            if str(attacker["id"]) == "c13":
                sim_energy = mini(MAX_ENERGY, sim_energy + 1)
            if str(attacker["id"]) == "c03" or str(attacker["id"]) == "c16":
                attacker["hp"] = mini(int(attacker["max"]), int(attacker["hp"]) + (3 if str(attacker["id"]) == "c16" else 2))
            if str(attacker["id"]) == "c24":
                attacker["hp"] = mini(int(attacker["max"]), int(attacker["hp"]) + 4)
            if str(attacker["id"]) == "c28":
                attacker["shield"] = maxi(int(attacker.get("shield", 0)), 5)
            if str(attacker["id"]) == "c18" or str(attacker["id"]) == "c25" or str(attacker["id"]) == "c08":
                target["atk_debuff"] = 3 if str(attacker["id"]) == "c25" else 2
            if str(attacker["id"]) == "c29" and rng.randf() < 0.18:
                sim_step += 1
            if int(target.get("shield", 0)) > 0:
                hit = maxi(0, hit - int(target["shield"]))
                target["shield"] = 0
            target["hp"] = maxi(0, int(target["hp"]) - hit)
            if player_turn:
                player_damage += hit
            else:
                enemy_damage += hit
        sim_step += 1
        turns += 1

    var winner := "draw"
    if int(sim_p["hp"]) > 0 and int(sim_e["hp"]) <= 0:
        winner = "player"
    elif int(sim_e["hp"]) > 0 and int(sim_p["hp"]) <= 0:
        winner = "enemy"

    p["hp"] = maxi(0, int(sim_p["hp"]))
    e["hp"] = maxi(0, int(sim_e["hp"]))
    p["shield"] = int(sim_p.get("shield", 0))
    e["shield"] = int(sim_e.get("shield", 0))
    p["atk_debuff"] = 0
    e["atk_debuff"] = 0
    energy = sim_energy
    _close_duel()
    if winner == "player":
        profile_kills += 1
        _save_progress()
        status_label.text = " حسمت المحاكاة المواجهة لصالحك. ضررك %d · ضرر الخصم %d · %d ضربة." % [player_damage, enemy_damage, turns]
    elif winner == "enemy":
        status_label.text = " حسمت المحاكاة المواجهة لصالح الخصم. ضررك %d · ضرر الخصم %d · %d ضربة." % [player_damage, enemy_damage, turns]
    else:
        status_label.text = " انتهت المحاكاة بتعادل. ضررك %d · ضرر الخصم %d · %d ضربة." % [player_damage, enemy_damage, turns]
    _refresh()

func _close_duel() -> void:
    if not duel_active:
        return
    duel_timer.stop()
    var enemy_started := duel_starter == "enemy"
    duel_active = false
    duel_paused = false
    duel_panel.visible = false
    selected_player = -1
    if enemy_started and not battle_over:
        for card in player_team:
            card["atk_debuff"] = 0
            card["used"] = false
        round_number += 1
        energy = min(MAX_ENERGY, energy + 2)
        status_label.text = "انتهى دور الخصم. حان دورك الآن، واستعدت نقطتين من الطاقة."
    else:
        status_label.text = "انتهت المواجهة. اختر تحركك التالي أو أنهِ دورك."
    _check_battle_result()
    _refresh()

func _end_player_turn() -> void:
    if battle_over or duel_active:
        return
    var foes := _alive(enemy_team)

    var allies := _alive(player_team)
    if foes.is_empty() or allies.is_empty():
        _check_battle_result()
        return
    var enemy_index := -1
    var player_index := -1
    if bot_mode:
        var choice := _choose_virtual_bot_action()
        enemy_index = choice[0]
        player_index = choice[1]
    else:
        enemy_index = _random_alive_index(enemy_team)
        player_index = _random_alive_index(player_team)
    if enemy_index < 0 or player_index < 0:
        return
    status_label.text = "%s اختار %s — تبدأ المواجهة!" % [enemy_team[enemy_index]["name"], player_team[player_index]["name"]]
    _open_duel(player_index, enemy_index, "enemy")

func _random_alive_index(team: Array[Dictionary]) -> int:
    var options: Array[int] = []
    for i in range(team.size()):
        if int(team[i]["hp"]) > 0:
            options.append(i)
    if options.is_empty():
        return -1
    return options[rng.randi_range(0, options.size() - 1)]

func _check_battle_result() -> void:
    if battle_over:
        return
    if _alive(enemy_team).is_empty():
        battle_over = true
        if tower_mode:
            tower_battle_won = true
            status_label.text = " انتصرت في الطابق %d! اضغط الطابق التالي للمتابعة." % tower_floor
        else:
            player_wins += 1
            status_label.text = " فزت بالمعركة! النتيجة %d - %d." % [player_wins, enemy_wins]
    elif _alive(player_team).is_empty():
        battle_over = true
        if tower_mode:
            tower_battle_won = false
            status_label.text = "انتهت محاولة الطابق %d. يمكنك إعادة المحاولة." % tower_floor
        else:
            enemy_wins += 1
            status_label.text = "انتهت المعركة لصالح الخصم. النتيجة %d - %d." % [player_wins, enemy_wins]
    if battle_over and not tower_mode:
        if not match_recorded and (player_wins >= 2 or enemy_wins >= 2 or match_number >= 3):
            match_recorded = true
            profile_matches += 1
            if player_wins >= 2:
                profile_wins += 1
                _add_xp(50)
            else:
                profile_losses += 1
                _add_xp(20)
            _save_progress()
        if player_wins >= 2 or enemy_wins >= 2 or match_number >= 3:
            status_label.text += "\nانتهت المباراة بعد %d معارك." % match_number
            next_battle_button.text = "مباراة جديدة"
        else:
            status_label.text += "\nاستعد للمعركة التالية ضمن المباراة نفسها."
            next_battle_button.text = "المعركة التالية"
    _refresh()