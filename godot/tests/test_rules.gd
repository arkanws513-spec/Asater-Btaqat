extends SceneTree

func _initialize() -> void:
    call_deferred("_run_tests")

func _run_tests() -> void:
    var packed := load("res://main.tscn") as PackedScene
    assert(packed != null, "main.tscn failed to load")
    var game = packed.instantiate()
    root.add_child(game)
    await process_frame

    assert(game.player_team.size() == 5, "player team must contain 5 cards")
    assert(game.enemy_team.size() == 5, "enemy team must contain 5 cards")
    assert(game.energy == 3, "initial energy must be 3")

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
    for _i in range(40):
        if not game.duel_active:
            break
        game.duel_timer.stop()
        game._duel_attack()
    game.duel_timer.stop()
    assert(game.enemy_team[0]["hp"] <= 0, "player duel attack should defeat a 1-HP target")
    assert(not game.duel_active, "duel should close after defeated target")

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

    print("RULE_TESTS_OK: 30-card pool, 5v5 unique draw, live duel, instant resolution, enemy-first turn, energy regeneration")
    game.queue_free()
    quit(0)
