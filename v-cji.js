/* 천지인 — 하늘(지금의 간지)·땅(오운육기로 읽은 실측 날씨)·사람(사주·8기류)을 같은 오행 다섯 칸에 놓고 맞춰 본다 */
(function () {
  'use strict';
  var S = SAJU, esc = GW.esc;
  var OHN = ['목', '화', '토', '금', '수'], COLOR = ['#2e7d32', '#c62828', '#a16207', '#64748b', '#1e3a8a'];
  var KIRYU_OH = { '하늘': 1, '바람': 0, '불꽃': 1, '태산': 2, '대지': 2, '무쇠': 3, '샘물': 4, '심해': 4 };
  function clip(x) { return Math.max(0, Math.min(1, x)); }
  function norm(v) { var s = v.reduce(function (a, b) { return a + b; }, 0); return s > 0 ? v.map(function (x) { return x / s; }) : null; }
  /* 오운육기: 風(목)·熱(화)·濕(토)·燥(금)·寒(수) — 실측값에서 읽음 */
  function sixQi(w) {
    return [clip((w.wind - 8) / 20), clip((w.temp - 22) / 10), clip((w.hum - 60) / 30), clip((50 - w.hum) / 30), clip((10 - w.temp) / 15)];
  }
  function bars(v, label) {
    if (!v) return '<p class="note">' + label + '</p>';
    var h = '<div class="bars">';
    v.forEach(function (x, i) { h += '<div class="b"><span class="t' + i + '">' + OHN[i] + '</span><div class="tr"><i style="width:' + Math.round(x * 100) + '%;background:' + COLOR[i] + '"></i></div><span>' + Math.round(x * 100) + '%</span></div>'; });
    return h + '</div>';
  }
  function mount(box, c) {
    var r = c.r, nowR = S.now(c.here.lon);
    var sky = [0, 0, 0, 0, 0];
    nowR.pillars.forEach(function (x) { sky[S.GAN_OH[x.s]]++; sky[S.JI_OH[x.b]]++; });
    sky = norm(sky);
    var man = r.cnt.slice();
    if (c.p.kiryu && KIRYU_OH[c.p.kiryu] != null) man[KIRYU_OH[c.p.kiryu]] += 1;
    var manN = norm(man);
    /* 필요한 오행: 평균보다 모자란 만큼 */
    var avg = man.reduce(function (a, b) { return a + b; }, 0) / 5;
    var need = man.map(function (x) { return Math.max(0, avg - x); });
    var needN = norm(need) || [0.2, 0.2, 0.2, 0.2, 0.2];
    var h = '<div class="card"><b>天 하늘</b> <span class="src">지금 이 순간의 연·월·일·시 간지</span>' + bars(sky) + '</div>' +
      '<div class="card"><b>地 땅</b> <span class="src">' + esc(c.here.name) + ' 실측 날씨 → 오운육기(風熱濕燥寒)</span><div id="cjEarth"><p class="note">날씨 받는 중…</p></div></div>' +
      '<div class="card"><b>人 사람</b> <span class="src">사주 오행' + (c.p.kiryu ? ' + 8기류 ' + esc(c.p.kiryu) : '') + '</span>' + bars(manN) +
      '<p class="note">채우면 좋은 오행: <b>' + needN.map(function (x, i) { return x > 0.05 ? OHN[i] : null; }).filter(Boolean).join(', ') + '</b></p></div>' +
      '<div class="card" id="cjSum"><b>合 조화</b><p class="note">계산 중…</p></div>';
    box.innerHTML = h;
    var alive = true;
    function sum(earth) {
      /* 조화 = 하늘·땅이 내게 모자란 오행을 채워 주는 정도. 나를 생해 주는 오행(상생)은 절반으로 셈 */
      var supply = [0, 0, 0, 0, 0], parts = [sky];
      if (earth) parts.push(earth);
      parts.forEach(function (v) { v.forEach(function (x, i) { supply[i] += x / parts.length; }); });
      var score = 0;
      for (var i = 0; i < 5; i++) { score += needN[i] * (supply[i] + 0.5 * supply[(i + 4) % 5]); }
      var best = 0;   /* 한 오행으로만 가득 찬 하늘·땅 가운데 가장 잘 맞는 경우 = 100 */
      for (var j = 0; j < 5; j++) { best = Math.max(best, needN[j] + 0.5 * needN[(j + 1) % 5]); }
      var pct = Math.round(Math.min(1, score / best) * 100);
      var e = document.getElementById('cjSum'); if (!e) return;
      e.innerHTML = '<b>合 조화</b><div class="big">' + pct + '<span style="font-size:18px">/100</span></div>' +
        '<p class="note">하늘' + (earth ? '과 땅' : '만(땅은 미측정)') + '이 지금 내게 모자란 오행을 얼마나 채워 주는지 잰 값입니다. 모자란 오행이 그대로 오면 1, 그것을 낳는 오행(상생)이 오면 0.5로 셉니다. 가장 잘 맞는 하늘·땅일 때가 100입니다. 측정하지 못한 축은 숫자를 지어내지 않고 뺍니다.</p>';
    }
    GW.weather(c.here.lat, c.here.lon).then(function (w) {
      if (!alive) return; var e = document.getElementById('cjEarth'); if (!e) return;
      if (!(w.trust > 0)) { e.innerHTML = '<p class="note">날씨를 받지 못해 땅은 「미측정」으로 둡니다.</p>'; sum(null); return; }
      var q = sixQi(w), qn = norm(q);
      e.innerHTML = '<p class="note">기온 ' + w.temp + '°C · 습도 ' + w.hum + '% · 기압 ' + Math.round(w.pres) + ' hPa · 바람 ' + w.wind + ' km/h ' + (w.trust >= 1 ? '<span class="tag">실측 · 신선</span>' : '<span class="tag off">실측 · 오래됨</span>') + '</p>' +
        (qn ? bars(qn) : '<p class="note">風·熱·濕·燥·寒 어느 쪽으로도 치우치지 않은 고른 날씨입니다(평기).</p>');
      sum(qn ? qn.map(function (x) { return x * w.trust + 0.2 * (1 - w.trust); }) : null);
    });
    return function () { alive = false; };
  }
  GW.views.cji = { mount: mount };
})();
