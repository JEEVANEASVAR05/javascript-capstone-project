// Every figure is calculated from the saved roll history
function render() {
  const rolls = load('dv_rolls', []);
  const faces = rolls.flatMap(r => r.d);
  const doubles = rolls.filter(r => r.d.length === 2);
  const any = faces.length > 0;
  const tiles = {
    'Total rolls': rolls.length,
    'Highest die': any ? faces.reduce((a, b) => Math.max(a, b)) : '–',
    'Lowest die': any ? faces.reduce((a, b) => Math.min(a, b)) : '–',
    'Average die value': any ? (faces.reduce((a, b) => a + b) / faces.length).toFixed(2) : '–',
    'Double dice rolls': doubles.length,
    'Highest double total': doubles.reduce((m, r) => Math.max(m, r.t), 0) || '–'
  };
  $('#tiles').innerHTML = Object.entries(tiles).map(([k, v]) => `<div class="card">${k}<b>${v}</b></div>`).join('');

  const counts = [1,2,3,4,5,6].map(n => faces.filter(f => f === n).length);
  const max = Math.max(1, ...counts);
  $('#chart').innerHTML = any
    ? counts.map((c, i) => `<div class="row"><span>${i + 1}</span><div class="track"><div class="fill" style="width:${c / max * 100}%"></div></div><span>${c}</span></div>`).join('')
    : '<p>No data yet. <a href="game.html">Roll some dice</a> to fill this chart.</p>';

  $('#history').innerHTML = rolls.slice(-20).reverse()
    .map(r => `<li>${r.d.length === 2 ? 'Double' : 'Single'}: ${r.d.join(' + ')}${r.d.length === 2 ? ' = ' + r.t : ''} (${new Date(r.at).toLocaleString()})</li>`)
    .join('') || '<li>Your roll history is empty.</li>';
}
$('#clear').addEventListener('click', () => {
  if (!confirm('Delete all statistics and roll history?')) return;
  store('dv_rolls', []);
  render();
});
window.addEventListener('storage', render); // live update from another tab
window.addEventListener('pageshow', render);
