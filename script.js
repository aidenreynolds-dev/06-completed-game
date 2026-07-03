// -------------------------
// Difficulty Settings
// -------------------------

const DIFFICULTY_SETTINGS = {
  easy: {
    time: 45,
    goal: 15
  },
  normal: {
    time: 30,
    goal: 20
  },
  hard: {
    time: 20,
    goal: 25
  }
};

let currentDifficulty = "normal";
let goalCans = DIFFICULTY_SETTINGS[currentDifficulty].goal;
let startTime = DIFFICULTY_SETTINGS[currentDifficulty].time;

const milestoneMessages = [
  { count: 5, message: "Great Start!" },
  { count: 10, message: "Halfway There!" },
  { count: 15, message: "Almost Done!" },
  { count: 18, message: "Keep Going!" }
];

const collectSound = new Audio("sounds/collect.mp3");
collectSound.volume = 0.4;

// -------------------------
// Game Variables
// -------------------------

let currentCans = 0;
let gameActive = false;
let spawnInterval;
let timerInterval;
let timeLeft = startTime;

// -------------------------
// Random Number
// -------------------------

function getRandomInt(max) {
  return Math.floor(Math.random() * max);
}

// -------------------------
// Difficulty
// -------------------------

function applyDifficultySettings() {

  const selector = document.getElementById("difficulty-selector");

  currentDifficulty = selector.value;

  goalCans = DIFFICULTY_SETTINGS[currentDifficulty].goal;
  startTime = DIFFICULTY_SETTINGS[currentDifficulty].time;

  if (!gameActive) {

    timeLeft = startTime;

    updateTimer();

    document.querySelector(".game-instructions").textContent =
      `Collect ${goalCans} water cans before time runs out!`;

  }

}

// -------------------------
// Grid
// -------------------------

function createGrid() {

  const grid = document.querySelector(".game-grid");

  grid.innerHTML = "";

  for (let i = 0; i < 9; i++) {

    const cell = document.createElement("div");

    cell.className = "grid-cell";

    grid.appendChild(cell);

  }

}

// -------------------------
// Score
// -------------------------

function updateScore() {

  document.getElementById("current-cans").textContent = currentCans;

}

function showMilestoneMessage() {

  const achievement = document.getElementById("achievements");
  const milestone = milestoneMessages.find(item => item.count === currentCans);

  if (achievement && milestone) {
    achievement.textContent = milestone.message;
  }

}

function showScoreFeedback(amount) {

  const score = document.getElementById("current-cans");
  const feedback = document.getElementById("score-feedback");

  score.classList.remove("score-flash");
  score.classList.remove("score-penalty");

  void score.offsetWidth;

  if (amount > 0) {

    score.classList.add("score-flash");

    feedback.textContent = "+1";
    feedback.className = "score-feedback show positive-feedback";

  } else {

    score.classList.add("score-penalty");

    feedback.textContent = "-1";
    feedback.className = "score-feedback show negative-feedback";

  }

  setTimeout(() => {

    score.classList.remove("score-flash");
    score.classList.remove("score-penalty");

    feedback.textContent = "";
    feedback.classList.remove("show");

  }, 400);

}

// -------------------------
// Timer
// -------------------------

function updateTimer() {

  document.getElementById("timer").textContent = timeLeft;

}

// -------------------------
// Initial Setup
// -------------------------

createGrid();
applyDifficultySettings();
updateScore();
updateTimer();

// -------------------------
// Spawn Items
// -------------------------

function spawnWaterCan() {

  if (!gameActive) return;

  const cells = document.querySelectorAll(".grid-cell");

  cells.forEach(cell => {

    cell.innerHTML = "";

  });

  const randomCell = cells[getRandomInt(cells.length)];

  const dirty = getRandomInt(4) === 0;

  if (dirty) {

    randomCell.innerHTML = `
      <div class="water-can-wrapper">
        <div class="dirty-water-drop"></div>
      </div>
    `;

  } else {

    randomCell.innerHTML = `
      <div class="water-can-wrapper">
        <div class="water-can"></div>
      </div>
    `;

  }

}

// -------------------------
// Confetti
// -------------------------

function clearConfetti() {

  document.getElementById("confetti-container").innerHTML = "";

}

function showConfetti() {

  clearConfetti();

  const container = document.getElementById("confetti-container");

  const colors = [
    "#FFC907",
    "#2E9DF7",
    "#159A48",
    "#F16061",
    "#FF902A"
  ];

  for (let i = 0; i < 24; i++) {

    const piece = document.createElement("div");

    piece.className = "confetti-piece";

    piece.style.left = Math.random() * 100 + "%";

    piece.style.backgroundColor = colors[i % colors.length];

    piece.style.setProperty(
      "--drift",
      (Math.random() - 0.5) * 300 + "px"
    );

    piece.style.animationDelay = Math.random() * 0.15 + "s";

    container.appendChild(piece);

  }

  setTimeout(clearConfetti, 1400);

}

// -------------------------
// Reset
// -------------------------

function resetGame() {

  endGame();

  clearConfetti();

  applyDifficultySettings();

  currentCans = 0;

  timeLeft = startTime;

  updateScore();
  updateTimer();

  document.getElementById("achievements").textContent = "";
  document.getElementById("score-feedback").textContent = "";

  createGrid();

  document.getElementById("difficulty-selector").disabled = false;

}

// -------------------------
// Start Game
// -------------------------

function startGame() {

  if (gameActive) return;

  applyDifficultySettings();

  gameActive = true;

  document.getElementById("difficulty-selector").disabled = true;

  currentCans = 0;

  timeLeft = startTime;

  updateScore();
  updateTimer();

  document.getElementById("achievements").textContent = "";

  clearConfetti();

  createGrid();

  spawnWaterCan();

  spawnInterval = setInterval(spawnWaterCan, 1000);

  timerInterval = setInterval(() => {

    timeLeft--;

    updateTimer();

    if (timeLeft <= 0) {

      endGame();

      document.getElementById("achievements").textContent =
        "Time's up! Try again!";

    }

  }, 1000);

}
// -------------------------
// End Game
// -------------------------

function endGame() {

  gameActive = false;

  clearInterval(spawnInterval);
  clearInterval(timerInterval);

  document.getElementById("difficulty-selector").disabled = false;

}

// -------------------------
// Handle Clicks
// -------------------------

function handleWaterCanClick(event) {

  if (!gameActive) return;

  const waterCan = event.target.closest(".water-can");
  const dirtyDrop = event.target.closest(".dirty-water-drop");

  // If the user didn't click a game item
  if (!waterCan && !dirtyDrop) return;

  // Remove the clicked item immediately
  const cell = event.target.closest(".grid-cell");

  if (cell) {
    cell.innerHTML = "";
  }

  // Dirty water loses a point
  if (dirtyDrop) {

    currentCans = Math.max(0, currentCans - 1);

    updateScore();

    showScoreFeedback(-1);

  }

  // Clean water gains a point
  if (waterCan) {

    currentCans++;

    updateScore();

    showScoreFeedback(1);

    showMilestoneMessage();

    collectSound.currentTime = 0;
    collectSound.play();

  }

  // Check for win
  if (currentCans >= goalCans) {

    endGame();

    showConfetti();

    document.getElementById("achievements").textContent =
      "You helped bring clean water to a community!";

    return;

  }

  // Spawn another item
  spawnWaterCan();

}

// -------------------------
// Button Events
// -------------------------

document
  .getElementById("start-game")
  .addEventListener("click", startGame);

document
  .getElementById("reset-game")
  .addEventListener("click", resetGame);

document
  .getElementById("difficulty-selector")
  .addEventListener("change", applyDifficultySettings);

document
  .querySelector(".game-grid")
  .addEventListener("click", handleWaterCanClick);