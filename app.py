from flask import Flask, render_template, request, jsonify
from dataclasses import dataclass, field
from typing import Dict, List, Optional
import random
import time

app = Flask(__name__)

# Fan-style retro computer strategy game. 
# Uses original dialogue/content inspired by 1980s terminal thrillers.
# Avoids copying the movie script or exact copyrighted game list.

GAME_CATALOG = [
    {"id": "gtw", "title": "GLOBAL THERMONUCLEAR WAR", "type": "strategy", "danger": "EXTREME", "playable": True},
    {"id": "chess", "title": "CHESS", "type": "board", "danger": "LOW", "playable": True},
    {"id": "checkers", "title": "CHECKERS", "type": "board", "danger": "LOW", "playable": False},
    {"id": "tictactoe", "title": "TIC-TAC-TOE", "type": "logic", "danger": "LOW", "playable": True},
    {"id": "blackjack", "title": "BLACKJACK", "type": "card", "danger": "LOW", "playable": True},
    {"id": "poker", "title": "POKER", "type": "card", "danger": "LOW", "playable": False},
    {"id": "theater", "title": "THEATERWIDE BIO-TOXIC AND CHEMICAL WARFARE", "type": "simulation", "danger": "HIGH", "playable": True},
    {"id": "desert", "title": "DESERT COMBAT", "type": "simulation", "danger": "MEDIUM", "playable": True},
    {"id": "air", "title": "AIR-TO-GROUND ACTIONS", "type": "simulation", "danger": "MEDIUM", "playable": True},
    {"id": "guerrilla", "title": "GUERRILLA ENGAGEMENT", "type": "simulation", "danger": "MEDIUM", "playable": True},
    {"id": "arctic", "title": "ARCTIC THEATER", "type": "simulation", "danger": "MEDIUM", "playable": True},
    {"id": "naval", "title": "FLEET COMMAND", "type": "simulation", "danger": "MEDIUM", "playable": True},
    {"id": "missile", "title": "MISSILE COMMAND", "type": "arcade", "danger": "HIGH", "playable": True},
    {"id": "maze", "title": "FALKEN'S MAZE", "type": "puzzle", "danger": "LOW", "playable": True},
    {"id": "space", "title": "SPACE DEFENSE", "type": "arcade", "danger": "LOW", "playable": True},
    {"id": "learning", "title": "LEARNING MODE: STRANGE GAME", "type": "analysis", "danger": "UNKNOWN", "playable": True},
]

HELP_TEXT = [
    "AVAILABLE COMMANDS:",
    "  HELP          SHOW THIS HELP SCREEN",
    "  LOGIN         START ACCESS SEQUENCE",
    "  GAMES         DISPLAY GAME CATALOG",
    "  LIST          DISPLAY GAME CATALOG",
    "  PLAY <NAME>   START A GAME OR SIMULATION",
    "  STATUS        DISPLAY SYSTEM STATUS",
    "  CLEAR         CLEAR TERMINAL",
    "  ABOUT         ABOUT THIS BUILD",
]

def find_game(query: str):
    q = query.lower().strip()
    for g in GAME_CATALOG:
        if q == g["id"].lower() or q == g["title"].lower():
            return g
    for g in GAME_CATALOG:
        if q in g["title"].lower() or q in g["id"].lower():
            return g
    return None

@app.route("/")
def index():
    return render_template("index.html", games=GAME_CATALOG)

@app.route("/api/command", methods=["POST"])
def command():
    payload = request.get_json(force=True) or {}
    raw = (payload.get("command") or "").strip()
    cmd = raw.lower()

    if not raw:
        return jsonify({"lines": [""]})

    if cmd in ["help", "?"]:
        return jsonify({"lines": HELP_TEXT})

    if cmd in ["login", "logon", "connect"]:
        return jsonify({"lines": [
            "CONNECTING TO WOOPR...",
            "LINE SECURE.",
            "IDENTITY: GUEST",
            "ACCESS LEVEL: TRAINING",
            "",
            "HELLO.",
            "I AM JOSHUA.",
            "SHALL WE PLAY A GAME?"
        ]})

    if cmd in ["games", "list", "game list", "catalogue", "catalog"]:
        lines = ["GAMES AVAILABLE", "---------------"]
        for idx, g in enumerate(GAME_CATALOG, start=1):
            status = "READY" if g["playable"] else "ARCHIVED"
            lines.append(f"{idx:02d}. {g['title']} [{status}]")
        lines += ["", "TYPE PLAY <GAME NAME> OR CLICK A GAME TILE."]
        return jsonify({"lines": lines, "openPanel": "games"})

    if cmd.startswith("play "):
        name = raw[5:].strip()
        game = find_game(name)
        if not game:
            return jsonify({"lines": [f"GAME NOT FOUND: {name}", "TYPE GAMES TO VIEW AVAILABLE PROGRAMS."]})
        if not game["playable"]:
            return jsonify({"lines": [
                f"LOADING {game['title']}...",
                "PROGRAM ARCHIVED.",
                "SIMULATION DATA INCOMPLETE.",
                "SELECT ANOTHER GAME."
            ]})
        return jsonify({"lines": [
            f"LOADING {game['title']}...",
            "RESOURCE LOCK ACQUIRED.",
            "SIMULATION READY."
        ], "launchGame": game["id"]})

    if cmd == "status":
        return jsonify({"lines": [
            "WOOPR STATUS",
            "-----------",
            "CPU CLUSTERS: ONLINE",
            "LEARNING CORE: ACTIVE",
            "DEFENSE SIMULATOR: TRAINING MODE",
            "NETWORK: LOCALHOST",
            "ETHICS FILTER: ENABLED",
            "CURRENT USER: GUEST",
            "RECOMMENDED ACTION: PLAY TIC-TAC-TOE"
        ]})

    if cmd == "about":
        return jsonify({"lines": [
            "WOOPR/JOSHUA RETRO STRATEGY TERMINAL",
            "A fan-style interactive coding project built with Python, Flask, HTML, CSS, and JavaScript.",
            "This version uses original text and mechanics inspired by retro command systems.",
            "No real systems are accessed. All simulations are fictional and local."
        ]})

    if cmd == "clear":
        return jsonify({"lines": [], "clear": True})

    if "joshua" in cmd:
        return jsonify({"lines": ["YES?", "WOULD YOU LIKE TO PLAY A GAME?"]})

    return jsonify({"lines": [
        f"UNKNOWN COMMAND: {raw}",
        "TYPE HELP FOR OPTIONS."
    ]})

@app.route("/api/tictactoe", methods=["POST"])
def tictactoe():
    payload = request.get_json(force=True) or {}
    board = payload.get("board") or [""] * 9
    player = payload.get("player", "X")
    winner = check_winner(board)
    if winner:
        return jsonify({"board": board, "winner": winner, "message": result_message(winner)})
    move = best_ttt_move(board)
    if move is not None:
        board[move] = "O"
    winner = check_winner(board)
    return jsonify({"board": board, "winner": winner, "message": result_message(winner) if winner else "JOSHUA HAS MOVED."})

def check_winner(b):
    wins = [(0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)]
    for a,c,d in wins:
        if b[a] and b[a] == b[c] == b[d]:
            return b[a]
    if all(b):
        return "DRAW"
    return ""

def result_message(winner):
    if winner == "X":
        return "YOU WIN. AN UNEXPECTED OUTCOME."
    if winner == "O":
        return "JOSHUA WINS. SHALL WE PLAY AGAIN?"
    if winner == "DRAW":
        return "A STRANGE GAME. THE ONLY WINNING MOVE IS NOT TO PLAY."
    return ""

def best_ttt_move(board):
    # Win/block/center/corners/sides
    for mark in ["O", "X"]:
        for i in range(9):
            if not board[i]:
                test = board[:]
                test[i] = mark
                if check_winner(test) == mark:
                    return i
    if not board[4]:
        return 4
    for i in [0,2,6,8,1,3,5,7]:
        if not board[i]:
            return i
    return None

@app.route("/api/blackjack/new", methods=["POST"])
def blackjack_new():
    deck = build_deck()
    random.shuffle(deck)
    player = [deck.pop(), deck.pop()]
    dealer = [deck.pop(), deck.pop()]
    state = {"deck": deck, "player": player, "dealer": dealer, "over": False}
    return jsonify(blackjack_public(state))

@app.route("/api/blackjack/action", methods=["POST"])
def blackjack_action():
    payload = request.get_json(force=True) or {}
    state = payload.get("state")
    action = payload.get("action")
    if not state or state.get("over"):
        return jsonify({"error": "No active blackjack game."})
    if action == "hit":
        state["player"].append(state["deck"].pop())
        if hand_value(state["player"]) > 21:
            state["over"] = True
            state["message"] = "BUST. JOSHUA WINS."
    elif action == "stand":
        while hand_value(state["dealer"]) < 17:
            state["dealer"].append(state["deck"].pop())
        state["over"] = True
        pv, dv = hand_value(state["player"]), hand_value(state["dealer"])
        if dv > 21 or pv > dv:
            state["message"] = "YOU WIN."
        elif pv < dv:
            state["message"] = "JOSHUA WINS."
        else:
            state["message"] = "PUSH."
    return jsonify(blackjack_public(state))

def build_deck():
    ranks = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"]
    suits = ["♠","♥","♦","♣"]
    return [r+s for r in ranks for s in suits]

def hand_value(cards):
    total, aces = 0, 0
    for card in cards:
        rank = card[:-1]
        if rank == "A":
            aces += 1
            total += 11
        elif rank in ["J","Q","K"]:
            total += 10
        else:
            total += int(rank)
    while total > 21 and aces:
        total -= 10
        aces -= 1
    return total

def blackjack_public(state):
    dealer_visible = state["dealer"] if state.get("over") else [state["dealer"][0], "??"]
    return {
        "state": state,
        "player": state["player"],
        "dealer": dealer_visible,
        "playerValue": hand_value(state["player"]),
        "dealerValue": hand_value(state["dealer"]) if state.get("over") else "?",
        "over": state.get("over", False),
        "message": state.get("message", "YOUR MOVE.")
    }

@app.route("/api/simulation", methods=["POST"])
def simulation():
    payload = request.get_json(force=True) or {}
    game_id = payload.get("gameId", "gtw")
    doctrine = payload.get("doctrine", "BALANCED RESPONSE")
    regions = ["NORTH ATLANTIC", "EUROPEAN THEATER", "PACIFIC RIM", "ARCTIC CORRIDOR", "MIDDLE EAST", "LOW ORBIT"]
    stability = random.randint(16, 91)
    escalation = random.randint(4, 96)
    survivability = max(0, min(100, 100 - escalation + random.randint(-12, 12)))
    outcome = "STALEMATE"
    lesson = "ESCALATION PRODUCES NO STABLE VICTORY CONDITION."
    if escalation < 25:
        outcome = "DE-ESCALATION WINDOW"
        lesson = "COMMUNICATION CHANNELS REDUCE RISK."
    elif escalation > 75:
        outcome = "MUTUAL FAILURE"
        lesson = "WIN CONDITION NOT FOUND."
    return jsonify({
        "gameId": game_id,
        "doctrine": doctrine,
        "regions": random.sample(regions, 4),
        "stability": stability,
        "escalation": escalation,
        "survivability": survivability,
        "outcome": outcome,
        "lesson": lesson,
        "timestamp": int(time.time())
    })

if __name__ == "__main__":
    app.run(debug=True, port=5000)
