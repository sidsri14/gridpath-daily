const COLORS = [
  { id: 1, name: "Orange", hex: "#FF4500", emoji: "🟧" },
  { id: 2, name: "Blue", hex: "#0079D3", emoji: "🟦" },
  { id: 3, name: "Green", hex: "#46D160", emoji: "🟩" },
  { id: 4, name: "Yellow", hex: "#FFB000", emoji: "🟨" },
  { id: 5, name: "Purple", hex: "#7193FF", emoji: "🟪" }
];

let puzzleData = null;
let activeColor = null;
let playerPaths = {};
let moves = 0;
let timerSeconds = 0;
let timerInterval = null;
let streak = parseInt(localStorage.getItem("gridpath_streak") || "0", 10);

async function init() {
  const res = await fetch("/api/daily-puzzle");
  const data = await res.json();
  puzzleData = data.puzzle;

  document.getElementById("puzzleDate").innerText = puzzleData.date;
  document.getElementById("streakCount").innerText = `${streak} 🔥`;

  resetBoardState();
  renderBoard();
  startTimer();

  document.getElementById("resetBtn").onclick = resetBoardState;
  document.getElementById("undoBtn").onclick = undoLastMove;
  document.getElementById("shareBtn").onclick = showWinModal;
  document.getElementById("closeModalBtn").onclick = () => {
    document.getElementById("winModal").classList.add("hidden");
  };
  document.getElementById("copyShareBtn").onclick = copyShareText;
}

function resetBoardState() {
  playerPaths = {};
  for (const pair of puzzleData.pairs) {
    playerPaths[pair.colorId] = [];
  }
  moves = 0;
  document.getElementById("moveCount").innerText = moves;
  renderBoard();
}

function startTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerSeconds = 0;
  timerInterval = setInterval(() => {
    timerSeconds++;
    const m = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
    const s = String(timerSeconds % 60).padStart(2, "0");
    document.getElementById("gameTimer").innerText = `${m}:${s}`;
  }, 1000);
}

function renderBoard() {
  const board = document.getElementById("gridBoard");
  board.innerHTML = "";

  for (let r = 0; r < puzzleData.size; r++) {
    for (let c = 0; c < puzzleData.size; c++) {
      const cell = document.createElement("div");
      cell.className = "grid-cell";
      cell.dataset.r = r;
      cell.dataset.c = c;

      // Check if endpoint
      const endpoint = findEndpoint(r, c);
      if (endpoint) {
        cell.classList.add("endpoint");
        const color = COLORS.find(cl => cl.id === endpoint.colorId);
        cell.style.backgroundColor = color.hex;
        cell.innerText = endpoint.colorId;
      }

      // Check if cell in path
      for (const [cidStr, path] of Object.entries(playerPaths)) {
        const cid = parseInt(cidStr, 10);
        if (path.some(([pr, pc]) => pr === r && pc === c)) {
          const color = COLORS.find(cl => cl.id === cid);
          cell.style.backgroundColor = color.hex;
        }
      }

      cell.onclick = () => handleCellClick(r, c);
      board.appendChild(cell);
    }
  }
}

function findEndpoint(r, c) {
  for (const pair of puzzleData.pairs) {
    if (
      (pair.start[0] === r && pair.start[1] === c) ||
      (pair.end[0] === r && pair.end[1] === c)
    ) {
      return pair;
    }
  }
  return null;
}

function handleCellClick(r, c) {
  const endpoint = findEndpoint(r, c);

  if (endpoint) {
    activeColor = endpoint.colorId;
    if (!playerPaths[activeColor].length) {
      playerPaths[activeColor].push([r, c]);
    }
    renderBoard();
    return;
  }

  if (activeColor) {
    const path = playerPaths[activeColor];
    if (path.length > 0) {
      const last = path[path.length - 1];
      const dr = Math.abs(r - last[0]);
      const dc = Math.abs(c - last[1]);
      if ((dr === 1 && dc === 0) || (dr === 0 && dc === 1)) {
        path.push([r, c]);
        moves++;
        document.getElementById("moveCount").innerText = moves;
        renderBoard();
        checkCompletion();
      }
    }
  }
}

function undoLastMove() {
  if (activeColor && playerPaths[activeColor].length > 1) {
    playerPaths[activeColor].pop();
    renderBoard();
  }
}

async function checkCompletion() {
  const res = await fetch("/api/verify-solution", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      date: puzzleData.date,
      paths: playerPaths,
      elapsedSeconds: timerSeconds,
      moves,
      streak: streak + 1
    })
  });
  const data = await res.json();
  if (data.isComplete) {
    clearInterval(timerInterval);
    streak++;
    localStorage.setItem("gridpath_streak", streak);
    document.getElementById("streakCount").innerText = `${streak} 🔥`;
    document.getElementById("shareBtn").disabled = false;
    showWinModal(data.shareText);
  }
}

function showWinModal(shareText) {
  document.getElementById("winModal").classList.remove("hidden");
  document.getElementById("sharePreviewText").innerText =
    shareText ||
    `GridPath Daily #${puzzleData.date} 🎯\nSolved in ${timerSeconds}s | Moves: ${moves} | Streak: ${streak} 🔥`;
}

function copyShareText() {
  const text = document.getElementById("sharePreviewText").innerText;
  navigator.clipboard.writeText(text);
  document.getElementById("copyShareBtn").innerText = "✔ Copied!";
  setTimeout(() => {
    document.getElementById("copyShareBtn").innerText = "📋 Copy Reddit Spoiler";
  }, 2000);
}

window.addEventListener("DOMContentLoaded", init);
