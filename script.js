const SEEDS = {
  fast: { cost: 5, growTime: 10000, reward: 12 },
  slow: { cost: 25, growTime: 30000, reward: 50 }
};

const NUM_PLOTS = 6;
const GOAL_COINS = 100;
const TOTAL_TIME = 40000;

let coins = 30;
let selectedSeedType = null;
let plots = [];
let timerInterval = null;
let timeLeft = TOTAL_TIME;
let gameOver = false;

const coinsSpan = document.getElementById('coins');
const timerSpan = document.getElementById('timer');
const fieldDiv = document.getElementById('field');
const shopOptions = document.querySelectorAll('.seed-option');
const overlay = document.getElementById('message-overlay');
const messageText = document.getElementById('message-text');
const btnRestart = document.getElementById('btn-restart');

function initGame() {
  coins = 30;
  selectedSeedType = null;
  timeLeft = TOTAL_TIME;
  gameOver = false;
  coinsSpan.textContent = coins;
  timerSpan.textContent = formatTime(timeLeft);
  overlay.classList.add('hidden');
  messageText.textContent = '';
  fieldDiv.innerHTML = '';
  plots = [];

  for (let i = 0; i < NUM_PLOTS; i++) {
    const plot = document.createElement('div');
    plot.classList.add('plot');
    plot.dataset.index = i;
    plot.addEventListener('click', () => onPlotClick(plot));
    fieldDiv.appendChild(plot);
    plots.push({ el: plot, planted: false, timeoutId: null });
  }

  shopOptions.forEach(opt => {
    opt.classList.remove('selected');
    opt.addEventListener('click', () => selectSeed(opt));
  });

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(tickTimer, 1000);
}

function selectSeed(optEl) {
  if (gameOver) return;
  shopOptions.forEach(o => o.classList.remove('selected'));
  optEl.classList.add('selected');
  selectedSeedType = optEl.dataset.seed;
}

function onPlotClick(plotEl) {
  if (gameOver) return;
  const idx = plotEl.dataset.index;
  const plot = plots[idx];
  if (!selectedSeedType || plot.planted) return;

  const seed = SEEDS[selectedSeedType];
  if (coins < seed.cost) {
    alert('No tienes suficientes monedas');
    return;
  }

  coins -= seed.cost;
  updateCoinsDisplay();
  plot.planted = true;

  const plantEl = document.createElement('div');
  plantEl.classList.add('plant');
  plotEl.appendChild(plantEl);
  showFloatingText(plotEl, '🌱 Plantado');

  // Etapas de crecimiento
  setTimeout(() => plantEl.classList.add('stage-1'), seed.growTime / 3);
  setTimeout(() => plantEl.classList.add('stage-2'), (seed.growTime * 2) / 3);
  setTimeout(() => {
    plantEl.classList.add('stage-3');

    // Mostrar "🌾 ¡Lista!"
// Emoji aleatorio de vegetales
const emojis = ['🥬', '🥕', '🌽', '🥦', '🍆', '🍅', '🧄', '🧅'];
const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];

const readyText = document.createElement('div');
readyText.classList.add('ready-text');
readyText.textContent = `${randomEmoji} ¡Lista!`;
plotEl.appendChild(readyText);
 plotEl.appendChild(readyText);
    setTimeout(() => readyText.remove(), 3000);

    // Click para cosechar
    plotEl.addEventListener('click', () => {
      if (!plot.planted) return;
      coins += seed.reward;
      updateCoinsDisplay();
      showFloatingText(plotEl, `+${seed.reward} 💰`);
      plot.planted = false;
      plantEl.remove();
      checkWin();
    }, { once: true });

  }, seed.growTime);
}

function showFloatingText(container, text) {
  const float = document.createElement('div');
  float.classList.add('floating-text');
  float.textContent = text;
  container.appendChild(float);
  setTimeout(() => float.remove(), 1000);
}

function updateCoinsDisplay() {
  coinsSpan.textContent = coins;
}

function tickTimer() {
  if (gameOver) return;
  timeLeft -= 1000;
  if (timeLeft < 0) timeLeft = 0;
  timerSpan.textContent = formatTime(timeLeft);
  if (timeLeft <= 0) endGame(false);
}

function formatTime(ms) {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function checkWin() {
  if (coins >= GOAL_COINS) endGame(true);
}

function endGame(win) {
  gameOver = true;
  clearInterval(timerInterval);
  overlay.classList.remove('hidden');
  messageText.textContent = win
    ? '🎉 Felicidades, ganaste. La palabra secreta es "de"'
    : '⏰ Se acabó el tiempo. Lo siento, no lo lograste.';
}

btnRestart.addEventListener('click', initGame);
initGame();