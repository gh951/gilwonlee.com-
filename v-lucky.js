/* 행운 번호 — 추첨통(1~45 공) + 지휘자(역학 규칙). 씨앗 = 출생 정보 + 누른 순간의 해·달·지자기 값의 봉인 */
(function () {
  'use strict';
  var A = ASTRO, esc = GW.esc;
  var OHN = ['목', '화', '토', '금', '수'], COLOR = ['#2e7d32', '#c62828', '#a16207', '#64748b', '#1e3a8a'];
  /* 하도 수: 1·6 수, 2·7 화, 3·8 목, 4·9 금, 5·0 토 — 끝자리로 오행 */
  function ohOf(n) { return [2, 4, 1, 0, 3, 2, 4, 1, 0, 3][n % 10]; }
  function root(n) { while (n > 9) { n = String(n).split('').reduce(function (a, b) { return a + (+b); }, 0); } return n; }
  function draw(R, rule) {
    var urn = [], picked = [], log = [];
    for (var i = 1; i <= 45; i++) urn.push(i);
    var tries = 0;
    while (picked.length < 6 && tries < 600) {
      tries++;
      var k = Math.floor(R() * urn.length), n = urn[k];
      var v = rule(picked, n, tries);
      if (v.ok) { picked.push(n); urn.splice(k, 1); log.push(n + ': ' + v.why); }
    }
    return { nums: picked.sort(function (a, b) { return a - b; }), log: log };
  }
  function mount(box, c) {
    var r = c.r, need = r.lack, most = r.most, life = r.lifeNum > 9 ? root(r.lifeNum) : r.lifeNum;
    box.innerHTML = '<div class="card"><p>통 안의 공 45개를 굴리고, 지휘자가 역학 규칙으로 고릅니다.</p><ul class="note" style="padding-left:18px;margin:6px 0">' +
      '<li>모자란 오행(' + need.map(function (i) { return OHN[i]; }).join('·') + ')의 수를 2개 이상 (하도 끝자리)</li>' +
      '<li>많은 오행(' + most.map(function (i) { return OHN[i]; }).join('·') + ')의 수는 2개까지</li>' +
      '<li>생명수 ' + life + '로 줄어드는 수를 1개</li></ul>' +
      '<button class="btn wide" id="lkGo" type="button">공 굴리기</button></div><div id="lkOut"></div>' +
      '<p class="warn">어떤 방법으로 뽑아도 6/45 1등 확률은 8,145,060분의 1로 같습니다. 재미로만 보시고 무리한 구매는 하지 마세요.</p>';
    box.querySelector('#lkGo').onclick = function () {
      var jd = A.jdFromDate(new Date());
      GW.space().then(function (sp) {
        var kp = sp.kp && sp.kp.trust > 0 ? sp.kp.v : null;
        var seed = { b: [c.p.y, c.p.m, c.p.d, c.p.tk ? c.p.hh : -1], sun: A.sunLon(jd).toFixed(4), moon: A.moonLon(jd).toFixed(4), kp: kp, t: Date.now() };
        return GW.seal(seed).then(function (hex) { return { hex: hex, kp: kp }; });
      }).then(function (o) {
        var R = GW.rng(o.hex), sets = [];
        for (var s = 0; s < 5; s++) {
          sets.push(draw(R, function (p, n, tries) {
            var left = 6 - p.length, oh = ohOf(n);
            var needHave = p.filter(function (x) { return need.indexOf(ohOf(x)) >= 0; }).length;
            var mostHave = p.filter(function (x) { return most.indexOf(ohOf(x)) >= 0; }).length;
            var lifeHave = p.filter(function (x) { return root(x) === life; }).length;
            if (tries > 400) return { ok: true, why: '규칙을 다 채우지 못해 그대로 받음' };
            if (most.indexOf(oh) >= 0 && need.indexOf(oh) < 0 && mostHave >= 2) return { ok: false };
            var needLeft = Math.max(0, 2 - needHave), lifeLeft = lifeHave ? 0 : 1;
            var isNeed = need.indexOf(oh) >= 0, isLife = root(n) === life && !lifeHave;
            if (left <= needLeft + lifeLeft && !isNeed && !isLife) return { ok: false };
            return { ok: true, why: isNeed ? '모자란 ' + OHN[oh] : isLife ? '생명수 ' + life : OHN[oh] + ' 통과' };
          }));
        }
        var out = box.querySelector('#lkOut'); if (!out) return;
        out.innerHTML = sets.map(function (st, i) {
          return '<div class="card"><b>' + (i + 1) + '번째</b><div class="balls" style="margin-top:6px">' + st.nums.map(function (n) { return '<span class="ball" style="background:' + COLOR[ohOf(n)] + '">' + n + '</span>'; }).join('') + '</div></div>';
        }).join('') + '<p class="note">공 색 = 하도 오행. 봉인 번호 ' + o.hex.slice(0, 12).toUpperCase() + (o.kp != null ? ' · 누른 순간 Kp ' + o.kp.toFixed(1) : ' · Kp 받지 못함') + '</p>';
      });
    };
    return null;
  }
  GW.views.lucky = { mount: mount };
})();
