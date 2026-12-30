function render() {
  const best = bestScore();
  $('#best').textContent = best ? `Your best score: ${best}` : 'Play a round first, then save your best score here.';
  const body = $('#board');
  body.textContent = '';
  const list = load('dv_board', []).sort((a, b) => b.score - a.score);
  list.forEach((p, i) => {
    const row = body.insertRow();
    // textContent keeps typed names from being read as HTML
    [i + 1, p.name, p.score, p.date].forEach(v => row.insertCell().textContent = v);
  });
  if (!list.length) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = 4;
    cell.textContent = 'No saved scores yet.';
  }
}
$('#save').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#name').value.trim(), score = bestScore();
  if (!name || !score) {
    $('#msg').textContent = score ? 'Enter your name.' : 'Roll the dice before saving a score.';
    return;
  }
  const list = load('dv_board', []);
  const old = list.find(p => p.name.toLowerCase() === name.toLowerCase());
  const date = new Date().toLocaleDateString();
  if (!old) list.push({ name, score, date });
  else if (score > old.score) Object.assign(old, { score, date });
  store('dv_board', list);
  $('#msg').textContent = old && score <= old.score ? 'Your saved score is already this high.' : 'Score saved.';
  render();
});
$('#wipe').addEventListener('click', () => {
  if (!confirm('Clear the whole leaderboard?')) return;
  store('dv_board', []);
  $('#msg').textContent = 'Leaderboard cleared.';
  render();
});
window.addEventListener('pageshow', render);
