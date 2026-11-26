/* 사주 · 오행 */
(function () {
  'use strict';
  var S = SAJU, esc = GW.esc;
  var DAY = [
    '큰 나무 — 곧게 뻗어 나가는 힘', '풀과 덩굴 — 부드럽게 휘어 살아남는 힘', '해 — 밝게 비추고 드러내는 힘', '촛불 — 가까이 따뜻하게 밝히는 힘',
    '큰 산 — 묵직하게 버티는 힘', '논밭 — 받아들여 기르는 힘', '쇠와 바위 — 단단히 결단하는 힘', '보석 — 다듬어 빛내는 힘',
    '큰 물 — 넓게 흘러 담는 힘', '비와 이슬 — 스며들어 적시는 힘'
  ];
  var OHN = ['木 목', '火 화', '土 토', '金 금', '水 수'];
  var COLOR = ['#2e7d32', '#c62828', '#a16207', '#64748b', '#1e3a8a'];
  var GEN = [1, 2, 3, 4, 0];   /* 상생: 목→화→토→금→수→목 */
  function mount(box, c) {
    var r = c.r, p = c.p;
    var cols = ['시', '일', '월', '연'], map = {};
    r.pillars.forEach(function (x) { map[x.k] = x; });
    var h = '<div class="card"><div class="pillars">';
    cols.forEach(function (k) { h += '<div class="h">' + k + '주</div>'; });
    cols.forEach(function (k) {
      var x = map[k];
      h += x ? '<div class="c oh' + S.GAN_OH[x.s] + '">' + S.GAN_H[x.s] + '<small>' + S.GAN[x.s] + ' ' + S.OH[S.GAN_OH[x.s]] + '</small></div>' : '<div class="c" style="background:#e2e8f0;color:#64748b">?<small>모름</small></div>';
    });
    cols.forEach(function (k) {
      var x = map[k];
      h += x ? '<div class="c oh' + S.JI_OH[x.b] + '">' + S.JI_H[x.b] + '<small>' + S.JI[x.b] + ' ' + S.OH[S.JI_OH[x.b]] + '</small></div>' : '<div class="c" style="background:#e2e8f0;color:#64748b">?<small>모름</small></div>';
    });
    h += '</div>';
    r.warn.forEach(function (w) { h += '<p class="warn">' + esc(w) + '</p>'; });
    var tst = r.tst, tstS = ('0' + tst.getUTCHours()).slice(-2) + ':' + ('0' + tst.getUTCMinutes()).slice(-2);
    h += '<p class="note" style="margin-top:10px">' + (p.tk ? '진태양시 ' + tstS + ' (출생지 경도 ' + p.lon.toFixed(2) + '° · 균시차 ' + r.eot.toFixed(1) + '분 · 표준시 UTC+' + (r.tz / 60) + (p.dst ? ' · 서머타임 −1시간' : '') + ')' : '시각을 몰라 시주를 뺐습니다.') +
      '<br>음력 ' + r.lunar.y + '년 ' + (r.lunar.leap ? '윤' : '') + r.lunar.m + '월 ' + r.lunar.d + '일 · ' + esc(r.tti) + '띠</p></div>';

    var tot = r.cnt.reduce(function (a, b) { return a + b; }, 0);
    h += '<div class="card"><b>오행 분포</b> <span class="note">(' + tot + '글자)</span><div class="bars">';
    r.cnt.forEach(function (n, i) { h += '<div class="b"><span class="t' + i + '">' + OHN[i].split(' ')[1] + '</span><div class="tr"><i style="width:' + (n / tot * 100) + '%;background:' + COLOR[i] + '"></i></div><span>' + n + '</span></div>'; });
    h += '</div><p class="note">부족: <b>' + r.lack.map(function (i) { return OHN[i]; }).join(', ') + '</b> · 많음: <b>' + r.most.map(function (i) { return OHN[i]; }).join(', ') + '</b></p></div>';

    var dg = r.dayGan, de = S.GAN_OH[dg];
    var helper = (de + 4) % 5; /* 나를 생해 주는 오행 */
    h += '<div class="card"><b>일간 ' + S.GAN_H[dg] + ' ' + S.GAN[dg] + S.OH[de] + '</b> <span class="tag">' + S.GAN_YY[dg] + '</span><p style="margin:6px 0 0">' + DAY[dg] + '</p>' +
      '<p class="note">나를 돕는 오행 ' + OHN[helper] + ' · 내가 돕는 오행 ' + OHN[GEN[de]] + '</p></div>';

    h += '<div class="card"><b>계산 기록 봉인</b><p class="seal" id="sjSeal">…</p><p class="note">같은 입력이면 언제나 같은 결과와 같은 봉인 번호가 나옵니다.</p></div>';
    box.innerHTML = h;
    GW.seal({ y: p.y, m: p.m, d: p.d, hh: p.hh, mm: p.mm, tk: p.tk, lon: p.lon, dst: p.dst, v: 1 }).then(function (s) {
      var e = document.getElementById('sjSeal'); if (e) e.textContent = s.slice(0, 32);
    });
    return null;
  }
  GW.views.saju = { mount: mount };
})();
