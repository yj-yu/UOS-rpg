/* rpg.js: 경험치, 레벨, 칭호, 건물 발견, 탐험 퀘스트, 알쓸신잡.
   저장: localStorage "uos.rpg.v1" {xp, seen:{건물키:1}, done:{퀘스트id:1}, facts:[번호]}
   API: KRPG.rpg {state, addXP(n, why), visit(B), quests} . 다른 모듈은 KRPG.on("levelup"|"visit"|"quest", fn). */
(function () {
  "use strict";
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  const SAVE = "uos.rpg.v1";
  let S = { xp: 0, seen: {}, done: {}, facts: [] };
  try { Object.assign(S, JSON.parse(localStorage.getItem(SAVE) || "{}")); } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} };

  // 레벨 n 까지 필요한 누적 XP: 완만한 곡선(초반은 빨리 오른다)
  const need = n => Math.round(40 * (n - 1) * (n - 1) + 60 * (n - 1));
  const levelOf = xp => { let n = 1; while (xp >= need(n + 1)) n++; return n; };
  const TITLES = [
    [1, "새내기", "Freshman"], [3, "전농동 산책러", "Jeonnong-dong Stroller"], [5, "캠퍼스 지도 장인", "Campus Cartographer"],
    [8, "빨간 벽돌 탐정", "Red Brick Detective"], [12, "중도 단골", "Library Regular"], [16, "배봉산 산책 동호인", "Baebongsan Walker"],
    [20, "졸업 프로젝트 생존자", "Capstone Survivor"], [25, "자작마루의 친구", "Friend of Jajak Maru"], [30, "시립대 전설", "UOS Legend"]
  ];
  const titleOf = lv => { let t = TITLES[0]; for (const x of TITLES) if (lv >= x[0]) t = x; return L(t[1], t[2]); };

  const R = K.rpg = {
    state: S, need, levelOf, titleOf,
    level: () => levelOf(S.xp),
    addXP(n, why) {
      const before = levelOf(S.xp); S.xp += n; save();
      K.emit("xp", { n, why });
      const after = levelOf(S.xp);
      if (after > before) K.emit("levelup", { level: after, title: titleOf(after) });
    }
  };
  const bkey = B => B.b.d || ("osm" + (B.b.osm || B.i));
  R.key = bkey;

  /* 퀘스트: 건물 데이터에서 바로 만든다(학교가 바뀌어도 그대로 돈다) */
  K.onBuilt(function () {
    const inside = K.buildings.filter(B => B.b.in && (B.b.n || B.b.d));
    const kind = k => inside.filter(B => B.b.k === k);
    const named = rx => inside.filter(B => rx.test(B.b.n || ""));
    const Q = R.quests = [
      { id: "first", t: L("첫 건물 찾기", "Find your first building"), list: inside, goal: 1, xp: 30 },
      { id: "brick", t: L("1937년 빨간 벽돌 건물 세 곳(경농관, 박물관, 자작마루)", "Three red brick buildings from 1937 (Gyeongnong Hall, Museum, Jajak Maru)"), list: named(/경농관|박물관|자작마루/), goal: 3, xp: 120 },
      { id: "lib", t: L("중앙도서관 찾아가기", "Visit the Central Library"), list: kind("library"), goal: 1, xp: 50 },
      { id: "union", t: L("학생회관과 대강당 들러 보기", "Drop by the Student Union and Main Auditorium"), list: named(/학생회관|대강당/), goal: 2, xp: 60 },
      { id: "eng", t: L("공대 라인 네 곳(건설공학관, 제2공학관, 정보기술관, 과학기술관)", "Engineering row: four buildings"), list: named(/건설공학관|제2공학관|정보기술관|과학기술관|창공관/), goal: 4, xp: 100 },
      { id: "hum", t: L("인문사회 쪽 네 곳(인문학관, 법학관, 미래관, 배봉관)", "Humanities and social science side: four buildings"), list: named(/인문학관|법학관|미래관|배봉관|전농관/), goal: 4, xp: 100 },
      { id: "art", t: L("음악관, 조형관, 미디어관 둘러보기", "Tour the Music, Design and Media halls"), list: named(/음악관|조형관|미디어관/), goal: 3, xp: 90 },
      { id: "dorm", t: L("생활관과 국제학사 둘러보기", "Tour the dorm and International House"), list: kind("dorm"), goal: 3, xp: 80 },
      { id: "all20", t: L("건물 20곳 발견", "Discover 20 buildings"), list: inside, goal: 20, xp: 200 },
      { id: "all30", t: L("캠퍼스 건물 30곳 발견", "Discover 30 campus buildings"), list: inside, goal: 30, xp: 400 }
    ].filter(q => q.list.length >= q.goal);
    R.progress = q => q.list.filter(B => S.seen[bkey(B)]).length;
    R.current = () => Q.find(q => !S.done[q.id]) || null;
    R.check = () => {
      for (const q of Q) if (!S.done[q.id] && R.progress(q) >= q.goal) { S.done[q.id] = 1; save(); K.emit("quest", q); R.addXP(q.xp, q.t); }
    };
    R.total = inside.length;
  });

  /* 건물 방문: 처음이면 XP, 카드에 알쓸신잡 하나 */
  let FACTS = null;
  fetch("content/facts.json").then(r => r.json()).then(j => { FACTS = j; }).catch(e => console.warn("facts", e));
  R.fact = B => {
    if (!FACTS) return null;
    // 아직 못 본 학교 이야기가 있으면 그것부터, 다 봤으면 건물 종류에 맞는 짧은 장면
    const i = FACTS.facts.findIndex((_, k) => !S.facts.includes(k));
    if (i >= 0 && !S.seen[bkey(B)]) { S.facts.push(i); save(); return { gold: true, t: I18N.data(FACTS.facts[i]).t }; }
    const arr = FACTS.kind[B.b.k] || FACTS.kind.other, h = (B.i * 2654435761 >>> 0) % arr.length;
    return { t: I18N.data(arr[h]).t };
  };
  R.visit = B => {
    const k = bkey(B), first = !S.seen[k];
    const fact = R.fact(B);
    if (first) { S.seen[k] = Date.now(); save(); R.addXP(B.b.in ? 20 : 5, L("새 건물 발견", "New building")); }
    K.emit("visit", { B, first, fact });
    if (first && R.check) R.check();
    return { first, fact };
  };
})();
