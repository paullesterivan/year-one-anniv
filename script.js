// =========================================================
// CUSTOMIZE YOUR DETAILS HERE
// =========================================================
const CONFIG = {
  secretPin: "1226", // December 26
  acceptedAnswers: ["binondo", "chinatown", "naga", "manila"],
  // Put your favorite photo in your GitHub repo as images/puzzle.jpg
  puzzleImage: "images/puzzle.jpg",
  // Replace with your Canva/Google Drive PDF link or online flipbook URL
  finalGiftUrl: "https://your-photobook-link-here.com",
  prizes: [
    "Dinner date on me anywhere you pick",
    "One whole coffee & ceramic painting day",
    "Photobooth strip + ice cream date",
    "Surprise mini getaway of your choice",
  ],
};

// Track unlocked state
const unlocked = {
  code: false,
  puzzle: false,
  question: false,
  voice: false,
  message: false,
  spin: false,
};

function markUnlocked(id, message) {
  if (!unlocked[id]) {
    unlocked[id] = true;
    const card = document.querySelector(`.card[data-id="${id}"]`);
    const badge = document.getElementById(`badge-${id}`);
    card.classList.add("unlocked");
    badge.textContent = "Unlocked";
  }
  const feedback = document.getElementById(`${id}Feedback`);
  if (feedback && message) feedback.textContent = message;
  updateProgress();
}

function updateProgress() {
  const done = Object.values(unlocked).filter(Boolean).length;
  const total = Object.keys(unlocked).length;
  document.getElementById("progressFill").style.width = `${(done / total) * 100}%`;
  document.getElementById("progressText").textContent = `${done} / ${total} Unlocked`;

  if (done === total) {
    const giftBox = document.getElementById("giftBox");
    const giftLink = document.getElementById("giftLink");
    giftBox.classList.add("ready");
    document.getElementById("giftEyebrow").textContent = "ALL 6 COMPLETED";
    document.getElementById("giftDesc").textContent =
      "You unlocked everything. Tap below to open our Year One photobook.";
    giftLink.href = CONFIG.finalGiftUrl;
    giftLink.textContent = "Open Your Photobook";
    giftLink.classList.remove("disabled");
  }
}

// =========================================================
// 1. SECRET CODE
// =========================================================
let enteredPin = "";
const dots = document.querySelectorAll("#pinDots span");

function renderPinDots() {
  dots.forEach((dot, idx) => dot.classList.toggle("filled", idx < enteredPin.length));
}

document.querySelectorAll(".keypad button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.key;
    if (key === "clear") {
      enteredPin = "";
    } else if (key === "back") {
      enteredPin = enteredPin.slice(0, -1);
    } else if (enteredPin.length < 4) {
      enteredPin += key;
    }
    renderPinDots();

    if (enteredPin.length === 4) {
      if (enteredPin === CONFIG.secretPin) {
        markUnlocked("code", "12.26 — You always remember.");
      } else {
        document.getElementById("codeFeedback").textContent = "Not quite, try again love.";
        setTimeout(() => {
          enteredPin = "";
          renderPinDots();
        }, 550);
      }
    }
  });
});

// =========================================================
// 2. PHOTO PUZZLE (3x3 swap)
// =========================================================
const board = document.getElementById("puzzleBoard");
let order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
let selectedIdx = null;

function shuffleOrder() {
  do {
    order = [...order].sort(() => Math.random() - 0.5);
  } while (order.every((val, i) => val === i));
  selectedIdx = null;
  renderPuzzle();
}

function renderPuzzle() {
  board.innerHTML = "";
  order.forEach((piece, position) => {
    const tile = document.createElement("div");
    tile.className = "puzzle-tile" + (selectedIdx === position ? " selected" : "");
    const col = piece % 3;
    const row = Math.floor(piece / 3);
    tile.style.backgroundImage = `url('${CONFIG.puzzleImage}')`;
    tile.style.backgroundPosition = `${col * 50}% ${row * 50}%`;

    const num = document.createElement("span");
    num.className = "tile-num";
    num.textContent = piece + 1;
    tile.appendChild(num);

    tile.addEventListener("click", () => handleTileClick(position));
    board.appendChild(tile);
  });
}

function handleTileClick(pos) {
  if (selectedIdx === null) {
    selectedIdx = pos;
  } else if (selectedIdx === pos) {
    selectedIdx = null;
  } else {
    [order[selectedIdx], order[pos]] = [order[pos], order[selectedIdx]];
    selectedIdx = null;
    if (order.every((val, i) => val === i)) {
      markUnlocked("puzzle", "Still my favorite frame.");
    }
  }
  renderPuzzle();
}

document.getElementById("shufflePuzzleBtn").addEventListener("click", shuffleOrder);
document.getElementById("previewPuzzleBtn").addEventListener("click", () => {
  board.classList.toggle("show-hint");
});
shuffleOrder();

// =========================================================
// 3. LITTLE QUESTION
// =========================================================
document.getElementById("questionForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const val = document.getElementById("questionInput").value.trim().toLowerCase();
  if (!val) return;
  if (CONFIG.acceptedAnswers.some((ans) => val.includes(ans))) {
    markUnlocked("question", "Correct! Best walk and bites ever.");
  } else {
    document.getElementById("questionFeedback").textContent = "Hint: Chinatown food trip!";
  }
});

// =========================================================
// 4. VOICE MESSAGE
// =========================================================
const audio = document.getElementById("voiceAudio");
const cassette = document.getElementById("cassette");
const playBtn = document.getElementById("playVoiceBtn");
const voiceTime = document.getElementById("voiceTime");
const voiceFill = document.getElementById("voiceFill");
let demoTimer = null;
let demoSeconds = 0;

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

playBtn.addEventListener("click", () => {
  // Uses real audio if audio/message.mp3 exists, otherwise runs a smooth 30s preview timer
  if (audio.readyState > 0) {
    if (audio.paused) {
      audio.play();
      cassette.classList.add("playing");
      playBtn.textContent = "❚❚ Pause";
      markUnlocked("voice", "Listening unlocked.");
    } else {
      audio.pause();
      cassette.classList.remove("playing");
      playBtn.textContent = "▶ Play";
    }
  } else {
    if (demoTimer) {
      clearInterval(demoTimer);
      demoTimer = null;
      cassette.classList.remove("playing");
      playBtn.textContent = "▶ Play";
    } else {
      cassette.classList.add("playing");
      playBtn.textContent = "❚❚ Pause";
      markUnlocked("voice", "Add audio/message.mp3 to play your real voice!");
      demoTimer = setInterval(() => {
        demoSeconds = (demoSeconds + 1) % 31;
        voiceTime.textContent = `${formatTime(demoSeconds)} / 0:30`;
        voiceFill.style.width = `${(demoSeconds / 30) * 100}%`;
      }, 1000);
    }
  }
});

audio.addEventListener("timeupdate", () => {
  const dur = audio.duration || 30;
  voiceTime.textContent = `${formatTime(audio.currentTime)} / ${formatTime(dur)}`;
  voiceFill.style.width = `${(audio.currentTime / dur) * 100}%`;
});

// =========================================================
// 5. MESSAGE (ENVELOPE MODAL)
// =========================================================
const letterModal = document.getElementById("letterModal");

document.getElementById("openLetterBtn").addEventListener("click", () => {
  letterModal.classList.add("open");
  letterModal.setAttribute("aria-hidden", "false");
  markUnlocked("message", "Always, in all ways.");
});

document.getElementById("closeLetterBtn").addEventListener("click", () => {
  letterModal.classList.remove("open");
  letterModal.setAttribute("aria-hidden", "true");
});

letterModal.addEventListener("click", (e) => {
  if (e.target === letterModal) {
    letterModal.classList.remove("open");
    letterModal.setAttribute("aria-hidden", "true");
  }
});

// =========================================================
// 6. SPIN TO WIN
// =========================================================
const icons = ["🎁", "☕", "📸", "🍰", "💐", "✨"];
const spinBtn = document.getElementById("spinBtn");

spinBtn.addEventListener("click", () => {
  spinBtn.disabled = true;
  let ticks = 0;
  const interval = setInterval(() => {
    document.getElementById("slot1").textContent = icons[Math.floor(Math.random() * icons.length)];
    document.getElementById("slot2").textContent = icons[Math.floor(Math.random() * icons.length)];
    document.getElementById("slot3").textContent = icons[Math.floor(Math.random() * icons.length)];
    ticks++;
    if (ticks >= 14) {
      clearInterval(interval);
      const prize = CONFIG.prizes[Math.floor(Math.random() * CONFIG.prizes.length)];
      document.getElementById("slot1").textContent = "❤️";
      document.getElementById("slot2").textContent = "🎁";
      document.getElementById("slot3").textContent = "❤️";
      spinBtn.disabled = false;
      markUnlocked("spin", `Won: ${prize}`);
    }
  }, 85);
});
