// Game configuration and state variables
const GOAL_CANS = 20;        // Total items needed to collect
const START_TIME = 30;       // Starting time in seconds
let currentCans = 0;         // Current number of items collected
let gameActive = false;      // Tracks if game is currently running
let spawnInterval;          // Holds the interval for spawning items
let timerInterval;          // Holds the interval for the countdown timer
let timeLeft = START_TIME;  // Remaining time in seconds

function getRandomInt(max) {
  return Math.floor(Math.random() * max);
}

// Creates the 3x3 game grid where items will appear
function createGrid() {
  const grid = document.querySelector('.game-grid');
  grid.innerHTML = ''; // Clear any existing grid cells
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'grid-cell'; // Each cell represents a grid square
    grid.appendChild(cell);
  }
}

function updateScore() {
  document.getElementById('current-cans').textContent = currentCans;
}

function showScoreFeedback(amount) {
  const scoreElement = document.getElementById('current-cans');
  const feedbackElement = document.getElementById('score-feedback');

  if (scoreElement) {
    scoreElement.classList.remove('score-flash');
    scoreElement.classList.remove('score-penalty');
    void scoreElement.offsetWidth;

    if (amount > 0) {
      scoreElement.classList.add('score-flash');
      setTimeout(() => scoreElement.classList.remove('score-flash'), 300);
    } else {
      scoreElement.classList.add('score-penalty');
      setTimeout(() => scoreElement.classList.remove('score-penalty'), 300);
    }
  }

  if (feedbackElement) {
    feedbackElement.textContent = amount > 0 ? '+1' : '-1';
    feedbackElement.classList.add('show');
    feedbackElement.classList.remove('positive-feedback', 'negative-feedback');
    feedbackElement.classList.add(amount > 0 ? 'positive-feedback' : 'negative-feedback');
    setTimeout(() => {
      feedbackElement.classList.remove('show');
      feedbackElement.textContent = '';
    }, 400);
  }
}

function updateTimer() {
  document.getElementById('timer').textContent = timeLeft;
}

// Ensure the grid is created when the page loads
createGrid();
updateScore();
updateTimer();

// Spawns a new item in a random grid cell
function spawnWaterCan() {
  if (!gameActive) return; // Stop if the game is not active
  const cells = document.querySelectorAll('.grid-cell');

  // Clear all cells before spawning a new water can
  cells.forEach(cell => (cell.innerHTML = ''));

  // Select a random cell from the grid to place the water can
  const randomCell = cells[getRandomInt(cells.length)];
  const shouldSpawnDirtyDrop = getRandomInt(4) === 0;

  if (shouldSpawnDirtyDrop) {
    randomCell.innerHTML = `
      <div class="water-can-wrapper">
        <div class="dirty-water-drop" role="button" tabindex="0" aria-label="Avoid dirty water drop"></div>
      </div>
    `;
  } else {
    randomCell.innerHTML = `
      <div class="water-can-wrapper">
        <div class="water-can" role="button" tabindex="0" aria-label="Collect water can"></div>
      </div>
    `;
  }
}

function clearConfetti() {
  const container = document.getElementById('confetti-container');
  if (container) {
    container.innerHTML = '';
  }
}

function showConfetti() {
  const container = document.getElementById('confetti-container');
  if (!container) return;

  clearConfetti();

  const colors = ['#FFC907', '#2E9DF7', '#159A48', '#F16061', '#FF902A'];
  for (let i = 0; i < 24; i += 1) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 300}px`);
    piece.style.animationDelay = `${Math.random() * 0.15}s`;
    container.appendChild(piece);
  }

  setTimeout(clearConfetti, 1400);
}

function resetGame() {
  endGame();
  clearConfetti();
  currentCans = 0;
  timeLeft = START_TIME;
  updateScore();
  updateTimer();

  const achievement = document.getElementById('achievements');
  if (achievement) {
    achievement.textContent = '';
  }

  const feedbackElement = document.getElementById('score-feedback');
  if (feedbackElement) {
    feedbackElement.textContent = '';
    feedbackElement.classList.remove('show');
  }

  createGrid();
}

// Initializes and starts a new game
function startGame() {
  if (gameActive) return; // Prevent starting a new game if one is already active
  gameActive = true;
  currentCans = 0;
  timeLeft = START_TIME;
  updateScore();
  updateTimer();
  const feedbackElement = document.getElementById('score-feedback');
  if (feedbackElement) {
    feedbackElement.textContent = '';
    feedbackElement.classList.remove('show');
  }
  const achievement = document.getElementById('achievements');
  if (achievement) {
    achievement.textContent = '';
  }
  clearConfetti();
  createGrid(); // Set up the game grid
  spawnWaterCan();
  spawnInterval = setInterval(spawnWaterCan, 1000); // Spawn water cans every second
  timerInterval = setInterval(() => {
    timeLeft -= 1;
    updateTimer();

    if (timeLeft <= 0) {
      endGame();
      const timeAchievement = document.getElementById('achievements');
      if (timeAchievement) {
        timeAchievement.textContent = 'Time is up!';
      }
    }
  }, 1000);
}

function endGame() {
  gameActive = false; // Mark the game as inactive
  clearInterval(spawnInterval); // Stop spawning water cans
  clearInterval(timerInterval); // Stop the countdown timer
}

function handleWaterCanClick(event) {
  const clickedItem = event.target.closest('.water-can, .dirty-water-drop, .water-can-wrapper');
  if (!gameActive || !clickedItem) return;

  const isDirtyDrop = clickedItem.classList.contains('dirty-water-drop');

  if (isDirtyDrop) {
    currentCans = Math.max(0, currentCans - 1);
    updateScore();
    showScoreFeedback(-1);
  } else {
    currentCans += 1;
    updateScore();
    showScoreFeedback(1);
  }

  if (currentCans >= GOAL_CANS) {
    endGame();
    showConfetti();
    const achievement = document.getElementById('achievements');
    if (achievement) {
      achievement.textContent = 'You Win!';
    }
    return;
  }

  spawnWaterCan();
}

// Set up click handlers for the game controls
document.getElementById('start-game').addEventListener('click', startGame);
document.getElementById('reset-game').addEventListener('click', resetGame);
document.querySelector('.game-grid').addEventListener('click', handleWaterCanClick);
