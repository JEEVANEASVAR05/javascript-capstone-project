// Rotation [x, y] that brings each face (1-6) to the front
const TURNS = [[0,0], [-90,0], [0,-90], [0,90], [90,0], [0,180]];
let mode = new URLSearchParams(location.search).get('mode') === '2' ? 2 : 1;
let busy = false, spins = 0, audio;
let session = load('dv_game', { count: 0, high: 0, recent: [] });
let soundOn = load('dv_sound', true);

// Sounds are synthesised, so no audio files are needed
function beep(freq, delay = 0, length = 0.08) {
  if (!soundOn) return;
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + delay;
  osc.type = 'triangle';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.15, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + length);
}

function confetti() {
  for (let i = 0; i < 90; i++) {
    const bit = document.createElement('span');
    bit.className = 'confetti';
    bit.style.left = Math.random() * 100 + 'vw';
    bit.style.background = ['#9B5CFF', '#398BFF', '#35E6D0', '#FFD166'][i % 4];
    bit.style.animationDelay = Math.random() * 0.6 + 's';
    document.body.append(bit);
    setTimeout(() => bit.remove(), 3300);
  }
}

function render() {
  $('#count').textContent = session.count;
  $('#high').textContent = session.high || '–';
  $('#recent').innerHTML = session.recent.map(r => `<li>${r}</li>`).join('') || '<li>No rolls yet. Roll the dice!</li>';
  $('#sound').textContent = soundOn ? 'Sound: on' : 'Sound: off';
}

function setMode(next) {
  mode = next;
  $('#d2').style.display = mode === 2 ? '' : 'none';
  document.querySelectorAll('.mode').forEach(b => b.classList.toggle('on', +b.dataset.mode === mode));
  $('#help').textContent = mode === 1
    ? 'Single Dice: roll one die for 1 to 6 points. Roll a six to celebrate.'
    : 'Double Dice: roll two dice and add them. Roll a total of 12 to celebrate.';
  $('#result').textContent = 'Press Roll Dice to start.';
}

const lock = on => {
  busy = on;
  document.querySelectorAll('#roll, #reset, .mode').forEach(b => b.disabled = on);
};

function roll() {
  if (busy) return;
  lock(true);
  spins++;
  const dice = Array.from({ length: mode }, () => Math.floor(Math.random() * 6) + 1);
  dice.forEach((value, i) => {
    const [x, y] = TURNS[value - 1];
    $(`#d${i + 1} .cube`).style.transform = `rotateX(${x + 720 * spins}deg) rotateY(${y + 720 * spins}deg)`;
  });
  $('#result').textContent = 'Rolling…';
  for (let i = 0; i < 8; i++) beep(180 + Math.random() * 200, i * 0.13);

  // Reveal and record only after the 1.4s animation ends
  setTimeout(() => {
    const total = dice.reduce((a, b) => a + b);
    const special = total === mode * 6;
    $('#result').textContent = (mode === 2 ? `${dice[0]} + ${dice[1]} = ${total}` : `You rolled ${total}`) + (special ? ' 🎉' : '');
    session.count++;
    session.high = Math.max(session.high, total);
    session.recent = [mode === 2 ? `${dice.join(' + ')} = ${total}` : total, ...session.recent].slice(0, 10);
    store('dv_game', session);
    store('dv_rolls', [...load('dv_rolls', []), { d: dice, t: total, at: Date.now() }]);
    render();
    if (special) { confetti(); [523, 659, 784, 1047].forEach((f, i) => beep(f, i * 0.12, 0.25)); }
    else beep(440, 0, 0.2);
    lock(false);
  }, 1450);
}

$('#roll').addEventListener('click', roll);
document.querySelectorAll('.mode').forEach(b => b.addEventListener('click', () => setMode(+b.dataset.mode)));
$('#sound').addEventListener('click', () => { soundOn = !soundOn; store('dv_sound', soundOn); render(); });
$('#reset').addEventListener('click', () => {
  if (!confirm('Reset this game? Your statistics and leaderboard are kept.')) return;
  session = { count: 0, high: 0, recent: [] };
  store('dv_game', session);
  setMode(mode);
  render();
});
setMode(mode);
render();
