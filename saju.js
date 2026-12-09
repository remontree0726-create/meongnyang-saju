/* ============================================================
   멍냥 팩폭 사주 — 만세력 계산 엔진 (saju.js)
   - 년주: 입춘 절입 시각 기준
   - 월주: 12절(節) 절입 시각 기준
   - 일주: 율리우스일(JDN) 60갑자 순환
   - 시주: 오서둔(五鼠遁), 子시 23:00 시작(조자시)
   절기 시각은 한국천문연구원 발표값 기준 data.js 사용
   ============================================================ */
(function (global) {
  'use strict';

  var STEMS = [
    { ch: '甲', ko: '갑', el: 0, yang: true,  name: '갑목', img: '큰 나무' },
    { ch: '乙', ko: '을', el: 0, yang: false, name: '을목', img: '풀과 덩굴' },
    { ch: '丙', ko: '병', el: 1, yang: true,  name: '병화', img: '태양' },
    { ch: '丁', ko: '정', el: 1, yang: false, name: '정화', img: '촛불' },
    { ch: '戊', ko: '무', el: 2, yang: true,  name: '무토', img: '큰 산' },
    { ch: '己', ko: '기', el: 2, yang: false, name: '기토', img: '밭흙' },
    { ch: '庚', ko: '경', el: 3, yang: true,  name: '경금', img: '바위와 칼' },
    { ch: '辛', ko: '신', el: 3, yang: false, name: '신금', img: '보석' },
    { ch: '壬', ko: '임', el: 4, yang: true,  name: '임수', img: '바다' },
    { ch: '癸', ko: '계', el: 4, yang: false, name: '계수', img: '비와 이슬' }
  ];

  var BRANCHES = [
    { ch: '子', ko: '자', el: 4, animal: '쥐',   hidden: 9 },
    { ch: '丑', ko: '축', el: 2, animal: '소',   hidden: 5 },
    { ch: '寅', ko: '인', el: 0, animal: '호랑이', hidden: 0 },
    { ch: '卯', ko: '묘', el: 0, animal: '토끼', hidden: 1 },
    { ch: '辰', ko: '진', el: 2, animal: '용',   hidden: 4 },
    { ch: '巳', ko: '사', el: 1, animal: '뱀',   hidden: 2 },
    { ch: '午', ko: '오', el: 1, animal: '말',   hidden: 3 },
    { ch: '未', ko: '미', el: 2, animal: '양',   hidden: 5 },
    { ch: '申', ko: '신', el: 3, animal: '원숭이', hidden: 6 },
    { ch: '酉', ko: '유', el: 3, animal: '닭',   hidden: 7 },
    { ch: '戌', ko: '술', el: 2, animal: '개',   hidden: 4 },
    { ch: '亥', ko: '해', el: 4, animal: '돼지', hidden: 8 }
  ];

  var ELS = ['목', '화', '토', '금', '수'];
  var EL_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
  var EL_COLOR = { 목: '#3f9d5a', 화: '#e8543f', 토: '#c98a2e', 금: '#8a8f98', 수: '#3a6ea5' };
  // 상생: 목→화→토→금→수→목 / 상극: 목극토, 토극수, 수극화, 화극금, 금극목
  var SAENG = [1, 2, 3, 4, 0];      // el -> el이 생하는 오행
  var GEUK = [2, 3, 4, 0, 1];       // el -> el이 극하는 오행

  var TEN_GODS = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  var TG_HANJA = { 비견: '比肩', 겁재: '劫財', 식신: '食神', 상관: '傷官',
                   편재: '偏財', 정재: '正財', 편관: '偏官', 정관: '正官',
                   편인: '偏印', 정인: '正印' };

  var TERM_NAMES = ['입춘', '우수', '경칩', '춘분', '청명', '곡우', '입하', '소만',
                    '망종', '하지', '소서', '대서', '입추', '처서', '백로', '추분',
                    '한로', '상강', '입동', '소설', '대설', '동지', '소한', '대한'];

  /* ---------- 날짜 계산 ---------- */
  function jdn(y, m, d) {
    var yy = y, mm = m;
    if (mm <= 2) { yy -= 1; mm += 12; }
    var a = Math.floor(yy / 100);
    var b = 2 - a + Math.floor(a / 4);
    var jd = Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + b - 1524.5;
    return Math.floor(jd + 0.5);
  }

  function fromJdn(J) {
    var jd = J - 0.5;
    var z = Math.floor(jd + 0.5);
    var f = (jd + 0.5) - z;
    var a;
    if (z < 2299161) { a = z; }
    else {
      var alpha = Math.floor((z - 1867216.25) / 36524.25);
      a = z + 1 + alpha - Math.floor(alpha / 4);
    }
    var b = a + 1524;
    var c = Math.floor((b - 122.1) / 365.25);
    var dd = Math.floor(365.25 * c);
    var e = Math.floor((b - dd) / 30.6001);
    var day = b - dd - Math.floor(30.6001 * e) + f;
    var month = e < 14 ? e - 1 : e - 13;
    var year = month > 2 ? c - 4716 : c - 4715;
    return { y: year, m: month, d: Math.floor(day) };
  }

  /* 절기 시각(JD, KST 프레임). year 그룹: 입춘부터 다음 입춘 전까지 */
  function termJD(year, k) {
    var t = global.MN_TERMS[year];
    if (!t) return null;
    var base = jdn(year, 1, 1) - 0.5;
    return base + t[k] / 1440;
  }

  /* ---------- 음력 변환 ---------- */
  function lunarMonths(ly) {
    var L = global.MN_LUNAR[ly];
    if (!L) return null;
    var arr = [], start = L.b;
    for (var i = 0; i < L.n; i++) {
      var len = (L.m >> i) & 1 ? 30 : 29;
      // 월 번호: 윤달 삽입 위치 계산
      var monthNo, leap = false;
      if (L.l) {
        var li = leapIndex(ly);
        if (i < li) { monthNo = i + 1; }
        else if (i === li) { monthNo = L.l; leap = true; }
        else { monthNo = i; }
      } else {
        monthNo = i + 1;
      }
      arr.push({ m: monthNo, leap: leap, start: start, len: len });
      start += len;
    }
    return arr;
  }

  function leapIndex(ly) {
    var L = global.MN_LUNAR[ly];
    if (!L.l) return -1;
    // 윤달은 해당 월 뒤에 온다. 월 길이 순서에서 윤달 위치 = l번째 월 뒤
    return L.l;
  }

  function lunarToSolar(ly, lm, leap, ld) {
    var months = lunarMonths(ly);
    if (!months) return null;
    var target = null;
    for (var i = 0; i < months.length; i++) {
      if (months[i].m === lm && months[i].leap === !!leap) { target = months[i]; break; }
    }
    if (!target) return null;
    if (ld < 1 || ld > target.len) return null;
    var dt = fromJdn(target.start + ld - 1);
    return { y: dt.y, m: dt.m, d: dt.d };
  }

  function solarToLunar(y, m, d) {
    var J = jdn(y, m, d);
    for (var ly = y; ly >= y - 1; ly--) {
      var months = lunarMonths(ly);
      if (!months) continue;
      var last = months[months.length - 1];
      if (J >= months[0].start && J < last.start + last.len) {
        for (var i = 0; i < months.length; i++) {
          if (J >= months[i].start && J < months[i].start + months[i].len) {
            return { y: ly, m: months[i].m, d: J - months[i].start + 1, leap: months[i].leap };
          }
        }
      }
    }
    return null;
  }

  /* ---------- 사주 ---------- */
  function yearPillar(year, jdMoment) {
    var y = year;
    var ipchun = termJD(y, 0);
    if (ipchun === null) { // 데이터 범위 밖
      return { idx: ((y - 4) % 60 + 60) % 60, sageYear: y };
    }
    if (jdMoment < ipchun) y -= 1;
    return { idx: (((y - 4) % 60) + 60) % 60, sageYear: y };
  }

  function monthPillar(year, jdMoment, yearStem) {
    var branch = monthBranchFromIndex(year, jdMoment);
    var first = { 0: 2, 5: 2, 1: 4, 6: 4, 2: 6, 7: 6, 3: 8, 8: 8, 4: 0, 9: 0 }[yearStem];
    var stem = ((first + ((branch - 2 + 12) % 12)) % 10 + 10) % 10;
    return { stem: stem, branch: branch };
  }

  function monthBranchFromIndex(year, jdMoment) {
    var y = year;
    if (jdMoment < termJD(y, 0)) y -= 1;
    // 절기 index 0=입춘(寅), 2=경칩(卯), ..., 22=소한(丑)
    for (var i = 11; i >= 0; i--) {
      var t = termJD(y, i * 2);
      if (t !== null && jdMoment >= t) {
        return (2 + i) % 12;
      }
    }
    return 1;
  }

  function hourPillar(dayStem, hour, minute) {
    var total = hour * 60 + minute;
    var branch;
    if (total >= 23 * 60 || total < 60) branch = 0;
    else branch = Math.floor((total - 60) / 120) + 1;
    var first = { 0: 0, 5: 0, 1: 2, 6: 2, 2: 4, 7: 4, 3: 6, 8: 6, 4: 8, 9: 8 }[dayStem];
    return { stem: (first + branch) % 10, branch: branch };
  }

  function tenGod(dayStem, otherStem) {
    var d = STEMS[dayStem], o = STEMS[otherStem];
    var samePolarity = d.yang === o.yang;
    if (d.el === o.el) return samePolarity ? '비견' : '겁재';
    if (SAENG[d.el] === o.el) return samePolarity ? '식신' : '상관';
    if (GEUK[d.el] === o.el) return samePolarity ? '편재' : '정재';
    if (GEUK[o.el] === d.el) return samePolarity ? '편관' : '정관';
    return samePolarity ? '편인' : '정인';
  }

  function branchTenGod(dayStem, branch) {
    return tenGod(dayStem, BRANCHES[branch].hidden);
  }

  /* ---------- 원국 구성 ---------- */
  function buildChart(input) {
    // input: {year, month, day, calendar:'solar'|'lunar', leap, hour, minute, timeUnknown, name, gender, master}
    var y = input.year, m = input.month, d = input.day;
    var lunarInfo = null;
    if (input.calendar === 'lunar') {
      var conv = lunarToSolar(y, m, !!input.leap, d);
      if (!conv) return { error: 'lunar_convert' };
      lunarInfo = { y: y, m: m, d: d, leap: !!input.leap };
      y = conv.y; m = conv.m; d = conv.d;
    } else {
      lunarInfo = solarToLunar(y, m, d);
    }

    var timeKnown = !input.timeUnknown && input.hour !== null && input.hour !== undefined;
    var hour = timeKnown ? input.hour : 0;
    var minute = timeKnown ? (input.minute || 0) : 0;

    var J = jdn(y, m, d);
    var jdMoment = (J - 0.5) + (hour * 60 + minute) / 1440;

    var yp = yearPillar(y, jdMoment);
    var yearStem = yp.idx % 10, yearBranch = yp.idx % 12;
    var mp = monthPillar(y, jdMoment, yearStem);

    var dayJdn = J + (timeKnown && hour === 23 ? 1 : 0);
    var dayIdx = (((dayJdn + 49) % 60) + 60) % 60;
    var dayStem = dayIdx % 10, dayBranch = dayIdx % 12;

    var hp = timeKnown ? hourPillar(dayStem, hour, minute) : null;

    var pillars = [
      { key: 'year',  label: '년주', stem: yearStem, branch: yearBranch, tenGodStem: tenGod(dayStem, yearStem), tenGodBranch: branchTenGod(dayStem, yearBranch) },
      { key: 'month', label: '월주', stem: mp.stem, branch: mp.branch, tenGodStem: tenGod(dayStem, mp.stem), tenGodBranch: branchTenGod(dayStem, mp.branch) },
      { key: 'day',   label: '일주', stem: dayStem, branch: dayBranch, tenGodStem: '일간', tenGodBranch: branchTenGod(dayStem, dayBranch) },
      { key: 'hour',  label: '시주', stem: hp ? hp.stem : null, branch: hp ? hp.branch : null,
        tenGodStem: hp ? tenGod(dayStem, hp.stem) : null, tenGodBranch: hp ? branchTenGod(dayStem, hp.branch) : null }
    ];

    // 오행 분포 (8글자)
    var counts = [0, 0, 0, 0, 0];
    pillars.forEach(function (p) {
      if (p.stem !== null) counts[STEMS[p.stem].el]++;
      if (p.branch !== null) counts[BRANCHES[p.branch].el]++;
    });

    // 십신 분포
    var tgCount = {};
    TEN_GODS.forEach(function (t) { tgCount[t] = 0; });
    pillars.forEach(function (p) {
      if (p.key === 'day') { if (p.branch !== null) tgCount[p.tenGodBranch]++; return; }
      if (p.stem !== null) tgCount[p.tenGodStem]++;
      if (p.branch !== null) tgCount[p.tenGodBranch]++;
    });

    // 신강/신약 간이 판정
    var dEl = STEMS[dayStem].el;
    var score = 0;
    var wEl = BRANCHES[mp.branch].el;
    if (wEl === dEl) score += 26;
    else if (SAENG[wEl] === dEl) score += 30;
    else if (GEUK[dEl] === wEl || GEUK[wEl] === dEl) score += 4;
    var others = [
      { el: STEMS[yearStem].el, w: 10 },
      { el: STEMS[mp.stem].el, w: 10 },
      { el: STEMS[dayStem].el, w: 0 }
    ];
    if (hp) others.push({ el: STEMS[hp.stem].el, w: 10 });
    [yearBranch, dayBranch].forEach(function (b) {
      others.push({ el: BRANCHES[b].el, w: 8 });
    });
    if (hp) others.push({ el: BRANCHES[hp.branch].el, w: 8 });
    others.forEach(function (o) {
      if (o.w === 0) return;
      if (o.el === dEl) score += o.w * 0.9;
      else if (SAENG[o.el] === dEl) score += o.w;
    });
    // 소모(식상·재성·관성) 많으면 감점
    var drain = (tgCount['식신'] + tgCount['상관'] + tgCount['편재'] + tgCount['정재'] + tgCount['편관'] + tgCount['정관']);
    score -= Math.max(0, drain - 3) * 3.5;
    if (!hp) score = score * 1.06; // 시주 없으면 보정
    var strength = score >= 42 ? '신강' : (score >= 30 ? '중화' : '신약');

    return {
      input: input,
      solar: { y: y, m: m, d: d },
      lunar: lunarInfo,
      timeKnown: timeKnown,
      hour: timeKnown ? hour : null,
      minute: timeKnown ? minute : null,
      jdn: J,
      dayJdn: dayJdn,
      pillars: pillars,
      dayStem: dayStem,
      dayBranch: dayBranch,
      dayEl: dEl,
      yearStem: yearStem,
      yearBranch: yearBranch,
      ohaeng: counts,
      tenGodCount: tgCount,
      strength: strength,
      strengthScore: Math.round(score),
      gender: input.gender || 'f',
      name: input.name || '',
      master: input.master || 'dog'
    };
  }

  /* 월별 간지(세운·월운) */
  function monthGanjiList(solarYear) {
    var out = [];
    for (var m = 1; m <= 12; m++) {
      var mid = jdn(solarYear, m, 15);
      var jdMid = (mid - 0.5) + 0.5;
      var yp = yearPillar(solarYear, jdMid);
      var mp = monthPillar(solarYear, jdMid, yp.idx % 10);
      out.push({ month: m, stem: mp.stem, branch: mp.branch });
    }
    return out;
  }

  function yearGanji(solarYear) {
    // 2월 이후 기준 연도 간지
    var idx = (((solarYear - 4) % 60) + 60) % 60;
    return { stem: idx % 10, branch: idx % 12 };
  }

  global.MN = {
    STEMS: STEMS,
    BRANCHES: BRANCHES,
    ELS: ELS,
    EL_HANJA: EL_HANJA,
    EL_COLOR: EL_COLOR,
    TEN_GODS: TEN_GODS,
    TG_HANJA: TG_HANJA,
    TERM_NAMES: TERM_NAMES,
    SAENG: SAENG,
    GEUK: GEUK,
    jdn: jdn,
    fromJdn: fromJdn,
    termJD: termJD,
    lunarToSolar: lunarToSolar,
    solarToLunar: solarToLunar,
    tenGod: tenGod,
    branchTenGod: branchTenGod,
    buildChart: buildChart,
    monthGanjiList: monthGanjiList,
    yearGanji: yearGanji
  };
})(window);
