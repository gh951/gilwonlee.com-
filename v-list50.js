/* 50역학 — 목록과, 이 앱이 지금 계산하는 것의 내 결과 */
(function () {
  'use strict';
  var S = SAJU, esc = GW.esc;
  var L50 = [["사주명리 (Bazi)", "대한민국", 10, "천문·생일"], ["토정비결 (Tojeong Bigyeol)", "대한민국", 5, "천문·생일"], ["성명학 (Name Science)", "대한민국", 4, "이름·기질"], ["매화역수 (Plum Blossom)", "대한민국", 4, "천문·생일"], ["양택가상학 (Yang Taek)", "대한민국", 3, "공간·방위"], ["자미두수 (Zi Wei Dou Shu)", "중국", 8, "천문·생일"], ["기문둔갑 (Qi Men Dun Jia)", "중국", 7, "날씨·시각"], ["태을신수 (Tai Yi Shen Shu)", "중국", 5, "천문·생일"], ["육임 (Liu Ren)", "중국", 4, "날씨·시각"], ["주역 (I-Ching)", "중국", 8, "천문·생일"], ["육효 (Liu Yao)", "중국", 4, "천문·생일"], ["현공풍수 (Xuan Kong)", "중국", 5, "공간·방위"], ["구성기학 (Kyusei Kigaku)", "일본", 5, "천문·생일"], ["음양도 (Onmyodo)", "일본", 3, "천문·생일"], ["육요 (Rokuyo)", "일본", 3, "천문·생일"], ["칸소 (Kanso)", "일본", 2, "공간·방위"], ["베딕 점성술 (Jyotish)", "인도", 7, "천문·생일"], ["나크샤트라 (Nakshatra)", "인도", 4, "천문·생일"], ["라 리 키탑 (Lal Kitab)", "인도", 3, "이름·기질"], ["KP 시스템 (KP System)", "인도", 3, "천문·생일"], ["바스투 샤스트라 (Vastu Shastra)", "인도", 3, "공간·방위"], ["헬레니즘 점성술 (Hellenistic)", "영미권", 6, "천문·생일"], ["호라리 (Horary)", "영미권", 4, "천문·생일"], ["세이비언 심볼 (Sabian Symbols)", "영미권", 3, "천문·생일"], ["인간 설계 (Human Design)", "영미권", 3, "이름·기질"], ["유전자키 (Gene Keys)", "영미권", 2, "이름·기질"], ["생체 리듬 (Biorhythm)", "독일", 4, "이름·기질"], ["신성 기하학 (Sacred Geometry)", "독일", 2, "이름·기질"], ["룬 문자 (Rune Reading)", "독일", 2, "천문·생일"], ["테루아 (Terroir)", "프랑스", 2, "공간·방위"], ["레이더스테지아 (Radiesthesia)", "프랑스", 2, "공간·방위"], ["레노먼드 (Lenormand)", "프랑스", 2, "천문·생일"], ["마야 촐킨 (Maya Tzolkin)", "중남미", 3, "천문·생일"], ["에니어그램 (Enneagram)", "중남미", 3, "이름·기질"], ["브라질 토속 에너지학 (Brazilian Energy)", "중남미", 2, "공간·방위"], ["러시아 수비학 (Russian Numerology)", "러시아", 3, "천문·생일"], ["슬라브 토템 역학 (Slavic Totem)", "러시아", 2, "이름·기질"], ["시베리아 관측 역학 (Siberian Astro)", "러시아", 2, "천문·생일"], ["베트남 자미두수 (Tu Vi)", "베트남", 3, "천문·생일"], ["옹따오 (Ong Tao)", "베트남", 2, "공간·방위"], ["태국 왕실 점성술 (Thai Royal Astro)", "태국", 3, "천문·생일"], ["산 프라 품 (San Phra Phum)", "태국", 2, "공간·방위"], ["프리본 (Primbon)", "인도네시아", 3, "천문·생일"], ["와양 기질학 (Wayang)", "인도네시아", 2, "이름·기질"], ["카발라 게마트리아 (Kabbalah Gematria)", "중동", 3, "천문·생일"], ["아랍 파트 (Arabic Parts)", "중동", 2, "천문·생일"], ["지오맨시 (Geomancy)", "중동", 2, "공간·방위"], ["이집트 데칸 (Egyptian Decans)", "글로벌 특수", 3, "천문·생일"], ["나경 풍수 (Luo Pan)", "글로벌 특수", 4, "공간·방위"], ["수비학 (피타고라스) (Pythagorean Numerology)", "글로벌 특수", 3, "천문·생일"]];
  var ROKU = ['대안(大安)', '적구(赤口)', '선승(先勝)', '우인(友引)', '선부(先負)', '불멸(仏滅)'];
  var ZK = ['개척 · 용기', '안정 · 감각', '호기심 · 말', '보살핌 · 집', '표현 · 자신감', '분석 · 정성', '균형 · 관계', '깊이 · 집중', '자유 · 탐구', '책임 · 끈기', '독창 · 이상', '공감 · 상상'];
  var LIFE = { 1: '시작하는 사람', 2: '잇는 사람', 3: '표현하는 사람', 4: '쌓는 사람', 5: '바꾸는 사람', 6: '돌보는 사람', 7: '파고드는 사람', 8: '이루는 사람', 9: '품는 사람', 11: '비추는 사람', 22: '세우는 사람', 33: '가르치는 사람' };
  function mount(box, c) {
    var r = c.r, lu = r.lunar;
    var RES = {
      0: S.GAN[r.dayGan] + S.OH[S.GAN_OH[r.dayGan]] + ' 일간 · ' + r.pillars.map(function (x) { return S.GAN[x.s] + S.JI[x.b]; }).join(' '),
      3: '「지금의 괘」에서 세움', 9: '「지금의 괘」에서 세움',
      12: S.KYUSEI[r.kyusei],
      14: '생일 음력 ' + lu.m + '/' + lu.d + ' → ' + ROKU[(lu.m + lu.d) % 6],
      17: '달 나크샤트라 ' + S.NAK[r.nak],
      21: '태양 ' + S.ZOD[r.zodiac] + '(' + ZK[r.zodiac] + ') · 달 ' + S.ZOD[r.moonSign],
      32: r.tzolkin.num + ' ' + r.tzolkin.sign,
      48: '「방위 · 나경」에서 24산',
      49: '생명수 ' + r.lifeNum + ' — ' + (LIFE[r.lifeNum] || '')
    };
    var done = Object.keys(RES).length;
    var h = '<p class="note">CGO의 50역학 가운데 지금 이 앱에서 기기 안 계산으로 결과가 나오는 것은 ' + done + '개입니다. 나머지는 계산 방법을 갖추는 대로 열립니다. 결과가 없는 역학에 점수를 지어 넣지 않습니다.</p>' +
      '<table class="t"><tr><th>#</th><th>역학</th><th>내 결과</th></tr>';
    L50.forEach(function (x, i) {
      h += '<tr><td>' + (i + 1) + '</td><td><b>' + esc(x[0].replace(/ \(.*\)$/, '')) + '</b><br><span class="src">' + esc(x[1]) + ' · 무게 ' + x[2] + ' · ' + esc(x[3]) + '</span></td><td>' +
        (RES[i] ? esc(RES[i]) : '<span class="tag off">준비 중</span>') + '</td></tr>';
    });
    box.innerHTML = h + '</table>';
    return null;
  }
  GW.views.list50 = { mount: mount };
})();
