// Shared helpers used by every page
const $ = s => document.querySelector(s);

// Safe localStorage wrappers
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

// Highest total ever recorded in the roll history (0 if none)
const bestScore = () => load('dv_rolls', []).reduce((m, r) => Math.max(m, r.t), 0);

// Theme toggle
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $('#theme').textContent = theme === 'light' ? 'Dark theme' : 'Light theme';
  store('dv_theme', theme);
}
setTheme(load('dv_theme', 'dark'));
$('#theme').addEventListener('click', () =>
  setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'));

// Mobile menu
$('#menu').addEventListener('click', () =>
  $('#menu').setAttribute('aria-expanded', $('#links').classList.toggle('open')));

// Build six-faced CSS cubes. Pip positions are cells 0-8 of a 3x3 grid.
const PIPS = [[4], [2,6], [2,4,6], [0,2,6,8], [0,2,4,6,8], [0,2,3,5,6,8]];
const PLACES = ['', 'rotateX(90deg)', 'rotateY(90deg)', 'rotateY(-90deg)', 'rotateX(-90deg)', 'rotateY(180deg)'];
document.querySelectorAll('[data-die]').forEach(die => {
  const faces = PIPS.map((pips, n) => {
    const cells = pips.map(c => `<i style="grid-area:${Math.floor(c / 3) + 1}/${c % 3 + 1}"></i>`).join('');
    return `<div class="face" style="transform:${PLACES[n]} translateZ(calc(var(--size) / 2))">${cells}</div>`;
  }).join('');
  die.innerHTML = `<div class="cube">${faces}</div>`;
});
