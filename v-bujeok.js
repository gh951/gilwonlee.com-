/* 부적 문양 — 모자란 오행 · 지금의 해·달 · 방위로 봉인값을 만들고, 그 값으로 문양을 그린다 (같은 입력 = 같은 문양) */
(function () {
  'use strict';
  var A = ASTRO, S = SAJU, esc = GW.esc;
  var HAN = ['木', '火', '土', '金', '水'], OHN = ['목', '화', '토', '금', '수'];
  var TRI_OF = { 0: [1, 0, 0], 1: [1, 0, 1], 2: [0, 0, 0], 3: [1, 1, 1], 4: [0, 1, 0] }; /* 목=진 화=리 토=곤 금=건 수=감 */
  var DIRS = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
  var OH_DIR = { 0: '동', 1: '남', 2: '남서', 3: '서', 4: '북' };
  function svg(hex, oh, termName, phase) {
    var R = GW.rng(hex), W = 300, H = 480, ink = '#b71c1c';
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:300px;display:block;margin:0 auto">';
    s += '<rect width="' + W + '" height="' + H + '" fill="#f3d36b"/><rect x="12" y="12" width="' + (W - 24) + '" height="' + (H - 24) + '" fill="none" stroke="' + ink + '" stroke-width="4"/>';
    s += '<rect x="20" y="20" width="' + (W - 40) + '" height="' + (H - 40) + '" fill="none" stroke="' + ink + '" stroke-width="1.5"/>';
    s += '<text x="150" y="96" font-size="64" text-anchor="middle" fill="' + ink + '" font-family="serif" font-weight="700">' + HAN[oh] + '</text>';
    var t = TRI_OF[oh];
    for (var i = 0; i < 3; i++) {
      var y = 170 - i * 22;
      s += t[i] ? '<rect x="95" y="' + y + '" width="110" height="12" fill="' + ink + '"/>' : '<rect x="95" y="' + y + '" width="48" height="12" fill="' + ink + '"/><rect x="157" y="' + y + '" width="48" height="12" fill="' + ink + '"/>';
    }
    /* 봉인값으로 그리는 획 — 위에서 아래로 흐르는 한 줄기 */
    var x = 150, y0 = 200, d = 'M' + x + ' ' + y0;
    for (var k = 0; k < 14; k++) {
      var nx = 60 + R() * 180, ny = y0 + (k + 1) * 14 + R() * 6;
      var cx = (x + nx) / 2 + (R() - 0.5) * 80;
      d += ' Q' + cx.toFixed(1) + ' ' + (ny - 7).toFixed(1) + ' ' + nx.toFixed(1) + ' ' + ny.toFixed(1); x = nx;
    }
    s += '<path d="' + d + '" fill="none" stroke="' + ink + '" stroke-width="5" stroke-linecap="round"/>';
    var nDots = 3 + Math.floor(R() * 4);
    for (var j = 0; j < nDots; j++) s += '<circle cx="' + (70 + R() * 160).toFixed(1) + '" cy="' + (210 + R() * 180).toFixed(1) + '" r="' + (4 + R() * 5).toFixed(1) + '" fill="' + ink + '"/>';
    /* 달 위상 원 */
    var r = 16, cx2 = 150, cy2 = 420, ill = phase;
    s += '<circle cx="' + cx2 + '" cy="' + cy2 + '" r="' + r + '" fill="none" stroke="' + ink + '" stroke-width="2"/>';
    s += '<circle cx="' + cx2 + '" cy="' + cy2 + '" r="' + (r * ill).toFixed(1) + '" fill="' + ink + '"/>';
    s += '<text x="150" y="458" font-size="11" text-anchor="middle" fill="' + ink + '" font-family="monospace">' + hex.slice(0, 12).toUpperCase() + ' · ' + termName + '</text>';
    return s + '</svg>';
  }
  function mount(box, c) {
    var r = c.r, jd = A.jdFromDate(new Date()), sl = A.sunLon(jd), ph = A.moonPhase(jd);
    var opts = r.lack.map(function (i) { return '<option value="' + i + '">' + OHN[i] + '(' + HAN[i] + ') — ' + OH_DIR[i] + '쪽</option>'; }).join('');
    box.innerHTML = '<div class="card"><label class="f">채울 오행</label><select id="bjOh">' + opts + '</select>' +
      '<p class="note">사주에서 모자란 오행만 보여 줍니다. 문양은 이 오행 · 오늘 절기 · 달 위상 · 생년월일로 만든 봉인값에서 그려지며, 같은 날 같은 사람은 같은 문양을 받습니다.</p>' +
      '<button class="btn wide" id="bjGo" type="button">문양 만들기</button></div><div id="bjOut"></div>';
    function go() {
      var oh = +box.querySelector('#bjOh').value, term = A.termOf(sl);
      var input = { b: [c.p.y, c.p.m, c.p.d, c.p.tk ? c.p.hh : -1], oh: oh, term: term, moon: Math.round(ph.frac * 30), day: new Date().toISOString().slice(0, 10) };
      GW.seal(input).then(function (hex) {
        var out = box.querySelector('#bjOut'); if (!out) return;
        var art = svg(hex, oh, term, ph.illum);
        out.innerHTML = '<div class="card">' + art + '<p class="note" style="text-align:center">' + OHN[oh] + ' 기운 · ' + OH_DIR[oh] + '쪽 벽이나 책상 ' + OH_DIR[oh] + '쪽에 두는 문양입니다.<br>봉인 번호 ' + hex.slice(0, 12).toUpperCase() + '</p>' +
          '<a class="btn ghost wide" style="display:block;text-align:center;text-decoration:none;margin-top:8px" download="bujeok-' + hex.slice(0, 8) + '.svg" href="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art) + '">그림 파일로 받기 (SVG)</a></div>';
      });
    }
    box.querySelector('#bjGo').onclick = go;
    return null;
  }
  GW.views.bujeok = { mount: mount };
})();
