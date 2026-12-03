/* landmarks.js: 1937년 빨간 벽돌 건물(경농관, 박물관, 자작마루)의 박공지붕, 정문 기둥과 이름판, 하늘못 물.
   모양은 OSM 바닥 다각형과 공개 사진 설명(단층 벽돌, 목조 트러스 지붕)만 보고 지어낸 단순화 모델이다.
   그리기 호출 3번(지붕과 기둥 한 메시, 이름판, 물). 자료: content/landmarks.json */
(function () {
  "use strict";
  const K = window.KRPG;
  K.onBuilt(function () {
    fetch("content/landmarks.json").then(r => r.json()).then(build).catch(e => console.warn("landmarks", e));
  });

  function build(J) {
    const T = K.T, hAt = K.hAt, pos = [], nor = [], col = [], c = new T.Color();
    const tri = (a, b, d, color) => {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      c.set(color); for (const q of [a, b, d]) { pos.push(q[0], q[1], q[2]); nor.push(nx, ny, nz); col.push(c.r, c.g, c.b); }
    };
    const quad = (a, b, d, e, color) => { tri(a, b, d, color); tri(a, d, e, color); };
    // 양면 삼각형(지붕 처마 밑이 비어 보이지 않게)
    const tri2 = (a, b, d, color) => { tri(a, b, d, color); tri(a, d, b, color); };
    const quad2 = (a, b, d, e, color) => { quad(a, b, d, e, color); quad(a, e, d, b, color); };

    /* 박공지붕: 사각형 [x0,z0,x1,z1], 용마루 방향 ax("x"|"z"), 처마 내밀기 o */
    function gable(r, top, roofCol, wallCol) {
      let [x0, z0, x1, z1] = r.r, o = r.o == null ? .6 : r.o;
      const along = r.ax === "x", w = along ? z1 - z0 : x1 - x0, rh = r.rh || w * .32;
      const y = top, Y = top + rh;
      if (along) {
        const zm = (z0 + z1) / 2, a0 = x0 - o, a1 = x1 + o;
        quad2([a0, y, z0 - o], [a1, y, z0 - o], [a1, Y, zm], [a0, Y, zm], roofCol); // 북쪽 경사
        quad2([a0, Y, zm], [a1, Y, zm], [a1, y, z1 + o], [a0, y, z1 + o], roofCol); // 남쪽 경사
        tri2([x0, y, z0], [x0, Y - .05, zm], [x0, y, z1], wallCol); tri2([x1, y, z0], [x1, Y - .05, zm], [x1, y, z1], wallCol); // 박공벽
      } else {
        const xm = (x0 + x1) / 2, a0 = z0 - o, a1 = z1 + o;
        quad2([x0 - o, y, a0], [xm, Y, a0], [xm, Y, a1], [x0 - o, y, a1], roofCol);
        quad2([xm, Y, a0], [x1 + o, y, a0], [x1 + o, y, a1], [xm, Y, a1], roofCol);
        tri2([x0, y, z0], [xm, Y - .05, z0], [x1, y, z0], wallCol); tri2([x0, y, z1], [xm, Y - .05, z1], [x1, y, z1], wallCol);
      }
    }
    /* 상자(기둥): 중심 x,z, 바닥 y, 크기, 회전 */
    function box(x, y, z, sx, sy, sz, rot, color) {
      const C = Math.cos(rot), S = Math.sin(rot), P = (u, v, h) => [x + u * C - v * S, y + h, z + u * S + v * C];
      const hx = sx / 2, hz = sz / 2;
      const p = [P(-hx, -hz, 0), P(hx, -hz, 0), P(hx, hz, 0), P(-hx, hz, 0), P(-hx, -hz, sy), P(hx, -hz, sy), P(hx, hz, sy), P(-hx, hz, sy)];
      quad(p[4], p[7], p[6], p[5], color); // 위
      quad(p[0], p[1], p[5], p[4], color); quad(p[1], p[2], p[6], p[5], color); quad(p[2], p[3], p[7], p[6], color); quad(p[3], p[0], p[4], p[7], color);
    }

    for (const L of J.brick) {
      const B = K.buildings.find(B => B.b.n === L.n); if (!B) continue;
      for (const r of L.roofs) gable(r, B.top, L.roof || "#4f4b49", B.b.col || "#a3543f");
      // 벽 위 흰 띠(처마 돌림띠) 대신 지붕 아래 짙은 줄: 바닥 다각형 둘레에 얇은 띠
      const p = B.p;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < .5) continue;
        const nx = dz / l * .08, nz = -dx / l * .08, y1 = B.top - .35, y2 = B.top - .05;
        quad([a[0] + nx, y1, a[1] + nz], [b[0] + nx, y1, b[1] + nz], [b[0] + nx, y2, b[1] + nz], [a[0] + nx, y2, a[1] + nz], "#e8e0d0");
      }
    }

    /* 정문: 길 양옆 기둥 두 개와 이름판 */
    const G = J.gate, gy = hAt(G.c[0], G.c[1]), rot = G.rot;
    const side = (s) => [G.c[0] - Math.sin(rot) * s, G.c[1] + Math.cos(rot) * s]; // 길에 수직인 방향
    for (const s of [-G.half, G.half]) { const [x, z] = side(s); box(x, hAt(x, z) - .3, z, 1.6, G.h + .3, 1.6, rot, "#8d8a84"); box(x, hAt(x, z) + G.h, z, 1.9, .35, 1.9, rot, "#6f6c67"); }
    {
      const [x, z] = side(-(G.half + 3.2)); box(x, hAt(x, z) - .3, z, 5.2, 2.2, .7, rot + Math.PI / 2, "#7c7a75");
    }

    const ge = new T.BufferGeometry();
    ge.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); ge.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); ge.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    ge.computeBoundingSphere();
    const m = new T.Mesh(ge, new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 }));
    m.castShadow = m.receiveShadow = K.renderer.shadowMap.enabled; m.name = "uos-landmarks"; K.scene.add(m);

    /* 이름판: 정문 옆 낮은 돌벽 앞면에 붙인다(캔버스 글자) */
    {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128; const g = cv.getContext("2d");
      g.fillStyle = "#3d3b38"; g.fillRect(0, 0, 512, 128);
      g.fillStyle = "#f3efe6"; g.textAlign = "center"; g.font = "bold 52px 'Noto Sans KR', sans-serif"; g.fillText("서울시립대학교", 256, 62);
      g.font = "26px sans-serif"; g.fillText("UNIVERSITY OF SEOUL", 256, 104);
      const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
      const [x, z] = side(-(G.half + 3.2)), pl = new T.Mesh(new T.PlaneGeometry(4.6, 1.15), new T.MeshStandardMaterial({ map: tx, roughness: .7 }));
      const nx = Math.cos(rot), nz = Math.sin(rot); // 길 방향(캠퍼스 밖 쪽을 향해 붙임)
      pl.position.set(x - nx * .37, hAt(x, z) + 1.2, z - nz * .37); pl.rotation.y = Math.atan2(-nx, -nz);
      K.scene.add(pl);
    }

    /* 하늘못: OSM 물 면 위에 살짝 반사하는 수면 */
    const pond = K.D.a.find(a => a.n === J.pond);
    if (pond) {
      let y = Infinity; for (const q of pond.p) y = Math.min(y, hAt(q[0], q[1]));
      const sh = new T.Shape(pond.p.map(q => new T.Vector2(q[0], -q[1])));
      const w = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshStandardMaterial({ color: "#4d7f99", roughness: .08, metalness: .35, transparent: true, opacity: .9 }));
      w.rotation.x = -Math.PI / 2; w.position.y = y + .12; w.name = "haneul-pond"; K.scene.add(w);
    }
    K.landmarks = { mesh: m };
  }
})();
