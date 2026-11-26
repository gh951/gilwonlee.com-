/* 오늘의 하늘 — 위성 실측(NOAA SWPC) + 천문 계산(해·달·행성) */
(function () {
  'use strict';
  var A = ASTRO, S = SAJU, esc = GW.esc;
  var PN = { mercury: '수성', venus: '금성', mars: '화성', jupiter: '목성', saturn: '토성', uranus: '천왕성', neptune: '해왕성' };
  function phaseName(f) {
    var n = ['삭(새달)', '초승달', '상현달', '차오르는 달', '보름달', '기우는 달', '하현달', '그믐달'];
    return n[Math.floor(((f + 1 / 16) % 1) * 8)];
  }
  function trustTag(t) { return t >= 1 ? '<span class="tag">실측 · 신선</span>' : t > 0 ? '<span class="tag off">실측 · 오래됨</span>' : '<span class="tag off">받지 못함</span>'; }
  function kpWord(k) { return k == null ? '—' : k < 3 ? '고요' : k < 5 ? '조금 흔들림' : k < 7 ? '지자기 폭풍' : '강한 폭풍'; }
  function mount(box, c) {
    var jd = A.jdFromDate(new Date()), sl = A.sunLon(jd), ph = A.moonPhase(jd), ml = A.moonLon(jd), pl = A.planets(jd);
    var nowR = S.now(c.here.lon), L = A.lunar(jd);
    var P = nowR.pillars.map(function (x) { return S.GAN[x.s] + S.JI[x.b] + x.k; }).join(' · ');
    var h = '<div class="card"><b>우주 기상</b> <span class="src">NOAA SWPC · DSCOVR 위성 실시간</span><div id="spBox"><p class="note">받는 중…</p></div></div>';
    h += '<div class="card"><b>해와 달</b> <span class="src">천문 계산값</span><table class="t">' +
      '<tr><td>해 황경</td><td>' + sl.toFixed(2) + '° · 절기 <b>' + A.termOf(sl) + '</b> 구간</td></tr>' +
      '<tr><td>달</td><td>' + phaseName(ph.frac) + ' · 밝기 ' + Math.round(ph.illum * 100) + '% · 황경 ' + ml.toFixed(1) + '° (' + S.ZOD[Math.floor(ml / 30)] + ')</td></tr>' +
      '<tr><td>음력</td><td>' + L.y + '년 ' + (L.leap ? '윤' : '') + L.m + '월 ' + L.d + '일</td></tr>' +
      '<tr><td>지금 간지</td><td>' + P + '</td></tr></table></div>';
    h += '<div class="card"><b>행성</b> <span class="src">천문 계산값 · JPL 근사 궤도요소(1800~2050)</span><table class="t"><tr><th>행성</th><th>황경</th><th>별자리</th><th></th></tr>';
    A.PLANETS.forEach(function (n) {
      var x = pl[n]; h += '<tr><td>' + PN[n] + '</td><td>' + x.lon.toFixed(1) + '°</td><td>' + S.ZOD[Math.floor(x.lon / 30)] + '</td><td>' + (x.retro ? '<span class="tag off">역행</span>' : '') + '</td></tr>';
    });
    var retro = A.PLANETS.filter(function (n) { return pl[n].retro; }).length;
    h += '</table><p class="note">지금 역행 중인 행성 ' + retro + '개. 계산 오차는 행성 0.2° 이내, 해 0.01°, 달 0.3° 안팎입니다.</p></div>';
    box.innerHTML = h;
    var alive = true;
    GW.space().then(function (sp) {
      if (!alive) return; var e = document.getElementById('spBox'); if (!e) return;
      var k = sp.kp || {}, w = sp.wind || {};
      e.innerHTML = '<table class="t"><tr><td>지자기 Kp</td><td><span class="big" style="font-size:28px">' + (k.v != null && k.trust > 0 ? k.v.toFixed(1) : '—') + '</span> ' + (k.trust > 0 ? kpWord(k.v) : '') + '</td><td>' + trustTag(k.trust || 0) + '</td></tr>' +
        '<tr><td>태양풍</td><td>' + (w.trust > 0 ? Math.round(w.speed) + ' km/s · 밀도 ' + (w.dens != null ? w.dens.toFixed(1) : '—') + ' /cm³' : '—') + '</td><td>' + trustTag(w.trust || 0) + '</td></tr></table>' +
        '<p class="note">' + (k.t ? '관측 시각 ' + esc(k.t) + ' UTC. ' : '') + '받지 못한 값은 숫자를 지어내지 않고 비워 둡니다.</p>';
    });
    return function () { alive = false; };
  }
  GW.views.sky = { mount: mount };
})();
