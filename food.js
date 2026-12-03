/* food.js: 학식. 식당이 있는 건물 카드(E)에 오늘의 메뉴(게임 속 예시)와 실제 식단표 링크, '먹기' 단추를 붙인다.
   먹으면 3분 동안 걸음이 빨라지고(K.speedMul), 식당마다 하루 한 번 XP. 세 곳 이상 먹어 보면 보너스.
   자료: content/food.json. 저장: localStorage "uos.food.v1" {day, ate:{식당:날짜}, tried:{식당:1}} */
(function () {
  "use strict";
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const SAVE = "uos.food.v1";
  let S = { ate: {}, tried: {}, bonus: 0 };
  try { Object.assign(S, JSON.parse(localStorage.getItem(SAVE) || "{}")); } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} };
  let F = null;
  fetch("content/food.json").then(r => r.json()).then(j => { F = I18N.data(j); }).catch(e => console.warn("food", e));
  const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  // 날짜와 식당으로 고르는 메뉴(같은 날엔 모두 같은 메뉴를 본다)
  const pickMenu = (pl, i) => pl.menu.map((cat, k) => { const arr = F.menu[cat]; return arr[(today() * 7 + i * 13 + k * 5) % arr.length]; });

  let buffT = 0;
  function eat(i) {
    const pl = F.places[i], key = "p" + i;
    if (S.ate[key] === today()) { K.toast(L("오늘은 여기서 이미 먹었어요. 배불러요.", "You already ate here today. You're full.")); return; }
    S.ate[key] = today(); S.tried[key] = 1; save();
    buffT = 180; K.speedMul = 1.2; K.emit("meal", {});
    K.rpg.addXP(10, pl.n);
    K.toast(L(`${pl.n}에서 든든하게 먹었다! 3분 동안 걸음이 빨라진다  +10 XP`, `A filling meal at ${pl.n}! Faster steps for 3 minutes  +10 XP`), true);
    if (!S.bonus && Object.keys(S.tried).length >= 3) { S.bonus = 1; save(); K.rpg.addXP(80, "food"); K.toast(L("학식 탐방가! 식당 세 곳을 맛봤다  +80 XP", "Cafeteria explorer! You tried three cafeterias  +80 XP"), true); }
    K.closeCard();
  }

  K.onBuilt(function () {
    K.on("visit", e => {
      if (!F) return;
      const list = F.places.map((pl, i) => [pl, i]).filter(([pl]) => e.B.b.n === pl.b);
      if (!list.length) return;
      setTimeout(() => { // ui.js 가 카드를 그린 다음에 덧붙인다
        const card = $("card"); if (card.hidden) return;
        const row = card.querySelector(".row"); if (!row) return;
        const box = document.createElement("div"); box.className = "food";
        box.innerHTML = list.map(([pl, i]) => `<div class="fp"><b>🍚 ${esc(pl.n)}</b> <small>${esc(pl.hours)}</small><div>${pickMenu(pl, i).map(m => esc(m.t)).join(", ")}</div><button data-i="${i}">${esc(S.ate["p" + i] === today() ? L("오늘 먹음", "Eaten today") : L("먹기", "Eat"))}</button></div>`).join("") +
          `<div class="note">${esc(L("게임 속 예시 메뉴예요. 오늘의 실제 식단은 ", "These are sample menus. For today's real menu see the "))}<a href="${esc(F.link)}" target="_blank" rel="noopener">${esc(L("학교 식단표", "school menu page"))}</a>${esc(L("에서 볼 수 있어요.", "."))}</div>`;
        row.before(box);
        for (const b of box.querySelectorAll("button")) b.onclick = () => eat(+b.dataset.i);
      }, 0);
    });
    K.onFrame(dt => { if (buffT > 0) { buffT -= dt; if (buffT <= 0) { K.speedMul = 1; K.toast(L("배가 꺼졌다. 걸음이 원래대로.", "The meal wore off. Back to normal pace.")); } } });
  });
})();
