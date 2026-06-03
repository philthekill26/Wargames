const terminal = document.getElementById("terminal");
const form = document.getElementById("commandForm");
const input = document.getElementById("commandInput");
const clock = document.getElementById("clock");
const gamesPanel = document.getElementById("gamesPanel");
const gameStage = document.getElementById("gameStage");
const stageTitle = document.getElementById("stageTitle");
const stageSubtitle = document.getElementById("stageSubtitle");
const stageContent = document.getElementById("stageContent");
const closeStage = document.getElementById("closeStage");

let tttBoard = Array(9).fill("");
let blackjackState = null;
let mazePos = 0;
let gtwTimers = [];

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function setClock() {
  const now = new Date();
  clock.textContent = now.toLocaleTimeString();
}
setInterval(setClock, 1000);
setClock();

function addLine(text = "", cls = "system") {
  const div = document.createElement("div");
  div.className = `line ${cls}`;
  div.textContent = text;
  terminal.appendChild(div);
  terminal.scrollTop = terminal.scrollHeight;
}

async function typeLines(lines, cls = "system", speed = 11) {
  for (const line of lines) {
    const div = document.createElement("div");
    div.className = `line ${cls}`;
    terminal.appendChild(div);
    for (const ch of line) {
      div.textContent += ch;
      terminal.scrollTop = terminal.scrollHeight;
      await sleep(speed);
    }
    await sleep(45);
  }
}

async function boot() {
  const raw = document.getElementById("bootLines").innerHTML.trim().split("\n");
  await typeLines(raw, "system", 9);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const command = input.value.trim();
  if (!command) return;
  addLine("> " + command, "user");
  input.value = "";
  const res = await fetch("/api/command", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({command})
  });
  const data = await res.json();
  if (data.clear) {
    terminal.innerHTML = "";
    return;
  }
  await typeLines(data.lines || []);
  if (data.openPanel) {
    gamesPanel.scrollIntoView({behavior: "smooth", block: "nearest"});
  }
  if (data.launchGame) {
    launchGame(data.launchGame);
  }
});

document.querySelectorAll(".game-tile").forEach(btn => {
  btn.addEventListener("click", () => {
    const title = btn.dataset.title;
    addLine("> PLAY " + title, "user");
    if (btn.dataset.archived) {
      typeLines([`LOADING ${title}...`, "PROGRAM ARCHIVED.", "SIMULATION DATA INCOMPLETE."]);
      return;
    }
    typeLines([`LOADING ${title}...`, "SIMULATION READY."]);
    launchGame(btn.dataset.game);
  });
});

closeStage.addEventListener("click", () => {
  clearGtwTimers();
  gameStage.classList.add("hidden");
  input.focus();
});

function openStage(title, subtitle, html) {
  clearGtwTimers();
  stageTitle.textContent = title;
  stageSubtitle.textContent = subtitle;
  stageContent.innerHTML = html;
  gameStage.classList.remove("hidden");
  gameStage.scrollIntoView({behavior: "smooth", block: "start"});
}

function launchGame(id) {
  if (id === "tictactoe") return renderTicTacToe();
  if (id === "blackjack") return renderBlackjack();
  if (id === "maze") return renderMaze();
  if (id === "chess") return renderChess();
  if (id === "gtw") return renderGlobalThermoWar();
  if (id === "missile" || id === "space") return renderArcade(id);
  if (id === "learning") return renderLearning();
  return renderSimulation(id);
}

function renderTicTacToe(message = "YOU ARE X. JOSHUA IS O.") {
  openStage("TIC-TAC-TOE", message, `
    <p id="tttMessage">${message}</p>
    <div class="ttt-board">
      ${tttBoard.map((v,i) => `<button class="ttt-cell" data-i="${i}">${v}</button>`).join("")}
    </div>
    <button id="resetTtt">RESET GAME</button>
  `);
  document.querySelectorAll(".ttt-cell").forEach(cell => {
    cell.addEventListener("click", async () => {
      const i = Number(cell.dataset.i);
      if (tttBoard[i]) return;
      tttBoard[i] = "X";
      const res = await fetch("/api/tictactoe", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({board: tttBoard, player: "X"})
      });
      const data = await res.json();
      tttBoard = data.board;
      renderTicTacToe(data.message);
    });
  });
  document.getElementById("resetTtt").onclick = () => {
    tttBoard = Array(9).fill("");
    renderTicTacToe();
  };
}

async function renderBlackjack() {
  const res = await fetch("/api/blackjack/new", {method:"POST"});
  const data = await res.json();
  blackjackState = data.state;
  drawBlackjack(data);
}

function drawBlackjack(data) {
  openStage("BLACKJACK", data.message, `
    <h3>DEALER (${data.dealerValue})</h3>
    <div class="cards-row">${data.dealer.map(c => `<div class="card">${c}</div>`).join("")}</div>
    <h3>PLAYER (${data.playerValue})</h3>
    <div class="cards-row">${data.player.map(c => `<div class="card">${c}</div>`).join("")}</div>
    <p>${data.message}</p>
    <button id="hitBtn" ${data.over ? "disabled" : ""}>HIT</button>
    <button id="standBtn" ${data.over ? "disabled" : ""}>STAND</button>
    <button id="newBj">NEW GAME</button>
  `);
  document.getElementById("newBj").onclick = renderBlackjack;
  document.getElementById("hitBtn").onclick = () => bjAction("hit");
  document.getElementById("standBtn").onclick = () => bjAction("stand");
}

async function bjAction(action) {
  const res = await fetch("/api/blackjack/action", {
    method:"POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({state: blackjackState, action})
  });
  const data = await res.json();
  blackjackState = data.state;
  drawBlackjack(data);
}

function renderSimulation(id) {
  const names = {
    gtw: "GLOBAL THERMONUCLEAR WAR",
    theater: "THEATERWIDE BIO-TOXIC AND CHEMICAL WARFARE",
    desert: "DESERT COMBAT",
    air: "AIR-TO-GROUND ACTIONS",
    guerrilla: "GUERRILLA ENGAGEMENT",
    arctic: "ARCTIC THEATER",
    naval: "FLEET COMMAND"
  };
  openStage(names[id] || "SIMULATION", "SELECT A RESPONSE DOCTRINE.", `
    <div class="map"></div>
    <div style="margin-top: 14px;">
      <button class="simBtn" data-doc="BALANCED RESPONSE">BALANCED RESPONSE</button>
      <button class="simBtn" data-doc="DE-ESCALATION">DE-ESCALATION</button>
      <button class="simBtn" data-doc="FULL COMMITMENT">FULL COMMITMENT</button>
    </div>
    <div id="simOutput"></div>
  `);
  document.querySelectorAll(".simBtn").forEach(btn => {
    btn.onclick = () => runSimulation(id, btn.dataset.doc);
  });
}

async function runSimulation(gameId, doctrine) {
  const res = await fetch("/api/simulation", {
    method:"POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({gameId, doctrine})
  });
  const s = await res.json();
  document.getElementById("simOutput").innerHTML = `
    <div class="sim-grid">
      <div class="sim-card"><p>STABILITY</p><div class="big-number">${s.stability}</div></div>
      <div class="sim-card"><p>ESCALATION</p><div class="big-number">${s.escalation}</div></div>
      <div class="sim-card"><p>SURVIVABILITY</p><div class="big-number">${s.survivability}</div></div>
    </div>
    <p><strong>REGIONS:</strong> ${s.regions.join(", ")}</p>
    <p><strong>OUTCOME:</strong> ${s.outcome}</p>
    <p><strong>JOSHUA:</strong> ${s.lesson}</p>
  `;
}

function renderMaze() {
  const walls = new Set([1,2,3,5,7,11,15,17,20,21,23,24,27,31,33,37,41,45,46,47,51,53,57,58,62,63,65,67,71,75,77,81,82,83,85,87,91,93,94,95]);
  const exit = 99;
  function draw(msg = "MOVE WITH ARROW KEYS OR BUTTONS. REACH THE BLUE EXIT.") {
    openStage("FALKEN'S MAZE", msg, `
      <div class="maze">
        ${Array.from({length:100}).map((_,i) => {
          let cls = walls.has(i) ? "wall" : "path";
          let label = "";
          if (i === mazePos) { cls = "hero"; label = "●"; }
          if (i === exit) { cls = "exit"; label = "X"; }
          return `<button class="${cls}" disabled>${label}</button>`;
        }).join("")}
      </div>
      <button id="up">UP</button><button id="left">LEFT</button><button id="right">RIGHT</button><button id="down">DOWN</button>
      <button id="resetMaze">RESET</button>
    `);
    const move = d => {
      let next = mazePos + d;
      if (next < 0 || next > 99) return;
      if (d === -1 && mazePos % 10 === 0) return;
      if (d === 1 && mazePos % 10 === 9) return;
      if (walls.has(next)) return;
      mazePos = next;
      draw(mazePos === exit ? "EXIT FOUND. NICE WORK." : "PATH UPDATED.");
    };
    document.getElementById("up").onclick = () => move(-10);
    document.getElementById("down").onclick = () => move(10);
    document.getElementById("left").onclick = () => move(-1);
    document.getElementById("right").onclick = () => move(1);
    document.getElementById("resetMaze").onclick = () => { mazePos = 0; draw(); };
  }
  mazePos = 0;
  draw();
}

function renderChess() {
  const pieces = [
    "♜","♞","♝","♛","♚","♝","♞","♜",
    "♟","♟","♟","♟","♟","♟","♟","♟",
    "","","","","","","","",
    "","","","","","","","",
    "","","","","","","","",
    "","","","","","","","",
    "♙","♙","♙","♙","♙","♙","♙","♙",
    "♖","♘","♗","♕","♔","♗","♘","♖"
  ];
  openStage("CHESS", "DISPLAY BOARD. FREEFORM ANALYSIS MODE.", `
    <div class="chessboard">
      ${pieces.map(p => `<div class="square">${p}</div>`).join("")}
    </div>
    <p>JOSHUA: OPENING BOOK LOADED. THIS BUILD DISPLAYS A PLAYABLE-LOOKING BOARD FOR ANALYSIS MODE.</p>
    <p>Full legal chess engine can be added later with python-chess if you want advanced moves and AI.</p>
  `);
}

function renderArcade(id) {
  let score = 0;
  let timer = 20;
  openStage(id === "missile" ? "MISSILE COMMAND" : "SPACE DEFENSE", "CLICK TARGETS BEFORE TIMER EXPIRES.", `
    <p>Score: <span id="arcScore">0</span> | Time: <span id="arcTimer">20</span></p>
    <div id="arcadeArea" class="map" style="height:360px;"></div>
  `);
  const area = document.getElementById("arcadeArea");
  function spawn() {
    const b = document.createElement("button");
    b.textContent = "◇";
    b.style.position = "absolute";
    b.style.left = Math.floor(Math.random()*80 + 5) + "%";
    b.style.top = Math.floor(Math.random()*70 + 10) + "%";
    b.onclick = () => {
      score += 10;
      document.getElementById("arcScore").textContent = score;
      b.remove();
    };
    area.appendChild(b);
    setTimeout(() => b.remove(), 1300);
  }
  const spawnInt = setInterval(spawn, 650);
  const timerInt = setInterval(() => {
    timer--;
    const t = document.getElementById("arcTimer");
    if (t) t.textContent = timer;
    if (timer <= 0) {
      clearInterval(spawnInt);
      clearInterval(timerInt);
      stageSubtitle.textContent = `SIMULATION COMPLETE. SCORE ${score}.`;
      area.innerHTML += `<p style="position:absolute;left:20px;bottom:20px;">JOSHUA: RESPONSE TIME RECORDED.</p>`;
    }
  }, 1000);
}

function renderLearning() {
  openStage("LEARNING MODE: STRANGE GAME", "JOSHUA COMPARES OUTCOMES.", `
    <div class="sim-grid">
      <div class="sim-card"><p>GAME</p><div class="big-number">0</div><small>WINNERS FOUND</small></div>
      <div class="sim-card"><p>MODEL</p><div class="big-number">∞</div><small>ESCALATION LOOPS</small></div>
      <div class="sim-card"><p>ANSWER</p><div class="big-number">NO</div><small>STABLE VICTORY</small></div>
    </div>
    <p>JOSHUA: SOME GAMES TEACH MORE WHEN THEY END IN A DRAW.</p>
    <button onclick="launchGame('tictactoe')">PLAY TIC-TAC-TOE</button>
  `);
}

window.addEventListener("keydown", (e) => {
  if (!gameStage.classList.contains("hidden") && stageTitle.textContent === "FALKEN'S MAZE") {
    const map = {ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right"};
    if (map[e.key]) {
      e.preventDefault();
      const btn = document.getElementById(map[e.key]);
      if (btn) btn.click();
    }
  }
});


/* ===== GLOBAL THERMONUCLEAR WAR WORLD MAP DISPLAY ===== */

function clearGtwTimers() {
  if (!Array.isArray(gtwTimers)) return;
  gtwTimers.forEach(t => clearTimeout(t));
  gtwTimers = [];
}

function renderGlobalThermoWar() {
  openStage("GLOBAL THERMONUCLEAR WAR", "WORLD STRATEGIC DISPLAY ONLINE.", `
    <div class="war-dashboard">
      <div class="war-map-wrap">
        <svg id="gtwMap" class="war-map" viewBox="0 0 1000 500" xmlns="http://www.w3.org/2000/svg">
          <path class="continent" d="M82,155 L120,122 L180,112 L235,130 L275,152 L320,148 L348,175 L326,202 L276,218 L228,236 L202,266 L160,284 L130,254 L104,220 Z" />
          <path class="continent" d="M278,250 L315,238 L352,258 L370,302 L358,350 L328,396 L304,426 L278,382 L264,330 Z" />
          <path class="continent" d="M410,130 L460,104 L525,98 L592,108 L652,128 L704,126 L760,142 L814,165 L846,198 L825,228 L780,244 L722,250 L680,265 L646,295 L604,288 L574,260 L532,250 L494,228 L450,212 L425,178 Z" />
          <path class="continent" d="M548,298 L596,310 L624,340 L614,382 L580,405 L540,386 L524,348 Z" />
          <path class="continent" d="M765,312 L820,296 L870,316 L918,350 L895,382 L846,394 L804,370 Z" />
          <path class="coastline" d="M95,170 C180,105 265,145 342,172" />
          <path class="coastline" d="M430,145 C540,88 710,128 835,194" />
          <path class="coastline" d="M780,324 C830,295 888,326 910,356" />
          <g id="gtwTrails"></g>
          <g id="gtwMissiles"></g>
          <g id="gtwNodes"></g>
        </svg>
      </div>
      <div class="war-side">
        <div class="war-stat"><h3>SIMULATION CONTROL</h3><p><button id="startWarSim">START SIMULATION</button></p><p><button id="resetWarSim">RESET DISPLAY</button></p><p><button id="randomWarSim">RANDOMISE STRIKE SET</button></p></div>
        <div class="war-stat"><h3>DEFCON STATUS</h3><div class="defcon" id="defconReadout">DEFCON 5</div></div>
        <div class="war-stat"><h3>ACTIVE TRACKS</h3><div class="big-readout" id="trackCount">0</div></div>
        <div class="war-stat"><h3>ESCALATION</h3><div class="big-readout" id="escalationReadout">12%</div></div>
        <div class="war-stat"><h3>THREAT LOG</h3><div class="threat-log" id="threatLog"></div></div>
      </div>
    </div>
    <p class="war-warning">TRAINING MODE ONLY // FICTIONAL SIMULATION // NO REAL SYSTEMS CONNECTED</p>
  `);
  setupGlobalWarMap();
}

function setupGlobalWarMap() {
  const nodesLayer = document.getElementById("gtwNodes");
  const trailsLayer = document.getElementById("gtwTrails");
  const missilesLayer = document.getElementById("gtwMissiles");
  const threatLog = document.getElementById("threatLog");
  const trackCount = document.getElementById("trackCount");
  const defconReadout = document.getElementById("defconReadout");
  const escalationReadout = document.getElementById("escalationReadout");

  const cities = [
    { name: "WASHINGTON", x: 220, y: 170 }, { name: "NEW YORK", x: 255, y: 155 },
    { name: "LOS ANGELES", x: 145, y: 205 }, { name: "NORAD", x: 182, y: 145 },
    { name: "ANCHORAGE", x: 120, y: 106 }, { name: "LONDON", x: 468, y: 132 },
    { name: "PARIS", x: 495, y: 150 }, { name: "BERLIN", x: 525, y: 140 },
    { name: "MOSCOW", x: 642, y: 146 }, { name: "TEHRAN", x: 628, y: 206 },
    { name: "BEIJING", x: 756, y: 174 }, { name: "TOKYO", x: 820, y: 190 },
    { name: "SYDNEY", x: 858, y: 365 }
  ];

  const strikeSets = [
    [["MOSCOW", "WASHINGTON"], ["MOSCOW", "NORAD"], ["BEIJING", "TOKYO"], ["WASHINGTON", "MOSCOW"]],
    [["MOSCOW", "NEW YORK"], ["MOSCOW", "LONDON"], ["NORAD", "MOSCOW"], ["WASHINGTON", "TEHRAN"], ["BEIJING", "LOS ANGELES"]],
    [["MOSCOW", "WASHINGTON"], ["MOSCOW", "LONDON"], ["MOSCOW", "PARIS"], ["MOSCOW", "BERLIN"], ["NORAD", "MOSCOW"], ["WASHINGTON", "BEIJING"]],
    [["ANCHORAGE", "MOSCOW"], ["MOSCOW", "ANCHORAGE"], ["TOKYO", "LOS ANGELES"], ["BEIJING", "SYDNEY"], ["WASHINGTON", "MOSCOW"], ["LONDON", "TEHRAN"], ["TEHRAN", "PARIS"]]
  ];

  let activeSet = strikeSets[0];
  const findCity = name => cities.find(c => c.name === name);

  function logLine(text) {
    const p = document.createElement("div");
    p.textContent = text;
    threatLog.prepend(p);
  }

  function drawNodes() {
    nodesLayer.innerHTML = "";
    cities.forEach(city => {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      const ring = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      ring.setAttribute("cx", city.x); ring.setAttribute("cy", city.y); ring.setAttribute("r", 10); ring.setAttribute("class", "launch-ring");
      const node = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      node.setAttribute("cx", city.x); node.setAttribute("cy", city.y); node.setAttribute("r", 4); node.setAttribute("class", "city-node");
      const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("x", city.x + 8); label.setAttribute("y", city.y - 8); label.setAttribute("class", "city-label"); label.textContent = city.name;
      g.appendChild(ring); g.appendChild(node); g.appendChild(label); nodesLayer.appendChild(g);
    });
  }

  function clearSimulation() {
    clearGtwTimers();
    trailsLayer.innerHTML = ""; missilesLayer.innerHTML = ""; threatLog.innerHTML = "";
    trackCount.textContent = "0"; defconReadout.textContent = "DEFCON 5"; escalationReadout.textContent = "12%";
    drawNodes();
  }

  function buildArcPath(from, to) {
    const midX = (from.x + to.x) / 2;
    const midY = Math.min(from.y, to.y) - 88 - Math.abs(from.x - to.x) * 0.05;
    return `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;
  }

  function updateReadouts(activeTracks) {
    trackCount.textContent = String(activeTracks);
    escalationReadout.textContent = `${Math.min(99, 12 + activeTracks * 11)}%`;
    if (activeTracks >= 6) defconReadout.textContent = "DEFCON 1";
    else if (activeTracks >= 4) defconReadout.textContent = "DEFCON 2";
    else if (activeTracks >= 2) defconReadout.textContent = "DEFCON 3";
    else if (activeTracks >= 1) defconReadout.textContent = "DEFCON 4";
    else defconReadout.textContent = "DEFCON 5";
  }

  function animateMissile(fromName, toName, delay = 0, index = 0) {
    const from = findCity(fromName), to = findCity(toName);
    if (!from || !to) return;
    const timer = setTimeout(() => {
      const pathD = buildArcPath(from, to);
      const pathId = `missileRoute${Date.now()}_${index}`;
      const trace = document.createElementNS("http://www.w3.org/2000/svg", "path");
      trace.setAttribute("d", pathD); trace.setAttribute("class", "missile-trace"); trailsLayer.appendChild(trace);
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("id", pathId); path.setAttribute("d", pathD); path.setAttribute("class", "missile-path"); missilesLayer.appendChild(path);
      const incoming = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      incoming.setAttribute("cx", to.x); incoming.setAttribute("cy", to.y); incoming.setAttribute("r", 15); incoming.setAttribute("class", "target-ring"); missilesLayer.appendChild(incoming);
      const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      dot.setAttribute("r", 4.5); dot.setAttribute("class", "missile-dot"); missilesLayer.appendChild(dot);
      const motion = document.createElementNS("http://www.w3.org/2000/svg", "animateMotion");
      motion.setAttribute("dur", "3.2s"); motion.setAttribute("repeatCount", "1"); motion.setAttribute("fill", "freeze");
      const mpath = document.createElementNS("http://www.w3.org/2000/svg", "mpath");
      mpath.setAttributeNS("http://www.w3.org/1999/xlink", "href", `#${pathId}`);
      motion.appendChild(mpath); dot.appendChild(motion);
      const currentTracks = Number(trackCount.textContent) + 1;
      updateReadouts(currentTracks);
      logLine(`TRACK ${String(index + 1).padStart(2, "0")} :: ${fromName} -> ${toName} :: INBOUND`);
      motion.beginElement();
      const impactTimer = setTimeout(() => logLine(`IMPACT WINDOW :: ${toName} :: TRACK CONFIRMED`), 3200);
      gtwTimers.push(impactTimer);
    }, delay);
    gtwTimers.push(timer);
  }

  function startSimulation() {
    clearSimulation();
    logLine("GLOBAL STRATEGIC MAP ONLINE");
    logLine("SCANNING EARLY WARNING NETWORK...");
    logLine("MISSILE TRACKING ENABLED");
    activeSet.forEach((pair, i) => animateMissile(pair[0], pair[1], i * 950, i));
    const lessonTimer = setTimeout(() => {
      logLine("JOSHUA: WIN CONDITION NOT FOUND.");
      logLine("JOSHUA: RECOMMENDATION: DE-ESCALATE.");
    }, activeSet.length * 950 + 4200);
    gtwTimers.push(lessonTimer);
  }

  document.getElementById("startWarSim").onclick = startSimulation;
  document.getElementById("resetWarSim").onclick = () => { clearSimulation(); logLine("DISPLAY RESET. ALL TRACKS CLEARED."); };
  document.getElementById("randomWarSim").onclick = () => { activeSet = strikeSets[Math.floor(Math.random() * strikeSets.length)]; clearSimulation(); logLine("NEW STRIKE SET LOADED."); };

  clearSimulation();
  logLine("WORLD MAP READY.");
  logLine("PRESS START SIMULATION.");
}


boot();
