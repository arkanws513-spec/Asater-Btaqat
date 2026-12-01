extends SceneTree

func _initialize() -> void:
    call_deferred("_run_tests")

func _run_tests() -> void:
    var packed := load("res://main.tscn") as PackedScene
    assert(packed != null, "main.tscn failed to load")
    var game = packed.instantiate()
    game.set_meta("test_mode", true)
    root.add_child(game)
    await process_frame
    for key in ["atk", "def", "block", "dodge"]:
        game.free_stats[key] = 0
    game.tower_owned.clear()
    game.saved_deck_ids.clear()
    game.unlocked_cards.clear()
    game.profile_xp = 0
    game.profile_level = 1
    game.profile_wins = 0
    game.profile_losses = 0
    game.profile_matches = 0
    game.profile_plays = 0
    game.profile_kills = 0

    assert(game.home_panel.visible, 'main menu should open on launch')
    assert(game.duel_arena != null and game.duel_arena.get_script().resource_path == "res://combat_arena.gd", "duel should include an animated arcane battle arena")
    assert(game.get_child(0).get_script().resource_path == "res://fantasy_backdrop.gd", "the game should mount the animated fantasy backdrop behind the interface")
    game._close_home_menu()
    assert(game.player_team.size() == 5, "player team must contain 5 cards")
    assert(game.enemy_team.size() == 5, "enemy team must contain 5 cards")
    assert(game.energy == 3, "initial energy must be 3")
    var visual_card: Button = game.player_board.get_child(0)
    assert(visual_card.get_child_count() == 1, "battle cards should use a composed visual panel")
    var visual_content: VBoxContainer = visual_card.get_child(0)
    assert(visual_content.get_child_count() == 5 and visual_content.get_child(3) is ProgressBar, "battle card should show identity, artwork, role, health bar and combat stats")

    var ids: Array[String] = []
    for card in game.player_team + game.enemy_team:
        assert(card.has("id") and card.has("atk") and card.has("cost"), "card data incomplete")
        assert(not ids.has(str(card.id)), "duplicate card in 10-card draw")
        ids.append(str(card.id))
    assert(ids.size() == 10, "ten unique cards expected")

    game.player_team[0]["id"] = "c12"
    game.player_team[0]["atk"] = 50
    game.player_team[0]["hp"] = 999
    game.enemy_team[0]["id"] = "unknown-test-card"
    game.enemy_team[0]["hp"] = 1
    game.enemy_team[0]["max"] = 1
    game.energy = 3
    game._open_duel(0, 0, "player")
    assert(game.duel_panel.visible, "duel overlay should open")
    assert(game.duel_player_art.get("card_id") == "c12", "duel artwork should track the selected card identity")
    assert(game.duel_player_info.text.contains("نصل") or game.duel_player_info.text.length() > 3, "duel card identity should be visible")
    assert(game.duel_player_hpbar.value == game.player_team[0]["max"], "duel health bar should clamp to its maximum health")
    for _i in range(40):
        if not game.duel_active:
            break
        game.duel_timer.stop()
        game._duel_attack()
    game.duel_timer.stop()
    assert(game.enemy_team[0]["hp"] <= 0, "player duel attack should defeat a 1-HP target")
    assert(not game.duel_active, "duel should close after defeated target")
    assert(game.profile_plays > 0 and game.profile_kills > 0, "live player attacks and kills should update profile statistics")

    game.battle_over = false
    game.player_team[0]["hp"] = 999
    game.enemy_team[0]["hp"] = 1
    game.energy = 2
    game.round_number = 1
    game._open_duel(0, 0, "enemy")
    assert(game.duel_step == 1, "enemy must act first")
    game._close_duel()
    assert(game.round_number == 2, "enemy turn should advance round")
    assert(game.energy == 4, "end of enemy turn should restore 2 energy")

    game.player_team[0]["id"] = "c12"
    game.player_team[0]["atk"] = 100
    game.player_team[0]["hp"] = 999
    game.enemy_team[0]["id"] = "unknown-test-card"
    game.enemy_team[0]["hp"] = 1
    game.enemy_team[0]["max"] = 1
    game._open_duel(0, 0, "player")
    game._auto_resolve_duel()
    assert(not game.duel_active, "instant simulation should close the duel")
    assert(game.enemy_team[0]["hp"] <= 0, "instant simulation should resolve the winning attack")

    assert(game.TOWER_CARDS.size() == 15, "tower must contain the original 15 prestige cards")
    var tower_ids: Array[String] = []
    for card in game.TOWER_CARDS:
        assert(game.TOWER_STATS.has(card.id), "every tower card needs its original duel stats")
        assert(not tower_ids.has(str(card.id)), "tower card IDs must be unique")
        tower_ids.append(str(card.id))
    assert(tower_ids.size() == 15, "all 15 tower cards should be unique")

    game.tower_floor = 10
    game.tower_owned.clear()
    game.tower_owned.append("t01")
    game._start_tower()
    assert(game.tower_mode, "tower button should enter tower mode")
    assert(game.player_team.size() == 5 and game.enemy_team.size() == 5, "tower battle should deal 5v5")
    assert(game.enemy_team[0]["max"] > game._card_by_id(str(game.enemy_team[0]["id"]))["max"], "tower enemy HP should scale with floor")
    assert(game.enemy_team[0]["_tower_bonus"] == 10, "tower floor bonus should be applied")
    assert(game._stats(game._card_by_id("t02"))["def"] == 34, "prestige card defense must match original tower stats")
    game.pending_cleared_floor = 5
    game._open_tower_reward(5)
    assert(game.reward_panel.visible and game.reward_choices.size() == 14, "milestone floor should offer every unowned tower card")
    assert(game.reward_grid.get_parent() is ScrollContainer, "all hidden tower reward cards should remain reachable in a scrollable picker")
    var reward_ids: Array[String] = []
    for reward in game.reward_choices:
        assert(not game.tower_owned.has(str(reward.id)), "reward options must be unowned tower cards")
        assert(not reward_ids.has(str(reward.id)), "reward choices must be unique")
        reward_ids.append(str(reward.id))
    game.reward_panel.visible = false
    game.free_stats["atk"] = 2
    assert(game._stats(game._card_by_id("t02"))["atk_bonus"] == 2, "free stat upgrades should affect card attack")
    game.free_stats["atk"] = 0
    game.tower_mode = true
    game.tower_floor = 50
    game.tower_battle_won = true
    game.battle_over = true
    game.tower_points = 0
    game._continue_match()
    assert(game.tower_completed and game.tower_points == 0, "final tower floor should complete without an extra floor reward")
    game._start_tower()
    assert(not game.tower_mode, "tower button should return to normal match mode")

    assert(game.virtual_players.size() == 200, "exactly 200 virtual opponents should be generated")
    var styles: Dictionary = {}
    for bot in game.virtual_players:
        styles[str(bot.style)] = true
        assert(bot.deck_ids.size() == 5, "each virtual opponent needs a five-card deck")
        var unique_deck: Array[String] = []
        for card_id in bot.deck_ids:
            assert(not unique_deck.has(str(card_id)), "virtual opponent deck must not repeat cards")
            unique_deck.append(str(card_id))
    assert(styles.size() == 5, "virtual opponents must cover all five original styles")
    game.active_bot = game.virtual_players[0].duplicate(true)
    game.bot_mode = true
    game._start_bot_battle()
    assert(game.enemy_team.size() == 5, "virtual opponent should load five fighters")
    assert(str(game.enemy_team[0].id) == str(game.active_bot.deck_ids[0]), "virtual opponent deck order should be preserved")
    var bot_action: Array[int] = game._choose_virtual_bot_action()
    assert(bot_action.size() == 2 and bot_action[0] >= 0 and bot_action[1] >= 0, "AI should select a living attacker and target")

    game.saved_deck_ids.clear()
    for id in ["c01", "c02", "c03", "c04", "c05"]:
        game.saved_deck_ids.append(id)
    var selected_deck: Array[Dictionary] = game._get_player_deck(game.CARD_POOL)
    assert(selected_deck.size() == 5 and str(selected_deck[0].id) == "c01", "saved five-card deck should load in saved order")
    game.saved_deck_ids.clear()
    game.saved_deck_ids.append("t01")
    for id in ["c01", "c02", "c03", "c04"]:
        game.saved_deck_ids.append(id)
    var prestige_deck: Array[Dictionary] = game._get_player_deck(game.CARD_POOL)
    assert(str(prestige_deck[0].id) == "t01", "owned tower card should be accepted into saved deck")
    game._open_deck_builder()
    assert(game.deck_panel.visible, "deck builder should open")
    assert(game.deck_grid.get_child_count() == 45, "deck builder should display 30 base and 15 tower cards")
    assert(not game.deck_grid.get_child(30).disabled and game.deck_grid.get_child(31).disabled, "owned tower card should be selectable and unowned tower card locked")
    game.deck_panel.visible = false

    var discovered_test: Array[String] = ["c01", "c02"]
    game._discover_cards(discovered_test)
    assert(game.unlocked_cards.has("c01") and game.unlocked_cards.has("c02"), "discovery should unlock and track base cards")
    game._open_profile()
    assert(game.profile_panel.visible, "player profile should open")
    game._show_profile_tab("collection")
    await process_frame
    assert(game.profile_content.get_child_count() >= 32, "collection tab should show all 30 cards and tower collection")

    game.match_number = 2
    game.player_wins = 1
    game.enemy_wins = 0
    game.match_recorded = false
    game.battle_over = false
    game.tower_mode = false
    game.enemy_team.clear()
    game._check_battle_result()
    assert(game.profile_matches == 1 and game.profile_wins == 1, "completed match should update player record")
    assert(game.profile_xp == 50 and game.profile_level == 1, "match victory should award 50 XP")
    game._add_xp(50)
    assert(game.profile_level == 2 and game.profile_xp == 0, "XP threshold should increase player level")

    game.tower_mode = false
    game.bot_mode = false
    game.battle_over = true
    game.match_number = 1
    game.player_wins = 1
    game.enemy_wins = 0
    game._continue_match()
    assert(game.match_number == 2 and not game.battle_over, "winning the first battle should continue the same best-of-three match")
    assert(game.player_team.size() == 5 and game.enemy_team.size() == 5, "the next match battle should deal a fresh 5v5")
    game.battle_over = true
    game.player_wins = 2
    game.enemy_wins = 0
    game._continue_match()
    assert(game.match_number == 1 and game.player_wins == 0 and game.enemy_wins == 0, "two battle wins should finish the series and start a clean new match")
    game._open_duel(0, 0, "player")
    game._animate_duel_strike("player", "enemy", "ضربة حرجة", 12)
    assert(game.duel_enemy_art.get_child_count() > 0, "critical strike should spawn an arcane impact burst")
    await create_timer(0.32).timeout
    assert(is_equal_approx(game.duel_enemy_art.scale.x, 1.0), "hit animation should return target artwork to its resting scale")
    game._animate_duel_dodge("player")
    await create_timer(0.28).timeout
    assert(is_equal_approx(game.duel_player_art.rotation, 0.0), "dodge animation should return artwork to its resting angle")
    assert(int(game._element_profile("c02")["style"]) == 1, "fire cards should use flame impact visuals")
    assert(int(game._element_profile("c25")["style"]) == 2, "ice cards should use crystal impact visuals")
    assert(int(game._element_profile("c12")["style"]) == 3, "lightning cards should use electric impact visuals")
    assert(int(game._element_profile("c22")["style"]) == 4, "shadow cards should use void impact visuals")
    assert(int(game._element_profile("c19")["style"]) == 5, "light cards should use holy impact visuals")
    assert(str(game._element_profile("t07")["name"]) == "برق", "tower cards should retain elemental identity")
    var art_renderer = load("res://card_art.gd").new()
    assert(str(art_renderer._art_profile("c02")["element"]) == "نار", "card artwork should use the fire identity palette")
    assert(str(art_renderer._art_profile("c25")["element"]) == "جليد", "card artwork should use the ice identity palette")
    assert(str(art_renderer._art_profile("t07")["element"]) == "برق", "tower artwork should preserve elemental identity")
    art_renderer.free()
    game._close_duel()
    print("RULE_TESTS_OK: fantasy backdrop, arcane impact effects, combat, tower rewards, 200 AI, deck builder, collection, profile and XP")
    game.queue_free()
    quit(0)
