// IT英語フレーズ辞典: 音声の再生と、一覧の絞り込み・検索だけ。文面は HTML に入っている。
(function () {
  var playing = null, button = null;
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.play');
    if (!b) return;
    if (playing) { playing.pause(); button.classList.remove('on'); }
    if (button === b && playing) { playing = button = null; return; }
    playing = new Audio(b.getAttribute('data-src'));
    button = b;
    b.classList.add('on');
    playing.onended = playing.onerror = function () { b.classList.remove('on'); playing = button = null; };
    playing.play();
  });

  function norm(s) { return s.toLowerCase().normalize('NFKC'); }
  var none = document.getElementById('none');

  // コースのページ: 並んでいる行をそのまま絞り込む
  var filter = document.getElementById('filter'), rows = document.getElementById('rows');
  if (filter && rows) {
    var items = [].slice.call(rows.children);
    filter.addEventListener('input', function () {
      var q = norm(filter.value.trim()), shown = 0;
      items.forEach(function (li) {
        var hit = !q || norm(li.textContent).indexOf(q) >= 0;
        li.hidden = !hit;
        if (hit) shown++;
      });
      none.hidden = shown > 0;
      rows.hidden = shown === 0;
    });
  }

  // 入口のページ: 全フレーズの索引から探す
  var q = document.getElementById('q'), hits = document.getElementById('hits');
  if (q && hits) {
    var index = null;
    function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
    function show() {
      var w = norm(q.value.trim());
      if (!w || !index) { hits.hidden = true; none.hidden = true; return; }
      var found = index.filter(function (x) { return norm(x.p + ' ' + x.t).indexOf(w) >= 0; }).slice(0, 30);
      hits.innerHTML = found.map(function (x) {
        return '<li><a href="' + x.u + '"><span lang="en">' + esc(x.p) + '</span><small>' + esc(x.t) + '</small></a></li>';
      }).join('');
      hits.hidden = found.length === 0;
      none.hidden = found.length > 0;
    }
    q.addEventListener('input', function () {
      if (index) return show();
      fetch('assets/index.json').then(function (r) { return r.json(); }).then(function (j) { index = j; show(); });
    });
  }
})();
