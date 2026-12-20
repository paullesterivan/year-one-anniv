const CONFIG = {
  secretPin: "1226",
  expectedAnswer: "bdo", // Case-insensitive check
  puzzleImage: "images/puzzle.jpg",
  finalGiftUrl: "https://your-flipbook-link-here.com",
  heartJackpotChance: 0.25, // 25% chance for 3 matching hearts
  prizes: [
    "Dinner date on me anywhere you pick",
    "One whole coffee & ceramic painting day",
    "Photobooth strip + ice cream date",
    "Surprise mini getaway of your choice",
  ],
};

const stages = document.querySelectorAll(".stage");
const steps = document.querySelectorAll(".step");
const completed = [false, false, false, false, false, false];
let currentStage = 0;

function goToStage(index) {
  currentStage = index;
  stages.forEach((el, i) => el.classList.toggle("active", i === index));
  steps.forEach((btn, i) => {
    btn.classList.toggle("active", i === index);
    btn.classList.toggle("done", completed[i]);
    btn.disabled = !completed[i] && i > index;
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function completeStage(index, nextBtnId) {
  completed[index] = true;
  steps[index].classList.add("done");
  steps[index].disabled = false;
  if (nextBtnId) {
    document.getElementById(nextBtnId).classList.remove("hidden");
  }
}

document.querySelectorAll("[data-back]").forEach((btn) => {
  btn.addEventListener("click", () => goToStage(Number(btn.dataset.back)));
});

steps.forEach((btn) => {
  btn.addEventListener("click", () => {
    const idx = Number(btn.dataset.step);
    if (completed[idx] || idx <= currentStage) goToStage(idx);
  });
});

// =========================================================
// STAGE 1: SECRET CODE (1226) -> Unlocks Stage 2
// =========================================================
let enteredPin = "";
const pinDots = document.querySelectorAll("#pinDots span");
const codeFeedback = document.getElementById("codeFeedback");

function renderPinDots() {
  pinDots.forEach((dot, idx) => dot.classList.toggle("filled", idx < enteredPin.length));
}

document.querySelectorAll(".keypad button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.key;
    if (key === "clear") enteredPin = "";
    else if (key === "back") enteredPin = enteredPin.slice(0, -1);
    else if (enteredPin.length < 4) enteredPin += key;
    renderPinDots();

    if (enteredPin.length === 4) {
      if (enteredPin === CONFIG.secretPin) {
        codeFeedback.textContent = "1226 unlocked! Moving to our puzzle...";
        codeFeedback.classList.add("ok");
        completeStage(0);
        setTimeout(() => goToStage(1), 650);
      } else {
        codeFeedback.textContent = "Not quite, try again love.";
        codeFeedback.classList.remove("ok");
        setTimeout(() => {
          enteredPin = "";
          renderPinDots();
        }, 550);
      }
    }
  });
});

// =========================================================
// STAGE 2: PHOTO PUZZLE -> Next button to Stage 3
// =========================================================
const board = document.getElementById("puzzleBoard");
const puzzleFeedback = document.getElementById("puzzleFeedback");
let order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
let selectedIdx = null;

function shuffleOrder() {
  do {
    order = [...order].sort(() => Math.random() - 0.5);
  } while (order.every((v, i) => v === i));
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

    tile.addEventListener("click", () => {
      if (selectedIdx === null) {
        selectedIdx = position;
      } else if (selectedIdx === position) {
        selectedIdx = null;
      } else {
        [order[selectedIdx], order[position]] = [order[position], order[selectedIdx]];
        selectedIdx = null;
        if (order.every((v, i) => v === i)) {
          puzzleFeedback.textContent = "Photo restored! Ready for the next stage.";
          puzzleFeedback.classList.add("ok");
          completeStage(1, "nextFromPuzzle");
        }
      }
      renderPuzzle();
    });
    board.appendChild(tile);
  });
}

document.getElementById("shufflePuzzleBtn").addEventListener("click", shuffleOrder);
document.getElementById("previewPuzzleBtn").addEventListener("click", () => {
  board.classList.toggle("show-hint");
});
document.getElementById("nextFromPuzzle").addEventListener("click", () => goToStage(2));
shuffleOrder();

// =========================================================
// STAGE 3: LITTLE QUESTION ("BDO") -> Next button to Stage 4
// =========================================================
const questionFeedback = document.getElementById("questionFeedback");
document.getElementById("questionForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const val = document.getElementById("questionInput").value.trim().toLowerCase();
  if (!val) return;
  if (val === CONFIG.expectedAnswer) {
    questionFeedback.textContent = "Yes, BDO! You know our code.";
    questionFeedback.classList.add("ok");
    completeStage(2, "nextFromQuestion");
  } else {
    questionFeedback.textContent = "Hint: our 3-letter inside code.";
    questionFeedback.classList.remove("ok");
  }
});
document.getElementById("nextFromQuestion").addEventListener("click", () => goToStage(3));

// =========================================================
// STAGE 4: VOICE MESSAGE -> Next button to Stage 5
// =========================================================
const audio = document.getElementById("voiceAudio");
const cassette = document.getElementById("cassette");
const playBtn = document.getElementById("playVoiceBtn");
const voiceTime = document.getElementById("voiceTime");
const voiceFill = document.getElementById("voiceFill");
const voiceFeedback = document.getElementById("voiceFeedback");
let demoTimer = null;
let demoSeconds = 0;

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

playBtn.addEventListener("click", () => {
  if (audio.readyState > 0) {
    if (audio.paused) {
      audio.play();
      cassette.classList.add("playing");
      playBtn.textContent = "❚❚ Pause";
      voiceFeedback.textContent = "Playing your voice note...";
      voiceFeedback.classList.add("ok");
      completeStage(3, "nextFromVoice");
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
      voiceFeedback.textContent = "Upload audio/message.mp3 to hear your real recording.";
      voiceFeedback.classList.add("ok");
      completeStage(3, "nextFromVoice");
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
document.getElementById("nextFromVoice").addEventListener("click", () => goToStage(4));

// =========================================================
// STAGE 5: MESSAGE -> Next button to Stage 6
// =========================================================
const letterModal = document.getElementById("letterModal");
const messageFeedback = document.getElementById("messageFeedback");

document.getElementById("openLetterBtn").addEventListener("click", () => {
  letterModal.classList.add("open");
  letterModal.setAttribute("aria-hidden", "false");
  messageFeedback.textContent = "Letter opened. Ready for the final machine!";
  messageFeedback.classList.add("ok");
  completeStage(4, "nextFromMessage");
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
document.getElementById("nextFromMessage").addEventListener("click", () => goToStage(5));

// =========================================================
// STAGE 6: HEART MACHINE (25% chance for 3 matching hearts)
// =========================================================
const heartPool = ["❤️", "🩷", "💛", "💜", "🤍"];
const spinBtn = document.getElementById("spinBtn");
const spinFeedback = document.getElementById("spinFeedback");
const spinTries = document.getElementById("spinTries");
const slots = [
  document.getElementById("slot1"),
  document.getElementById("slot2"),
  document.getElementById("slot3"),
];
let tries = 0;

spinBtn.addEventListener("click", () => {
  spinBtn.disabled = true;
  tries++;
  spinTries.textContent = `Tries: ${tries}`;
  slots.forEach((s) => s.classList.add("spinning"));

  let ticks = 0;
  const timer = setInterval(() => {
    slots.forEach((s) => {
      s.textContent = heartPool[Math.floor(Math.random() * heartPool.length)];
    });
    ticks++;
    if (ticks >= 14) {
      clearInterval(timer);
      slots.forEach((s) => s.classList.remove("spinning"));

      const isWin = Math.random() < CONFIG.heartJackpotChance;
      if (isWin) {
        const winningHeart = "❤️";
        slots.forEach((s) => (s.textContent = winningHeart));
        const prize = CONFIG.prizes[Math.floor(Math.random() * CONFIG.prizes.length)];
        spinFeedback.textContent = "Three hearts matched! Our flipbook is unlocked.";
        spinFeedback.classList.add("ok");
        completeStage(5);

        const giftReveal = document.getElementById("giftReveal");
        document.getElementById("prizeText").textContent = `Bonus date prize: ${prize}`;
        document.getElementById("giftLink").href = CONFIG.finalGiftUrl;
        giftReveal.classList.remove("hidden");
        spinBtn.textContent = "Spin Again";
      } else {
        const a = heartPool[Math.floor(Math.random() * heartPool.length)];
        const b = heartPool[Math.floor(Math.random() * heartPool.length)];
        let c = heartPool[Math.floor(Math.random() * heartPool.length)];
        if (a === b && b === c) c = "💛"; // Keep non-wins from accidentally matching 3
        slots[0].textContent = a;
        slots[1].textContent = b;
        slots[2].textContent = c;
        spinFeedback.textContent = "Almost! Pull the lever again for 3 matching hearts.";
        spinFeedback.classList.remove("ok");
      }
      spinBtn.disabled = false;
    }
  }, 80);
});
