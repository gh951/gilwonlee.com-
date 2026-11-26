/* 천문 계산 엔진 — 해·달(Meeus 저정밀식), 행성(JPL 근사 궤도요소 1800~2050), 균시차, 절기, 삭(새달), 음력 */
(function (G) {
  'use strict';
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  function n360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function sin(d) { return Math.sin(d * D2R); }
  function cos(d) { return Math.cos(d * D2R); }

  /* 율리우스일 (UTC 기준, 시각 포함) */
  function jdFromDate(d) { return d.getTime() / 86400000 + 2440587.5; }
  function dateFromJd(jd) { return new Date((jd - 2440587.5) * 86400000); }
  /* 지구 자전 느려짐 ΔT(초) 근사 — 1986~2050 */
  function deltaT(year) {
    var t = year - 2000;
    if (year < 2005) return 63.86 + 0.3345 * t - 0.060374 * t * t;
    if (year < 2050) return 62.92 + 0.32217 * t + 0.005589 * t * t;
    return 93 + 0.5 * (year - 2050);
  }
  function jde(jdUT) { var y = 2000 + (jdUT - 2451545) / 365.25; return jdUT + deltaT(y) / 86400; }
  function T(jdUT) { return (jde(jdUT) - 2451545) / 36525; }

  /* 해의 겉보기 황경 (도) — 오차 약 0.01° */
  function sunLon(jdUT) {
    var t = T(jdUT);
    var L0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t;
    var M = 357.52911 + 35999.05029 * t - 0.0001537 * t * t;
    var C = (1.914602 - 0.004817 * t - 0.000014 * t * t) * sin(M) + (0.019993 - 0.000101 * t) * sin(2 * M) + 0.000289 * sin(3 * M);
    var om = 125.04 - 1934.136 * t;
    return n360(L0 + C - 0.00569 - 0.00478 * sin(om));
  }

  /* 달의 황경 (도) — 주요 항, 오차 약 0.1~0.3° */
  function moonLon(jdUT) {
    var t = T(jdUT);
    var Lp = 218.3164477 + 481267.88123421 * t;
    var D = 297.8501921 + 445267.1114034 * t;
    var M = 357.5291092 + 35999.0502909 * t;
    var Mp = 134.9633964 + 477198.8675055 * t;
    var F = 93.2720950 + 483202.0175233 * t;
    var l = 6.288774 * sin(Mp) + 1.274027 * sin(2 * D - Mp) + 0.658314 * sin(2 * D) + 0.213618 * sin(2 * Mp)
      - 0.185116 * sin(M) - 0.114332 * sin(2 * F) + 0.058793 * sin(2 * D - 2 * Mp) + 0.057066 * sin(2 * D - M - Mp)
      + 0.053322 * sin(2 * D + Mp) + 0.045758 * sin(2 * D - M) - 0.040923 * sin(M - Mp) - 0.034720 * sin(D)
      - 0.030383 * sin(M + Mp) + 0.015327 * sin(2 * D - 2 * F) - 0.012528 * sin(Mp + 2 * F) + 0.010980 * sin(Mp - 2 * F)
      + 0.010675 * sin(4 * D - Mp) + 0.010034 * sin(3 * Mp) + 0.008548 * sin(4 * D - 2 * Mp) - 0.007888 * sin(2 * D + M - Mp)
      - 0.006766 * sin(2 * D + M) - 0.005163 * sin(D - Mp) + 0.004987 * sin(D + M) + 0.004036 * sin(2 * D - M + Mp);
    var om = 125.04 - 1934.136 * t;
    return n360(Lp + l - 0.00478 * sin(om));
  }

  /* 달 위상: 0=삭(새달) 0.5=망(보름) */
  function moonPhase(jdUT) {
    var e = n360(moonLon(jdUT) - sunLon(jdUT));
    return { elong: e, frac: e / 360, illum: (1 - cos(e)) / 2 };
  }

  /* 행성 — JPL 근사 궤도요소 (Standish, 1800~2050), J2000 황도 */
  var EL = {
    mercury: [0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
    venus:   [0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418],
    earth:   [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0.0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0.0],
    mars:    [1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
    jupiter: [5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
    saturn:  [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
    uranus:  [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503, -0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
    neptune: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]
  };
  function helio(name, t) {
    var e = EL[name];
    var a = e[0] + e[6] * t, ec = e[1] + e[7] * t, I = e[2] + e[8] * t, L = e[3] + e[9] * t, w = e[4] + e[10] * t, O = e[5] + e[11] * t;
    var om = w - O, M = n360(L - w); if (M > 180) M -= 360;
    var Er = M * D2R, Mr = M * D2R;
    for (var i = 0; i < 8; i++) { Er = Er - (Er - ec * Math.sin(Er) - Mr) / (1 - ec * Math.cos(Er)); }
    var xp = a * (Math.cos(Er) - ec), yp = a * Math.sqrt(1 - ec * ec) * Math.sin(Er);
    var co = cos(om), so = sin(om), cO = cos(O), sO = sin(O), cI = cos(I), sI = sin(I);
    return [
      (co * cO - so * sO * cI) * xp + (-so * cO - co * sO * cI) * yp,
      (co * sO + so * cO * cI) * xp + (-so * sO + co * cO * cI) * yp,
      (so * sI) * xp + (co * sI) * yp
    ];
  }
  /* 지구에서 본 황경 (그날 춘분점 기준, 세차 보정 포함) */
  function planetLon(name, jdUT) {
    var t = T(jdUT), p = helio(name, t), E = helio('earth', t);
    var lam = Math.atan2(p[1] - E[1], p[0] - E[0]) * R2D;
    return n360(lam + 1.3969713 * t);
  }
  var PLANETS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
  function planets(jdUT) {
    var out = {};
    PLANETS.forEach(function (n) {
      var a = planetLon(n, jdUT - 1), b = planetLon(n, jdUT + 1);
      var dl = n360(b - a + 180) - 180;
      out[n] = { lon: planetLon(n, jdUT), retro: dl < 0 };
    });
    return out;
  }

  /* 균시차 (분) — 진태양시 = 평균태양시 + 균시차 */
  function eqTime(jdUT) {
    var t = T(jdUT);
    var L0 = n360(280.46646 + 36000.76983 * t), M = 357.52911 + 35999.05029 * t;
    var e = 0.016708634 - 0.000042037 * t, eps = 23.4392911 - 0.0130042 * t;
    var y = Math.pow(Math.tan(eps / 2 * D2R), 2);
    var E = y * sin(2 * L0) - 2 * e * sin(M) + 4 * e * y * sin(M) * cos(2 * L0) - 0.5 * y * y * sin(4 * L0) - 1.25 * e * e * sin(2 * M);
    return E * R2D * 4;
  }

  /* 해 황경이 target(도)이 되는 순간 (UT jd) — guess 근처에서 찾음 */
  function sunAt(target, guessJd) {
    var jd = guessJd;
    for (var i = 0; i < 30; i++) {
      var d = n360(target - sunLon(jd) + 180) - 180;
      jd += d / 0.9856;
      if (Math.abs(d) < 1e-6) break;
    }
    return jd;
  }
  /* 24절기 이름 (해 황경 0°=춘분부터 15°씩) */
  var TERMS = ['춘분', '청명', '곡우', '입하', '소만', '망종', '하지', '소서', '대서', '입추', '처서', '백로', '추분', '한로', '상강', '입동', '소설', '대설', '동지', '소한', '대한', '입춘', '우수', '경칩'];
  function termOf(lon) { return TERMS[Math.floor(n360(lon) / 15)]; }

  /* 삭(새달) — 이각이 0이 되는 순간, guess 근처 */
  function newMoonNear(guessJd) {
    var jd = guessJd;
    for (var i = 0; i < 40; i++) {
      var e = n360(moonLon(jd) - sunLon(jd) + 180) - 180;
      jd -= e / 12.19075;
      if (Math.abs(e) < 1e-5) break;
    }
    return jd;
  }
  /* 한국 날짜(KST 자정 기준 일련번호) */
  function kstDayNo(jdUT) { return Math.floor(jdUT + 0.5 + 9 / 24); }
  function newMoonBefore(jdUT) {
    var p = moonPhase(jdUT).elong;
    var nm = newMoonNear(jdUT - p / 12.19075);
    if (kstDayNo(nm) > kstDayNo(jdUT)) nm = newMoonNear(nm - 29.53);
    var nx = newMoonNear(nm + 29.53);
    if (kstDayNo(nx) <= kstDayNo(jdUT)) nm = nx;
    return nm;
  }
  /* 음력 (천문 계산, 한국 표준시 기준) — {y, m, d, leap} */
  function lunar(jdUT) {
    var nm0 = newMoonBefore(jdUT), nm1 = newMoonNear(nm0 + 29.53);
    var day = kstDayNo(jdUT) - kstDayNo(nm0) + 1;
    function monthOf(a, b) {
      /* 이 달(삭 a ~ 다음 삭 b) 안에 든 중기(해 황경 30의 배수)로 달 번호를 정함 */
      var a0 = kstDayNo(a) - 0.5 - 9 / 24;           /* 삭이 든 날의 한국 자정 */
      var la = sunLon(a0);
      var z = Math.ceil(la / 30) * 30; if (z >= 360) z -= 360;
      var jz = sunAt(z, a0 + n360(z - la) / 0.9856);
      if (kstDayNo(jz) >= kstDayNo(a) && kstDayNo(jz) < kstDayNo(b)) {
        var m = (Math.round(z / 30) + 2) % 12; return { m: m === 0 ? 12 : m, leap: false };
      }
      return null;
    }
    /* 동지가 든 달(11월)부터 세어 간다. 다음 11월까지 13달이면 중기 없는 첫 달이 윤달 */
    var g = dateFromJd(jdUT + 9 / 24), gy = g.getUTCFullYear();
    var s1 = sunAt(270, jdFromDate(new Date(Date.UTC(gy, 11, 21))));
    var m11a = newMoonBefore(s1);
    if (kstDayNo(m11a) > kstDayNo(nm0)) { s1 = sunAt(270, s1 - 365.2422); m11a = newMoonBefore(s1); }
    var m11b = newMoonBefore(sunAt(270, s1 + 365.2422));
    var thirteen = Math.round((m11b - m11a) / 29.530589) === 13;
    var cur = m11a, num = 11, leapUsed = false, isLeap = false;
    while (kstDayNo(cur) < kstDayNo(nm0)) {
      var nxt = newMoonNear(cur + 29.530589);
      var nxt2 = newMoonNear(nxt + 29.530589);
      if (thirteen && !leapUsed && !monthOf(nxt, nxt2)) { leapUsed = true; isLeap = true; }
      else { num = num % 12 + 1; isLeap = false; }
      cur = nxt;
    }
    var gm = g.getUTCMonth() + 1;
    var y = (num >= 11 && gm <= 2) ? gy - 1 : (num <= 2 && gm >= 11 ? gy + 1 : gy);
    return { y: y, m: num, d: day, leap: isLeap };
  }

  G.ASTRO = {
    jdFromDate: jdFromDate, dateFromJd: dateFromJd, sunLon: sunLon, moonLon: moonLon, moonPhase: moonPhase,
    planetLon: planetLon, planets: planets, PLANETS: PLANETS, eqTime: eqTime, sunAt: sunAt, termOf: termOf,
    newMoonNear: newMoonNear, lunar: lunar, n360: n360
  };
})(window);
