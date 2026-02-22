const notes = [
  { note: "C4", key: "A", freq: 261.63, type: "white" },
  { note: "C#4", key: "W", freq: 277.18, type: "black", offset: 48 },
  { note: "D4", key: "S", freq: 293.66, type: "white" },
  { note: "D#4", key: "E", freq: 311.13, type: "black", offset: 122 },
  { note: "E4", key: "D", freq: 329.63, type: "white" },
  { note: "F4", key: "F", freq: 349.23, type: "white" },
  { note: "F#4", key: "T", freq: 369.99, type: "black", offset: 270 },
  { note: "G4", key: "G", freq: 392.0, type: "white" },
  { note: "G#4", key: "Y", freq: 415.3, type: "black", offset: 344 },
  { note: "A4", key: "H", freq: 440.0, type: "white" },
  { note: "A#4", key: "U", freq: 466.16, type: "black", offset: 418 },
  { note: "B4", key: "J", freq: 493.88, type: "white" },
  { note: "C5", key: "K", freq: 523.25, type: "white" },
];

const keyboardEl = document.getElementById("keyboard");
const tempo = document.getElementById("tempo");
const tempoValue = document.getElementById("tempoValue");
const startBtn = document.getElementById("startBtn");
const replayBtn = document.getElementById("replayBtn");
const hintBtn = document.getElementById("hintBtn");
const coachText = document.getElementById("coachText");
const historyEl = document.getElementById("history");
const levelEl = document.getElementById("level");
const streakEl = document.getElementById("streak");
const scoreEl = document.getElementById("score");

let audio;
let currentPattern = [];
let playerInput = [];
let level = 1;
let streak = 0;
let score = 0;
let acceptingInput = false;

const keyMap = new Map();

function initAudio() {
  if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
}

function playTone(freq, duration = 0.34) {
  initAudio();
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.value = 0.001;
  osc.connect(gain);
  gain.connect(audio.destination);
  const now = audio.currentTime;
  gain.gain.exponentialRampToValueAtTime(0.25, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function flashKey(note, className = "active") {
  const el = keyMap.get(note);
  if (!el) return;
  el.classList.add(className);
  setTimeout(() => el.classList.remove(className), 220);
}

function renderKeyboard() {
  keyboardEl.innerHTML = "";
  let whiteIndex = 0;
  notes.forEach((n) => {
    const key = document.createElement("button");
    key.className = `key ${n.type}`;
    key.dataset.note = n.note;
    key.textContent = `${n.note}\n${n.key}`;
    key.title = `${n.note} (${n.key})`;
    if (n.type === "black") key.style.left = `${n.offset}px`;
    if (n.type === "white") whiteIndex += 1;

    key.addEventListener("click", () => handleNote(n.note));
    keyboardEl.appendChild(key);
    keyMap.set(n.note, key);
  });
  keyboardEl.style.width = `${7 * 74}px`;
}

function samplePattern(length) {
  const pool = notes.filter((n) => n.note !== "C5");
  return Array.from({ length }, () => pool[Math.floor(Math.random() * pool.length)].note);
}

function tempoMs() {
  return Math.round((60 / Number(tempo.value)) * 1000);
}

async function playPattern(pattern) {
  acceptingInput = false;
  coachText.textContent = "Listen closely...";
  for (const note of pattern) {
    const n = notes.find((x) => x.note === note);
    playTone(n.freq);
    flashKey(note);
    await new Promise((r) => setTimeout(r, tempoMs()));
  }
  acceptingInput = true;
  coachText.innerHTML = "Your turn. Repeat the pattern!";
}

function updateStats() {
  levelEl.textContent = String(level);
  streakEl.textContent = String(streak);
  scoreEl.textContent = String(score);
}

function addHistory(text) {
  const li = document.createElement("li");
  li.textContent = text;
  historyEl.prepend(li);
}

function nextRound() {
  const length = Math.min(3 + level, 8);
  currentPattern = samplePattern(length);
  playerInput = [];
  replayBtn.disabled = false;
  hintBtn.disabled = false;
  addHistory(`Level ${level}: ${length}-note challenge generated.`);
  playPattern(currentPattern);
}

function handleSuccess() {
  streak += 1;
  score += level * 100;
  level += 1;
  updateStats();
  coachText.innerHTML = "🔥 Nailed it! Next level loading...";
  addHistory(`Perfect! Advanced to level ${level}.`);
  setTimeout(nextRound, 900);
}

function handleFailure() {
  flashKey(currentPattern[playerInput.length - 1], "wrong");
  streak = 0;
  score = Math.max(0, score - 50);
  updateStats();
  coachText.innerHTML = `❌ Oops — expected <strong>${currentPattern[playerInput.length - 1]}</strong>. Hit Replay and try again.`;
  addHistory(`Missed note at position ${playerInput.length}.`);
  acceptingInput = false;
}

function handleNote(note) {
  const noteData = notes.find((n) => n.note === note);
  playTone(noteData.freq, 0.22);
  flashKey(note);

  if (!acceptingInput) return;
  playerInput.push(note);
  const index = playerInput.length - 1;

  if (playerInput[index] === currentPattern[index]) {
    flashKey(note, "correct");
    if (playerInput.length === currentPattern.length) {
      acceptingInput = false;
      handleSuccess();
    }
  } else {
    handleFailure();
  }
}

function beginLesson() {
  level = 1;
  streak = 0;
  score = 0;
  updateStats();
  historyEl.innerHTML = "";
  addHistory("New lesson started.");
  startBtn.textContent = "Restart Lesson";
  nextRound();
}

tempo.addEventListener("input", () => {
  tempoValue.textContent = tempo.value;
});

startBtn.addEventListener("click", beginLesson);
replayBtn.addEventListener("click", () => playPattern(currentPattern));
hintBtn.addEventListener("click", () => {
  if (!currentPattern.length) return;
  const hint = currentPattern.slice(0, Math.min(3, currentPattern.length)).join(" • ");
  coachText.innerHTML = `Hint: starts with <strong>${hint}</strong>`;
  addHistory("Hint requested.");
});

document.addEventListener("keydown", (e) => {
  const n = notes.find((item) => item.key.toLowerCase() === e.key.toLowerCase());
  if (n) {
    e.preventDefault();
    handleNote(n.note);
  }
});

renderKeyboard();
updateStats();
