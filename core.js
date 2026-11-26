/* 공통 — 글자(번역), 저장, 해시 봉인, 난수, 도시, 외부 값 받기(신뢰 계수) */
(function (G) {
  'use strict';
  var LANG = 'ko';
  try { LANG = localStorage.getItem('gw.lang') || (navigator.language || 'ko').slice(0, 2); } catch (e) {}
  if (LANG !== 'en') LANG = 'ko';
  var EN = G.GW_EN || {};
  /* T('한국어 문구') — 영어 사전에 있으면 영어, 없으면 한국어 그대로 */
  function T(ko) { return (LANG === 'en' && EN[ko]) ? EN[ko] : ko; }
  function setLang(l) { LANG = l; try { localStorage.setItem('gw.lang', l); } catch (e) {} }

  function load(k, d) { try { var v = localStorage.getItem('gw.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem('gw.' + k, JSON.stringify(v)); } catch (e) {} }

  /* SHA-256 봉인 — 입력 묶음 → 16진 */
  function seal(obj) {
    var s = JSON.stringify(obj);
    if (!(G.crypto && crypto.subtle)) return Promise.resolve(fnv(s));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }
  function fnv(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('00000000' + h.toString(16)).slice(-8).repeat(8); }
  /* 봉인값(16진)으로 시작하는 재현 가능한 난수 (sfc32) */
  function rng(hex) {
    var a = parseInt(hex.slice(0, 8), 16), b = parseInt(hex.slice(8, 16), 16), c = parseInt(hex.slice(16, 24), 16), d = parseInt(hex.slice(24, 32), 16);
    return function () {
      a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
      var t = (a + b) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); d = (d + 1) | 0; t = (t + d) | 0; c = (c + t) | 0;
      return (t >>> 0) / 4294967296;
    };
  }

  var CITIES = [
    ['서울', 37.5665, 126.9780], ['부산', 35.1796, 129.0756], ['대구', 35.8714, 128.6014], ['인천', 37.4563, 126.7052],
    ['광주', 35.1595, 126.8526], ['대전', 36.3504, 127.3845], ['울산', 35.5384, 129.3114], ['세종', 36.4800, 127.2890],
    ['수원', 37.2636, 127.0286], ['춘천', 37.8813, 127.7298], ['강릉', 37.7519, 128.8761], ['청주', 36.6424, 127.4890],
    ['전주', 35.8242, 127.1480], ['목포', 34.8118, 126.3922], ['여수', 34.7604, 127.6622], ['포항', 36.0190, 129.3435],
    ['창원', 35.2280, 128.6811], ['진주', 35.1800, 128.1076], ['안동', 36.5684, 128.7294], ['제주', 33.4996, 126.5312]
  ];

  /* 외부 값 받기 — 시간 넘기면 실패, 받은 시각으로 신뢰 계수(신선 1.0 / 오래됨 0.5 / 실패 0) */
  var CACHE = {};
  function fetchT(url, ms) {
    return new Promise(function (ok, no) {
      var done = false, tm = setTimeout(function () { done = true; no(new Error('timeout')); }, ms || 8000);
      fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { if (!done) { clearTimeout(tm); ok(j); } }, function (e) { if (!done) { clearTimeout(tm); no(e); } });
    });
  }
  function trust(ageMin, freshMin) { if (ageMin == null || isNaN(ageMin)) return 0; return ageMin <= freshMin ? 1 : (ageMin <= freshMin * 8 ? 0.5 : 0); }
  function ageOf(tag) { var t = Date.parse(String(tag).replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(tag) ? '' : 'Z')); return isNaN(t) ? null : (Date.now() - t) / 60000; }

  /* 우주 기상 (NOAA SWPC — DSCOVR 위성 실시간 태양풍, 행성 Kp) */
  function space() {
    if (CACHE.space && Date.now() - CACHE.space.at < 300000) return Promise.resolve(CACHE.space);
    var out = { at: Date.now(), kp: null, wind: null };
    var a = fetchT('https://services.swpc.noaa.gov/json/planetary_k_index_1m.json').then(function (d) {
      var l = d[d.length - 1]; var age = ageOf(l.time_tag);
      out.kp = { v: parseFloat(l.kp_index != null ? l.kp_index : l.estimated_kp), t: l.time_tag, trust: trust(age, 30) };
    }).catch(function () { out.kp = { v: null, trust: 0 }; });
    var b = fetchT('https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json').then(function (d) {
      var l = null; for (var i = d.length - 1; i >= 0; i--) { if (d[i].proton_speed != null) { l = d[i]; break; } }
      if (!l) throw new Error('empty');
      out.wind = { speed: +l.proton_speed, dens: +l.proton_density, t: l.time_tag, trust: trust(ageOf(l.time_tag), 30) };
    }).catch(function () { out.wind = { trust: 0 }; });
    return Promise.all([a, b]).then(function () { CACHE.space = out; return out; });
  }
  /* 날씨 (Open-Meteo) — 좌표는 소수 둘째 자리까지만 보냄 */
  function weather(lat, lon) {
    var k = lat.toFixed(2) + ',' + lon.toFixed(2);
    if (CACHE.w && CACHE.w.k === k && Date.now() - CACHE.w.at < 600000) return Promise.resolve(CACHE.w);
    var u = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(2) + '&longitude=' + lon.toFixed(2) +
      '&current=temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m&timezone=UTC';
    return fetchT(u).then(function (j) {
      var c = j.current; CACHE.w = { k: k, at: Date.now(), temp: c.temperature_2m, hum: c.relative_humidity_2m, pres: c.pressure_msl, wind: c.wind_speed_10m, t: c.time, trust: trust(ageOf(c.time), 30) };
      return CACHE.w;
    }).catch(function () { return { trust: 0 }; });
  }

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  G.GW = { T: T, setLang: setLang, lang: function () { return LANG; }, load: load, save: save, seal: seal, rng: rng, CITIES: CITIES, space: space, weather: weather, el: el, esc: esc };
})(window);
