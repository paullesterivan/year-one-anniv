const CONFIG = {
  secretPin: "1226",
  expectedAnswer: "bdo",
  puzzleImage: "images/puzzle.jpg",
  finalGiftUrl: "https://your-flipbook-link-here.com",
  jackpotChance: 0.25,
  memoryPhotos: [
    { id: "m1", src: "images/memory/photo1.jpg", fallback: "📸" },
    { id: "m2", src: "images/memory/photo2.jpg", fallback: "☕" },
    { id: "m3", src: "images/memory/photo3.jpg", fallback: "🍰" },
    { id: "m4", src: "images/memory/photo4.jpg", fallback: "💌" },
  ],
  prizes: [
    { label: "Coffee at Starbucks", emoji: "☕", weight: 28, image: "images/prizes/starbucks.jpg" },
    { label: "BT21", emoji: "🧸", weight: 24, image: "images/prizes/bt21.jpg" },
    { label: "Ice cream", emoji: "🍨", weight: 22, image: "images/prizes/ice-cream.jpg" },
    { label: "Kisses", emoji: "💋", weight: 16, image: "images/prizes/kisses.jpg" },
    { label: "Shoes from CLN", emoji: "👠", weight: 6, image: "images/prizes/cln-shoes.jpg" },
    { label: "BLK", emoji: "💄", weight: 4, image: "images/prizes/blk.jpg" },
  ],
};

function pickWeightedPrize() {
  const total = CONFIG.prizes.reduce((sum, p) => sum + p.weight, 0);
  let roll = Math.random() * total;
  for (const prize of CONFIG.prizes) {
    roll -= prize.weight;
    if (roll <= 0) return prize;
  }
  return CONFIG.prizes[0];
}

// Background Falling Rose Petals + Cupids Shooting Hearts
(function spawnEffects() {
  const layer = document.getElementById("fxLayer");
  if (!layer) return;
  layer.innerHTML = "";

  for (let i = 0; i < 42; i++) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty("--size", `${20 + Math.random() * 20}px`);
    petal.style.setProperty("--dur", `${6 + Math.random() * 6.5}s`);
    petal.style.setProperty("--delay", `${-(Math.random() * 8)}s`);
    petal.style.setProperty("--drift", `${(Math.random() - 0.5) * 130}px`);
    layer.appendChild(petal);
  }

  const cupidSpots = [
    { left: "6%", top: "18%" },
    { left: "68%", top: "40%" },
    { left: "12%", top: "74%" },
  ];

  cupidSpots.forEach((spot, i) => {
    const cupid = document.createElement("div");
    cupid.className = "cupid-shooter";
    cupid.textContent = "💘";
    cupid.style.left = spot.left;
    cupid.style.top = spot.top;
    cupid.style.setProperty("--dur", `${9.5 + i * 2.2}s`);
    cupid.style.setProperty("--delay", `${i * 1.1}s`);

    const heart = document.createElement("span");
    heart.className = "shot-heart";
    heart.textContent = i % 2 === 0 ? "💗" : "💞";
    heart.style.left = "30px";
    heart.style.top = "4px";
    heart.style.setProperty("--shot-dur", `${2 + i * 0.35}s`);
    heart.style.setProperty("--shot-delay", `${i * 0.5}s`);

    cupid.appendChild(heart);
    layer.appendChild(cupid);
  });
})();

// 12-Stage Stepper
const TOTAL_STAGES = 12;
const stages = document.querySelectorAll(".stage");
const stepper = document.getElementById("stepper");
const completed = Array(TOTAL_STAGES).fill(false);
let currentStage = 0;

for (let i = 0; i < TOTAL_STAGES; i++) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "step" + (i === 0 ? " active" : "");
  btn.textContent = i + 1;
  btn.disabled = true;
  btn.addEventListener("click", () => {
    if (completed[i] || i <= currentStage) goToStage(i);
  });
  stepper.appendChild(btn);
}

const stepButtons = stepper.querySelectorAll(".step");

function goToStage(idx) {
  currentStage = idx;
  stages.forEach((s, i) => s.classList.toggle("active", i === idx));
  stepButtons.forEach((b, i) => {
    b.classList.toggle("active", i === idx);
    b.classList.toggle("done", completed[i]);
    b.disabled = !completed[i] && i > idx;
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function completeStage(idx, nextBtnId) {
  completed[idx] = true;
  stepButtons[idx].classList.add("done");
  stepButtons[idx].disabled = false;
  if (nextBtnId) document.getElementById(nextBtnId).classList.remove("hidden");
}

document.querySelectorAll("[data-back]").forEach((btn) => {
  btn.addEventListener("click", () => goToStage(Number(btn.dataset.back)));
});

// 1. Secret Code (1226)
let pin = "";
const dots = document.querySelectorAll("#pinDots span");
const codeFeedback = document.getElementById("codeFeedback");
const next0Btn = document.getElementById("next0");

function handleKeypadPress(k) {
  if (k === "clear") pin = "";
  else if (k === "back") pin = pin.slice(0, -1);
  else if (pin.length < 4) pin += k;

  dots.forEach((d, i) => d.classList.toggle("filled", i < pin.length));

  if (pin.length === 4) {
    if (pin === CONFIG.secretPin) {
      codeFeedback.textContent = "Unlocked. Moving to Stage 2...";
      codeFeedback.classList.add("ok");
      completeStage(0, "next0");
      setTimeout(() => {
        if (currentStage === 0) goToStage(1);
      }, 450);
    } else {
      codeFeedback.textContent = "Try again.";
      codeFeedback.classList.remove("ok");
      setTimeout(() => {
        pin = "";
        dots.forEach((d) => d.classList.remove("filled"));
      }, 450);
    }
  }
}

document.querySelectorAll(".keypad button").forEach((btn) => {
  let handledByPointer = false;
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    handledByPointer = true;
    handleKeypadPress(btn.dataset.key);
    setTimeout(() => {
      handledByPointer = false;
    }, 250);
  });
  btn.addEventListener("click", () => {
    if (!handledByPointer) handleKeypadPress(btn.dataset.key);
  });
});
next0Btn.addEventListener("click", () => goToStage(1));

// 2. Puzzle
const board = document.getElementById("puzzleBoard");
let order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
let sel = null;
function shufflePuzzle() {
  do {
    order = [...order].sort(() => Math.random() - 0.5);
  } while (order.every((v, i) => v === i));
  sel = null;
  renderPuzzle();
}
function renderPuzzle() {
  board.innerHTML = "";
  order.forEach((piece, pos) => {
    const tile = document.createElement("div");
    tile.className = "puzzle-tile" + (sel === pos ? " selected" : "");
    tile.style.backgroundImage = `url('${CONFIG.puzzleImage}')`;
    tile.style.backgroundPosition = `${(piece % 3) * 50}% ${Math.floor(piece / 3) * 50}%`;
    const num = document.createElement("span");
    num.className = "tile-num";
    num.textContent = piece + 1;
    tile.appendChild(num);
    tile.addEventListener("click", () => {
      if (sel === null) sel = pos;
      else if (sel === pos) sel = null;
      else {
        [order[sel], order[pos]] = [order[pos], order[sel]];
        sel = null;
        if (order.every((v, i) => v === i)) {
          const fb = document.getElementById("puzzleFeedback");
          fb.textContent = "Photo back together.";
          fb.classList.add("ok");
          completeStage(1, "next1");
        }
      }
      renderPuzzle();
    });
    board.appendChild(tile);
  });
}
document.getElementById("shufflePuzzleBtn").addEventListener("click", shufflePuzzle);
document.getElementById("previewPuzzleBtn").addEventListener("click", () => board.classList.toggle("show-hint"));
document.getElementById("next1").addEventListener("click", () => goToStage(2));
shufflePuzzle();

// 3. Little Question (BDO)
document.getElementById("questionForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const val = document.getElementById("questionInput").value.trim().toLowerCase();
  const fb = document.getElementById("questionFeedback");
  if (val === CONFIG.expectedAnswer) {
    fb.textContent = "Right on. BDO stays between us.";
    fb.classList.add("ok");
    completeStage(2, "next2");
  } else {
    fb.textContent = "Hint: three letters only we use.";
    fb.classList.remove("ok");
  }
});
document.getElementById("next2").addEventListener("click", () => goToStage(3));

// 4. Mini Game: Catch the Spark (10s)
const arena = document.getElementById("catchArena");
const startCatchBtn = document.getElementById("startCatchBtn");
let catchInterval = null;
let countdown = null;

startCatchBtn.addEventListener("click", () => {
  clearInterval(catchInterval);
  clearInterval(countdown);
  arena.innerHTML = "";
  let caught = 0;
  let timeLeft = 10;
  const scoreEl = document.getElementById("catchScore");
  const timerEl = document.getElementById("catchTimer");
  const fb = document.getElementById("catchFeedback");
  scoreEl.textContent = "Caught: 0 / 10";
  timerEl.textContent = "10s";

  countdown = setInterval(() => {
    timeLeft--;
    timerEl.textContent = `${timeLeft}s`;
    if (timeLeft <= 0 && caught < 10) {
      clearInterval(catchInterval);
      clearInterval(countdown);
      arena.innerHTML = "";
      arena.appendChild(startCatchBtn);
      fb.textContent = "Time up. Tap Start Game to try again.";
    }
  }, 1000);

  catchInterval = setInterval(() => {
    if (caught >= 10) return;
    const h = document.createElement("button");
    h.type = "button";
    h.className = "target-heart";
    h.textContent = "💗";
    h.style.left = `${10 + Math.random() * 78}%`;
    h.style.top = `${12 + Math.random() * 72}%`;
    h.addEventListener("click", () => {
      caught++;
      h.remove();
      scoreEl.textContent = `Caught: ${caught} / 10`;
      if (caught >= 10) {
        clearInterval(catchInterval);
        clearInterval(countdown);
        fb.textContent = "All 10 caught.";
        fb.classList.add("ok");
        completeStage(3, "next3");
      }
    });
    arena.appendChild(h);
    setTimeout(() => h.remove(), 1100);
  }, 440);
});
document.getElementById("next3").addEventListener("click", () => goToStage(4));

// 5. Mini Game: Memory Match (Photo Cards)
const memGrid = document.getElementById("memoryGrid");
const memDeck = [...CONFIG.memoryPhotos, ...CONFIG.memoryPhotos].sort(() => Math.random() - 0.5);
let flipped = [];
let matchedCount = 0;

function renderMemCardFace(card, item, showPhoto) {
  card.innerHTML = "";
  if (!showPhoto) {
    card.textContent = "✦";
    return;
  }
  const img = document.createElement("img");
  img.src = item.src;
  img.alt = "Our memory";
  img.onerror = () => {
    img.remove();
    card.textContent = item.fallback;
  };
  card.appendChild(img);
}

memDeck.forEach((item) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "mem-card";
  card.dataset.id = item.id;
  renderMemCardFace(card, item, false);

  card.addEventListener("click", () => {
    if (card.classList.contains("flipped") || card.classList.contains("matched") || flipped.length === 2) return;
    card.classList.add("flipped");
    renderMemCardFace(card, item, true);
    flipped.push(card);

    if (flipped.length === 2) {
      const [a, b] = flipped;
      if (a.dataset.id === b.dataset.id) {
        a.classList.add("matched");
        b.classList.add("matched");
        matchedCount++;
        flipped = [];
        if (matchedCount === CONFIG.memoryPhotos.length) {
          const fb = document.getElementById("memoryFeedback");
          fb.textContent = "Every pair matched.";
          fb.classList.add("ok");
          completeStage(4, "next4");
        }
      } else {
        setTimeout(() => {
          a.classList.remove("flipped");
          b.classList.remove("flipped");
          renderMemCardFace(a, item, false);
          renderMemCardFace(b, item, false);
          flipped = [];
        }, 650);
      }
    }
  });
  memGrid.appendChild(card);
});
document.getElementById("next4").addEventListener("click", () => goToStage(5));

// 6. Voice Message
const audio = document.getElementById("voiceAudio");
const cassette = document.getElementById("cassette");
const playBtn = document.getElementById("playVoiceBtn");
const voiceTime = document.getElementById("voiceTime");
const voiceFill = document.getElementById("voiceFill");
let demoTimer = null;
let demoSec = 0;
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

playBtn.addEventListener("click", () => {
  const fb = document.getElementById("voiceFeedback");
  if (audio.readyState > 0) {
    if (audio.paused) {
      audio.play();
      cassette.classList.add("playing");
      playBtn.textContent = "❚❚ Pause";
      fb.textContent = "Listening now.";
      fb.classList.add("ok");
      completeStage(5, "next5");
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
      fb.textContent = "Add audio/message.mp3 for your real voice clip.";
      fb.classList.add("ok");
      completeStage(5, "next5");
      demoTimer = setInterval(() => {
        demoSec = (demoSec + 1) % 31;
        voiceTime.textContent = `${fmt(demoSec)} / 0:30`;
        voiceFill.style.width = `${(demoSec / 30) * 100}%`;
      }, 1000);
    }
  }
});
audio.addEventListener("timeupdate", () => {
  const dur = audio.duration || 30;
  voiceTime.textContent = `${fmt(audio.currentTime)} / ${fmt(dur)}`;
  voiceFill.style.width = `${(audio.currentTime / dur) * 100}%`;
});
document.getElementById("next5").addEventListener("click", () => goToStage(6));

// 7. Year Two Map (Vietnam, Thailand, Korea)
document.querySelectorAll(".choice-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("picked"));
    btn.classList.add("picked");
    const fb = document.getElementById("pickFeedback");
    fb.textContent = `${btn.dataset.pick} is pinned for year two.`;
    fb.classList.add("ok");
    completeStage(6, "next6");
  });
});
document.getElementById("next6").addEventListener("click", () => goToStage(7));

// 8. First Kiss Question (January 5)
document.querySelectorAll(".quiz-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const fb = document.getElementById("quizFeedback");
    if (btn.dataset.ans === "right") {
      btn.classList.add("picked");
      fb.textContent = "January 5.";
      fb.classList.add("ok");
      completeStage(7, "next7");
    } else {
      fb.textContent = "Not quite, try again.";
      fb.classList.remove("ok");
    }
  });
});
document.getElementById("next7").addEventListener("click", () => goToStage(8));

// 9. Envelope Letter
const modal = document.getElementById("letterModal");
document.getElementById("openLetterBtn").addEventListener("click", () => {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  const fb = document.getElementById("messageFeedback");
  fb.textContent = "Letter opened.";
  fb.classList.add("ok");
  completeStage(8, "next8");
});
document.getElementById("closeLetterBtn").addEventListener("click", () => {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
});
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }
});
document.getElementById("next8").addEventListener("click", () => goToStage(9));

// 10. Hold to Charge + Cupid Releases Arrow at 100%
const holdBtn = document.getElementById("holdChargeBtn");
const chargeFill = document.getElementById("chargeFill");
const chargeLabel = document.getElementById("chargeLabel");
const cupidBow = document.getElementById("cupidBow");
const cupidArrow = document.getElementById("cupidArrow");
const targetHeart = document.getElementById("targetHeart");
let charge = 0;
let holdTimer = null;
let arrowReleased = false;

function startHold() {
  if (arrowReleased) return;
  clearInterval(holdTimer);
  cupidBow.classList.remove("released");
  cupidBow.classList.add("drawing");

  holdTimer = setInterval(() => {
    charge = Math.min(100, charge + 4);
    chargeFill.style.width = `${charge}%`;
    chargeLabel.textContent = `${charge}%`;

    if (charge >= 100 && !arrowReleased) {
      arrowReleased = true;
      clearInterval(holdTimer);
      cupidBow.classList.remove("drawing");
      cupidBow.classList.add("released");
      cupidArrow.classList.add("fired");
      targetHeart.classList.add("hit");
      targetHeart.textContent = "💖";

      const fb = document.getElementById("chargeFeedback");
      fb.textContent = "Cupid released the arrow right on target.";
      fb.classList.add("ok");
      completeStage(9, "next9");
    }
  }, 55);
}

function stopHold() {
  clearInterval(holdTimer);
  if (!arrowReleased) {
    cupidBow.classList.remove("drawing");
  }
}

holdBtn.addEventListener("pointerdown", startHold);
window.addEventListener("pointerup", stopHold);
window.addEventListener("pointercancel", stopHold);
document.getElementById("next9").addEventListener("click", () => goToStage(10));

// 11. Promise Card (Growth & Milestones)
const promises = [
  "Growing our patience on busy, heavy weeks",
  "Hitting our next travel stamp together",
  "Building stronger habits and shared savings",
  "Showing up with honesty when plans shift",
];
let pIdx = 0;
document.getElementById("drawPromiseBtn").addEventListener("click", () => {
  document.getElementById("promiseText").textContent = promises[pIdx % promises.length];
  pIdx++;
  const fb = document.getElementById("promiseFeedback");
  fb.textContent = "Milestone card kept.";
  fb.classList.add("ok");
  completeStage(10, "next10");
});
document.getElementById("next10").addEventListener("click", () => goToStage(11));

// 12. Prize Gacha (25% chance for 3 matching item emojis, weighted lower for CLN shoes & BLK)
const leverBtn = document.getElementById("leverBtn");
const slots = [
  document.getElementById("slot1"),
  document.getElementById("slot2"),
  document.getElementById("slot3"),
];
let tries = 0;
let spinning = false;

leverBtn.addEventListener("click", () => {
  if (spinning) return;
  spinning = true;
  tries++;
  document.getElementById("spinTries").textContent = `Tries: ${tries}`;
  leverBtn.classList.add("pulled");
  slots.forEach((s) => s.classList.add("spinning"));

  let ticks = 0;
  const iv = setInterval(() => {
    slots.forEach((s) => {
      s.textContent = CONFIG.prizes[Math.floor(Math.random() * CONFIG.prizes.length)].emoji;
    });
    ticks++;
    if (ticks >= 15) {
      clearInterval(iv);
      leverBtn.classList.remove("pulled");
      slots.forEach((s) => s.classList.remove("spinning"));

      const fb = document.getElementById("spinFeedback");
      const prize = pickWeightedPrize();

      if (Math.random() < CONFIG.jackpotChance) {
        slots.forEach((s) => (s.textContent = prize.emoji));
        fb.textContent = `Three ${prize.emoji} matched. Photobook unlocked.`;
        fb.classList.add("ok");
        completeStage(11);

        const imgEl = document.getElementById("prizeImg");
        if (prize.image) {
          imgEl.src = prize.image;
          imgEl.classList.remove("hidden");
          imgEl.onerror = () => imgEl.classList.add("hidden");
        }
        document.getElementById("prizeText").textContent = `Prize drawn: ${prize.emoji} ${prize.label}`;
        document.getElementById("giftLink").href = CONFIG.finalGiftUrl;
        document.getElementById("giftReveal").classList.remove("hidden");
      } else {
        const p1 = pickWeightedPrize().emoji;
        const p2 = pickWeightedPrize().emoji;
        let p3 = pickWeightedPrize().emoji;
        if (p1 === p2 && p2 === p3) {
          p3 = CONFIG.prizes.find((p) => p.emoji !== p1).emoji;
        }
        slots[0].textContent = p1;
        slots[1].textContent = p2;
        slots[2].textContent = p3;
        fb.textContent = "Not a triple match yet. Pull the lever again.";
        fb.classList.remove("ok");
      }
      spinning = false;
    }
  }, 85);
});
