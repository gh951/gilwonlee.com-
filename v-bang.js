/* 방위 · 나경 — 폰 나침반(자북) → 편각 보정(진북) → 24산 · 8방위 오행 · 내게 필요한 방위 */
(function () {
  'use strict';
  var esc = GW.esc;
  var SAN = ['자', '계', '축', '간', '인', '갑', '묘', '을', '진', '손', '사', '병', '오', '정', '미', '곤', '신(申)', '경', '유', '신(辛)', '술', '건', '해', '임'];
  var DIR8 = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
  var DIR8_OH = [4, 2, 0, 0, 1, 2, 3, 3];        /* 후천팔괘: 감·간·진·손·리·곤·태·건 */
  var GUA8 = ['감(坎)', '간(艮)', '진(震)', '손(巽)', '리(離)', '곤(坤)', '태(兌)', '건(乾)'];
  var OHN = ['목', '화', '토', '금', '수'];
  var OH_DIR = { 0: '동 · 남동', 1: '남', 2: '북동 · 남서', 3: '서 · 북서', 4: '북' };
  /* 한반도 자기 편각 근사 (서편, 도) — 위도에 따라 약 −7.3°(제주) ~ −9.2°(서울) */
  function declination(lat, lon) {
    if (lat < 33 || lat > 39 || lon < 124 || lon > 132) return null;
    return -(8.0 + 0.45 * (lat - 35));
  }
  function mount(box, c) {
    var dec = declination(c.here.lat, c.here.lon);
    var need = c.r.lack;
    var h = '<div class="card" style="text-align:center"><svg viewBox="-110 -110 220 220" width="240" height="240" aria-label="나침반"><g id="bgRose"></g><polygon points="0,-96 7,-80 -7,-80" fill="#c62828"/></svg>' +
      '<div class="big" id="bgDeg">—</div><div id="bgName" class="note">나침반을 켜 주세요</div>' +
      '<button class="btn" id="bgStart" type="button" style="margin-top:8px">나침반 켜기</button>' +
      '<div style="margin-top:12px"><input type="range" id="bgSlide" min="0" max="359" value="0" style="width:100%"><p class="note">나침반이 없는 기기는 막대로 방향을 고르세요.</p></div></div>' +
      '<div class="card"><b>내게 필요한 방위</b><p>사주에서 모자란 오행: <b>' + need.map(function (i) { return OHN[i]; }).join(', ') + '</b> → <b>' + need.map(function (i) { return OH_DIR[i]; }).join(' / ') + '</b></p>' +
      '<p class="note">책상·침대 머리·자주 앉는 자리를 이 방향으로 두는 것이 풍수의 오행 보완 방법입니다.</p></div>' +
      '<div class="card"><b>보정</b><p class="note" id="bgCor">' + (dec != null ? '자기 편각 ' + dec.toFixed(1) + '° (한반도 근사)를 더해 진북 기준으로 바꿉니다.' : '이 위치는 편각 표가 없어 자북 그대로 보여 줍니다.') + '</p><p class="note" id="bgKp">지자기 상태 확인 중…</p></div>';
    box.innerHTML = h;
    var rose = box.querySelector('#bgRose'), g = '';
    for (var i = 0; i < 24; i++) {
      var a = i * 15 * Math.PI / 180, x = Math.sin(a) * 84, y = -Math.cos(a) * 84;
      g += '<text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" font-size="9" text-anchor="middle" fill="#134e4a">' + SAN[i].charAt(0) + '</text>';
      var x2 = Math.sin(a) * 100, y2 = -Math.cos(a) * 100, x3 = Math.sin(a) * 94, y3 = -Math.cos(a) * 94;
      g += '<line x1="' + x3.toFixed(1) + '" y1="' + y3.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#99c9c1"/>';
    }
    g += '<circle r="100" fill="none" stroke="#0d9488"/><circle r="70" fill="none" stroke="#ccebe6"/>';
    for (var k = 0; k < 8; k++) { var b = k * 45 * Math.PI / 180; g += '<text x="' + (Math.sin(b) * 52).toFixed(1) + '" y="' + (-Math.cos(b) * 52 + 4).toFixed(1) + '" font-size="10" text-anchor="middle" fill="#3f6f6a">' + DIR8[k] + '</text>'; }
    rose.innerHTML = g;
    var kp = null, acc = null, alive = true;
    GW.space().then(function (sp) {
      if (!alive) return; kp = sp.kp && sp.kp.trust > 0 ? sp.kp.v : null;
      var e = box.querySelector('#bgKp'); if (!e) return;
      e.textContent = kp == null ? '지자기 Kp를 받지 못했습니다.' : (kp >= 5 ? '지금 지자기 폭풍(Kp ' + kp.toFixed(1) + ')입니다. 나침반이 흔들릴 수 있어 잠시 뒤 다시 재는 것이 좋습니다.' : '지자기 고요(Kp ' + kp.toFixed(1) + ') — 나침반을 믿을 만합니다.');
    });
    function show(mag) {
      var tru = (mag + (dec || 0) + 360) % 360;
      rose.setAttribute('transform', 'rotate(' + (-tru) + ')');
      var s = Math.floor(((tru + 7.5) % 360) / 15), d = Math.floor(((tru + 22.5) % 360) / 45);
      box.querySelector('#bgDeg').textContent = Math.round(tru) + '°';
      var oh = DIR8_OH[d], good = need.indexOf(oh) >= 0;
      box.querySelector('#bgName').innerHTML = '바라보는 쪽: <b>' + SAN[s] + '산</b> · ' + DIR8[d] + ' · ' + GUA8[d] + ' · 오행 <b class="t' + oh + '">' + OHN[oh] + '</b>' + (good ? ' <span class="tag">내게 필요한 방위</span>' : '') +
        (acc != null && acc > 25 ? '<br><span style="color:#b45309">센서 정확도 낮음(±' + Math.round(acc) + '°) — 8자로 폰을 돌려 보정하세요</span>' : '');
    }
    function onOri(e) {
      var hd = null;
      if (e.webkitCompassHeading != null) { hd = e.webkitCompassHeading; acc = e.webkitCompassAccuracy; }
      else if (e.absolute && e.alpha != null) hd = (360 - e.alpha) % 360;
      if (hd != null) show(hd);
    }
    var evName = ('ondeviceorientationabsolute' in window) ? 'deviceorientationabsolute' : 'deviceorientation';
    box.querySelector('#bgStart').onclick = function () {
      var go = function () { window.addEventListener(evName, onOri, true); box.querySelector('#bgStart').style.display = 'none'; };
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission().then(function (s) { if (s === 'granted') go(); }).catch(function () {});
      } else go();
    };
    box.querySelector('#bgSlide').oninput = function (e) { show(+e.target.value - (dec || 0)); };
    show(0 - (dec || 0));
    return function () { alive = false; window.removeEventListener(evName, onOri, true); };
  }
  GW.views.bang = { mount: mount };
})();
