# WOOPR // JOSHUA Retro Strategy Terminal

A full local Python/Flask game inspired by 1980s command-line computer thrillers.

This is a fan-style coding project using original text and mechanics. It does **not** connect to real systems.

## Features

- Retro CRT terminal UI
- Boot sequence
- JOSHUA-style command responses
- `LOGIN`, `HELP`, `STATUS`, `GAMES`, and `PLAY <game>` commands
- Clickable game tiles
- Game catalogue
- Working Tic-Tac-Toe against a simple AI
- Working Blackjack
- Working maze puzzle
- Working arcade click-target game
- Strategy simulation screens with generated outcomes
- Chess display / analysis board
- Responsive layout for desktop and mobile browser testing

## Project Structure

```text
woopr_joshua_game/
├── app.py
├── templates/
│   └── index.html
├── static/
│   ├── style.css
│   └── script.js
└── README.md
```

## Setup

1. Unzip the folder.
2. Open Terminal in the project folder.
3. Create and activate a virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

On Windows:

```bash
python -m venv .venv
.venv\Scripts\activate
```

4. Install Flask:

```bash
pip install flask
```

5. Run the app:

```bash
python app.py
```

6. Open your browser at:

```text
http://127.0.0.1:5000
```

## Commands

```text
LOGIN
HELP
STATUS
GAMES
PLAY TIC-TAC-TOE
PLAY BLACKJACK
PLAY GLOBAL THERMONUCLEAR WAR
PLAY FALKEN'S MAZE
CLEAR
ABOUT
```

## Notes

The game catalogue includes names and concepts that are familiar to the genre, but the dialogue, mechanics, and UI are original for this build.


## Running in PyCharm

This project is designed to open directly in PyCharm.

### 1. Open the project

1. Unzip `woopr_joshua_game.zip`.
2. Open PyCharm.
3. Choose **File > Open**.
4. Select the unzipped `woopr_joshua_game` folder.
5. Let PyCharm index the project.

### 2. Set up the Python interpreter

PyCharm will usually detect that the project needs a virtual environment.

Recommended setup:

1. Go to **PyCharm > Settings** on Windows/Linux, or **PyCharm > Preferences** on Mac.
2. Open **Project: woopr_joshua_game > Python Interpreter**.
3. Choose **Add Interpreter**.
4. Select **Virtualenv Environment**.
5. Use Python 3.10+ if available.
6. Apply/save the setting.

### 3. Install Flask inside PyCharm

Option A — PyCharm package manager:

1. Go to **Python Interpreter**.
2. Click **+**.
3. Search for `Flask`.
4. Click **Install Package**.

Option B — PyCharm terminal:

Open the Terminal tab inside PyCharm and run:

```bash
pip install flask
```

### 4. Run the app

1. Open `app.py`.
2. Right-click inside the file.
3. Choose **Run 'app'**.

Or click the green play button if PyCharm creates the run configuration automatically.

You should see output similar to:

```text
Running on http://127.0.0.1:5000
```

Open that link in your browser.

### 5. Optional: create a fixed PyCharm run configuration

1. Go to **Run > Edit Configurations**.
2. Click **+**.
3. Choose **Python**.
4. Name it `WOOPR Joshua Game`.
5. Set **Script path** to `app.py`.
6. Set **Working directory** to the project folder.
7. Apply and run it.

## PyCharm Troubleshooting

### Flask is not found

Run:

```bash
pip install flask
```

Make sure it installs into the same interpreter PyCharm is using.

### Browser does not open automatically

Manually open:

```text
http://127.0.0.1:5000
```

### Port already in use

In `app.py`, change:

```python
app.run(debug=True, port=5000)
```

to:

```python
app.run(debug=True, port=5001)
```

Then open:

```text
http://127.0.0.1:5001
```

## Final Draft Update: Global Thermonuclear War Screen

This final draft adds a dedicated `GLOBAL THERMONUCLEAR WAR` display.

Use either:

```text
PLAY GLOBAL THERMONUCLEAR WAR
```

or click the game tile in the Games panel.

The screen now includes:

- stylised world map / continent display
- strategic city/command nodes
- active missile tracking arcs
- animated missile movement
- incoming target rings
- DEFCON readout
- escalation readout
- active track counter
- live threat log

Everything is a local fictional simulation. No real systems are accessed.
