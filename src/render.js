/* Results block renderer: shared by build.cjs (pre-render) and app.js (year switch, language switch). */
function escHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

function renderResults(year, dict, results) {
  var yr = results[year];
  var t = dict.results;
  if (!yr) {
    return '<div class="res-empty" role="status"><p class="res-empty-t">' + escHtml(t.soon) + '</p><p class="res-empty-s">' + escHtml(t.soonSub) + '</p></div>';
  }
  var html = '<div class="stats">';
  yr.counters.forEach(function (c) {
    var it = t.items[c.key] || { label: c.key };
    html += '<div class="stat" data-reveal><div class="stat-num" data-count="' + escHtml(c.value) + '">' + escHtml(c.value) + '</div>' +
      '<p class="stat-label">' + escHtml(it.label) + '</p>' +
      (it.note ? '<p class="stat-note">' + escHtml(it.note) + '</p>' : '') + '</div>';
  });
  html += '</div>';
  if (yr.highlight) {
    var h = t.highlights[yr.highlight.key];
    html += '<div class="feat" data-reveal><div class="feat-num">' + escHtml(yr.highlight.value) + '</div><div class="feat-body">' +
      '<span class="feat-badge"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>' + escHtml(h.badge) + '</span>' +
      '<p class="feat-text">' + escHtml(h.text) + '</p></div></div>';
  }
  return html;
}

if (typeof module !== 'undefined') module.exports = { escHtml: escHtml, renderResults: renderResults };
