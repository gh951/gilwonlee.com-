/* 사주·여러 역학 계산 엔진 — 모두 기기 안 계산 (천문 엔진 ASTRO 사용) */
(function (G) {
  'use strict';
  var A = G.ASTRO;
  var GAN = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var GAN_H = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var JI = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var JI_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var TTI = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var OH = ['목', '화', '토', '금', '수'];
  var GAN_OH = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var JI_OH = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var GAN_YY = ['양', '음', '양', '음', '양', '음', '양', '음', '양', '음'];

  function jdn(y, m, d) { /* 그레고리력 날짜 → 율리우스 일번호 */
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }
  /* 1954-03-21 ~ 1961-08-09 한국 표준시 UTC+8:30 */
  function krOffsetMin(y, m, d) {
    var n = jdn(y, m, d);
    if (n >= jdn(1954, 3, 21) && n < jdn(1961, 8, 10)) return 510;
    return 540;
  }

  /* p = {y,m,d,hh,mm,timeKnown,tzMin,lon,dst} */
  function calc(p) {
    var tz = (p.tzMin == null) ? krOffsetMin(p.y, p.m, p.d) : p.tzMin;
    var hh = p.timeKnown ? p.hh : 12, mi = p.timeKnown ? p.mm : 0;
    var utcMs = Date.UTC(p.y, p.m - 1, p.d, hh, mi) - (tz + (p.dst ? 60 : 0)) * 60000;
    var jd = A.jdFromDate(new Date(utcMs));
    var eot = A.eqTime(jd);
    var tstMs = utcMs + (p.lon * 4 + eot) * 60000;          /* 진태양시 */
    var tst = new Date(tstMs);
    var tH = tst.getUTCHours() + tst.getUTCMinutes() / 60;
    var warn = [];

    /* 연주 — 입춘(해 황경 315°) 기준 */
    var lichun = A.sunAt(315, A.jdFromDate(new Date(Date.UTC(p.y, 1, 4))));
    var yy = jd < lichun ? p.y - 1 : p.y;
    var ys = ((yy - 4) % 10 + 10) % 10, yb = ((yy - 4) % 12 + 12) % 12;
    /* 월주 — 절(해 황경 315°부터 30°마다) */
    var lon = A.sunLon(jd);
    var mi0 = Math.floor(A.n360(lon - 315) / 30);
    var mb = (2 + mi0) % 12, ms = ((ys % 5) * 2 + 2 + mi0) % 10;
    var jeol = 315 + mi0 * 30, jeolNext = jeol + 30;
    var dj = Math.min(A.n360(lon - jeol), A.n360(jeolNext - lon)) / 0.9856 * 1440;
    if (dj < 60) warn.push('절기가 바뀌는 때와 ' + Math.round(dj) + '분 차이 — 월주(연주)가 바뀔 수 있음');
    /* 일주 — 진태양시 23시부터 다음 날 */
    var dd = new Date(Date.UTC(tst.getUTCFullYear(), tst.getUTCMonth(), tst.getUTCDate()));
    var dayAdj = (p.timeKnown && tH >= 23) ? 1 : 0;
    var dn = jdn(dd.getUTCFullYear(), dd.getUTCMonth() + 1, dd.getUTCDate()) + dayAdj;
    var di = ((dn + 49) % 60 + 60) % 60, ds = di % 10, db = di % 12;
    /* 시주 */
    var hs = null, hb = null;
    if (p.timeKnown) {
      hb = Math.floor((tH + 1) / 2) % 12;
      hs = ((ds % 5) * 2 + hb) % 10;
      var edge = Math.abs(((tH + 1) % 2) - 0) * 60, edge2 = (2 - ((tH + 1) % 2)) * 60;
      var nearest = Math.min(edge, edge2);
      if (nearest < 10) warn.push('시(時)가 바뀌는 때와 ' + Math.round(nearest) + '분 차이 — 시주가 바뀔 수 있음');
    }
    var pillars = [
      { k: '연', s: ys, b: yb }, { k: '월', s: ms, b: mb }, { k: '일', s: ds, b: db }
    ];
    if (hs != null) pillars.push({ k: '시', s: hs, b: hb });
    var cnt = [0, 0, 0, 0, 0];
    pillars.forEach(function (x) { cnt[GAN_OH[x.s]]++; cnt[JI_OH[x.b]]++; });
    var lack = [], max = Math.max.apply(null, cnt), most = [];
    cnt.forEach(function (c, i) { if (c === 0) lack.push(i); if (c === max) most.push(i); });
    if (!lack.length) { var mn = Math.min.apply(null, cnt); cnt.forEach(function (c, i) { if (c === mn) lack.push(i); }); }

    var moonL = A.moonLon(jd);
    return {
      jd: jd, tz: tz, tst: tst, eot: eot, sunLon: lon, moonLon: moonL, pillars: pillars, cnt: cnt,
      lack: lack, most: most, dayGan: ds, warn: warn, tti: TTI[yb], yy: yy,
      zodiac: Math.floor(lon / 30), moonSign: Math.floor(moonL / 30),
      nak: Math.floor(A.n360(moonL - ayanamsa(p.y)) / (360 / 27)),
      lifeNum: lifeNum(p.y, p.m, p.d), kyusei: kyusei(yy), tzolkin: tzolkin(jdn(p.y, p.m, p.d)),
      lunar: A.lunar(jd)
    };
  }
  /* 라히리 아야남사 근사 (도) */
  function ayanamsa(y) { return 23.853 + 0.013969 * (y - 2000); }
  /* 피타고라스 생명수 — 11·22·33은 그대로 */
  function lifeNum(y, m, d) {
    var s = String(y) + String(m) + String(d), n = 0;
    for (var i = 0; i < s.length; i++) n += +s[i];
    while (n > 9 && n !== 11 && n !== 22 && n !== 33) { var t = 0; String(n).split('').forEach(function (c) { t += +c; }); n = t; }
    return n;
  }
  /* 구성기학 본명성 (입춘 기준 해) 1~9 */
  function kyusei(y) {
    var s = 0; String(y).split('').forEach(function (c) { s += +c; });
    while (s > 9) { var t = 0; String(s).split('').forEach(function (c) { t += +c; }); s = t; }
    var k = (11 - s) % 9; return k === 0 ? 9 : k;
  }
  var KYUSEI = ['', '일백수성', '이흑토성', '삼벽목성', '사록목성', '오황토성', '육백금성', '칠적금성', '팔백토성', '구자화성'];
  /* 마야 촐킨 (GMT 상관 584283) */
  var TZ = ['이믹스', '이크', '아크발', '칸', '치칙찬', '키미', '마닉', '라마트', '물룩', '오크', '추웬', '에브', '벤', '익스', '멘', '키브', '카반', '에츠납', '카와크', '아하우'];
  function tzolkin(n) { return { num: ((n - 584283 + 3) % 13 + 13) % 13 + 1, sign: TZ[((n - 584283 + 19) % 20 + 20) % 20] }; }
  var ZOD = ['양자리', '황소자리', '쌍둥이자리', '게자리', '사자자리', '처녀자리', '천칭자리', '전갈자리', '사수자리', '염소자리', '물병자리', '물고기자리'];
  var NAK = ['아슈위니', '바라니', '크리티카', '로히니', '므리가시라', '아르드라', '푸나르바수', '푸시야', '아슐레샤', '마가', '푸르바 팔구니', '우타라 팔구니', '하스타', '치트라', '스와티', '비샤카', '아누라다', '지예슈타', '물라', '푸르바 아샤다', '우타라 아샤다', '슈라바나', '다니슈타', '샤타비샤', '푸르바 바드라파다', '우타라 바드라파다', '레바티'];

  /* 지금 이 순간의 간지 (天時) */
  function now(lon) {
    var d = new Date();
    return calc({ y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), hh: d.getHours(), mm: d.getMinutes(), timeKnown: true, tzMin: -d.getTimezoneOffset(), lon: lon, dst: false });
  }

  G.SAJU = {
    calc: calc, now: now, GAN: GAN, GAN_H: GAN_H, JI: JI, JI_H: JI_H, OH: OH, GAN_OH: GAN_OH, JI_OH: JI_OH, GAN_YY: GAN_YY,
    KYUSEI: KYUSEI, ZOD: ZOD, NAK: NAK, jdn: jdn, krOffsetMin: krOffsetMin
  };
})(window);
