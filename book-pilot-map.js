// V5.3 월드맵 섬 다시 그리기: 기존 섬 윤곽을 바탕으로 섬마다 다른 해안선, 얕은 바다 물결, 등고선, 부속섬, 1→7 순서 항로와 번호 인장을 더한다.
// 섬 위 이름표·그림·클릭 동작은 건드리지 않는다. PC 지도(svg.editorial-atlas-desktop)에만 적용.
const NS = 'http://www.w3.org/2000/svg';

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function el(tag, attrs, parent, before) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.insertBefore(node, before || null);
  return node;
}

function smooth(pts) {
  const n = pts.length;
  const mid = i => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
  let d = `M${mid(n - 1)[0].toFixed(1)} ${mid(n - 1)[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const m = mid(i);
    d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return d + ' Z';
}

function scaled(pts, c, k, jitter = 0, rand = Math.random) {
  return pts.map(([x, y]) => [c[0] + (x - c[0]) * k + (rand() - .5) * jitter, c[1] + (y - c[1]) * k + (rand() - .5) * jitter]);
}

function coast(path, seed) {
  const len = path.getTotalLength();
  const N = 180;
  const raw = [];
  for (let i = 0; i < N; i++) { const p = path.getPointAtLength(len * i / N); raw.push([p.x, p.y]); }
  const c = raw.reduce((a, p) => [a[0] + p[0] / N, a[1] + p[1] / N], [0, 0]);
  const rand = rng(seed);
  // 섬마다 다른 큰 곶·만(저주파) + 잔 해안(고주파)
  const waves = [];
  for (let k = 2; k <= 46; k++) {
    const big = k <= 6;
    waves.push([k, (big ? 9 + rand() * 6 : 3.2 / Math.sqrt(k / 6)) * (rand() * .7 + .3), rand() * Math.PI * 2]);
  }
  const out = raw.map((p, i) => {
    const t = i / N;
    let d = 0;
    for (const [k, a, ph] of waves) d += a * Math.sin(Math.PI * 2 * k * t + ph);
    d = Math.max(-26, Math.min(7, d));
    const a = raw[(i + N - 1) % N], b = raw[(i + 1) % N];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    if (nx * (p[0] - c[0]) + ny * (p[1] - c[1]) < 0) { nx = -nx; ny = -ny; }
    return [p[0] + nx * d, p[1] + ny * d];
  });
  return {pts: out, c, rand};
}


// 섬 안쪽 숲·산맥 (사용자 요청 2026-12-14): 가장자리에 몰려 있던 원래 나무·산 기호를 숨기고,
// 등고선 사이 저지대에 숲 군락, 안쪽 등고선을 따라 산맥을 자연스럽게 배치. 스티커에 일부 가려져도 됨.
function nature(g, pts, c, rand) {
  const inside = el('path', {d: smooth(scaled(pts, c, .84)), fill: 'none', stroke: 'none'}, g);
  const ok = (x, y) => { const p = g.ownerSVGElement.createSVGPoint(); p.x = x; p.y = y; return inside.isPointInFill(p); };
  const glyphs = [];
  const ring = scaled(pts, c, .7);
  // 숲 군락 2~3곳
  const clusters = 2 + Math.floor(rand() * 2);
  for (let k = 0; k < clusters; k++) {
    const base = ring[Math.floor(rand() * ring.length)];
    const n = 7 + Math.floor(rand() * 7);
    const spread = 18 + rand() * 12;
    for (let j = 0, t = 0; j < n && t < 60; t++) {
      const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * spread;
      const x = base[0] + Math.cos(a) * r * 1.4, y = base[1] + Math.sin(a) * r * .8;
      if (!ok(x, y + 4) || glyphs.some(q => Math.abs(q.x - x) < 8 && Math.abs(q.y - y) < 5)) continue;
      glyphs.push({type: 'tree', x, y, s: 1.2 + rand() * .5}); j++;
    }
  }
  // 산맥 1줄: 안쪽 등고선을 따라 3~5봉우리
  const inner = scaled(pts, c, .6);
  const start = Math.floor(rand() * inner.length), peaks = 3 + Math.floor(rand() * 3), step = 3 + Math.floor(rand() * 2);
  for (let j = 0; j < peaks; j++) {
    const p = inner[(start + j * step) % inner.length];
    if (!ok(p[0], p[1])) continue;
    glyphs.push({type: 'peak', x: p[0], y: p[1], s: (j === Math.floor(peaks / 2) ? 2 : 1.3 + rand() * .45)});
  }
  inside.remove();
  glyphs.sort((a, b) => a.y - b.y);
  const layer = el('g', {class: 'bp-nature', 'aria-hidden': 'true'}, g);
  for (const q of glyphs) {
    const t = `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${q.s.toFixed(2)})`;
    if (q.type === 'tree') {
      const tr = el('g', {class: 'bp-tree', transform: t}, layer);
      el('path', {d: 'M0 4 V7', class: 'bp-trunk'}, tr);
      el('path', {d: 'M0 -9 L4.6 -1.5 H2.4 L5.6 4.4 H-5.6 L-2.4 -1.5 H-4.6 Z'}, tr);
    } else {
      const pk = el('g', {class: 'bp-peak', transform: t}, layer);
      el('path', {d: 'M-13 6 L-1 -12 L12 6 Z'}, pk);
      el('path', {d: 'M-1 -12 L12 6 H3 L1 -2 Z', class: 'bp-peak-shade'}, pk);
      el('path', {d: 'M-4.6 -6.6 L-1 -12 L2.8 -6.4 L0.6 -7.6 L-1.6 -5.8 Z', class: 'bp-peak-snow'}, pk);
    }
  }
}


// 지도 낙서 (사용자 요청 2026-12-14): 손글씨 권유 + 보물 X 표시. 들어올 때마다 써지듯 나타남
function doodle(svg) {
  const g = el('g', {class: 'bp-doodle', 'aria-hidden': 'true'}, svg);
  const note = el('g', {class: 'bp-doodle-note', transform: 'translate(728 486) rotate(-7)'}, g);
  const t = el('text', {x: 0, y: 0}, note);
  t.textContent = '게임처럼 탐색해보세요!';
  el('path', {class: 'bp-doodle-under', d: 'M-2 9 C 70 14, 150 4, 232 10'}, note);
  return g;
}
function replayDoodle(svg) {
  const g = svg.querySelector('.bp-doodle');
  if (!g) return;
  g.classList.remove('is-drawn');
  void g.getBoundingClientRect();
  g.classList.add('is-drawn');
}

function decorate(svg) {
  if (svg.dataset.bpMap) return;
  const regions = [...svg.querySelectorAll('g.land-region')];
  if (regions.length < 7) return;
  svg.dataset.bpMap = '1';
  svg.classList.add('bp-map');
  const inv = svg.getCTM().inverse();
  const user = node => inv.multiply(node.getCTM());
  const centers = [];
  const faces = [];
  regions.forEach((g, r) => {
    const paths = [...g.querySelectorAll(':scope > path')];
    const base = paths[0].getAttribute('d');
    const {pts, c, rand} = coast(paths[0], 7919 * (r + 3));
    const d = smooth(pts);
    paths.forEach(p => { if (p.getAttribute('d') === base) p.setAttribute('d', d); });
    faces.push(paths[3] || paths[paths.length - 1]);
    const box = g.getBBox();
    // 얕은 바다 물결선(바깥 두 겹)
    el('path', {d: smooth(scaled(pts, c, 1.07)), class: 'bp-ripple'}, g, g.firstChild);
    el('path', {d: smooth(scaled(pts, c, 1.13)), class: 'bp-ripple bp-ripple-far'}, g, g.firstChild);
    // 해안 안쪽 이중선, 등고선
    el('path', {d: smooth(scaled(pts, c, .955)), class: 'bp-shore'}, g);
    el('path', {d: smooth(scaled(pts, c, .76, 6, rand)), class: 'bp-contour'}, g);
    el('path', {d: smooth(scaled(pts, c, .56, 8, rand)), class: 'bp-contour'}, g);
    // 부속섬 1~2개: 본섬 바깥, 지도 안, 다른 섬과 겹치지 않는 곳
    const count = 1 + (r % 2);
    for (let k = 0, tries = 0; k < count && tries < 24; tries++) {
      const i = Math.floor(rand() * pts.length);
      const p = pts[i];
      const vx = p[0] - c[0], vy = p[1] - c[1], vl = Math.hypot(vx, vy) || 1;
      const rad = 7 + rand() * 7;
      const x = p[0] + vx / vl * (rad + 16), y = p[1] + vy / vl * (rad + 16);
      const ctm = user(g);
      const sx = ctm.a * x + ctm.c * y + ctm.e, sy = ctm.b * x + ctm.d * y + ctm.f;
      if (sx < 40 || sy < 40 || sx > 960 || sy > 650) continue;
      const hit = faces.concat(regions.slice(r + 1).map(o => o.querySelectorAll(':scope > path')[3])).some(f => {
        if (!f) return false;
        const m = user(f).inverse();
        const pt = svg.createSVGPoint(); pt.x = sx; pt.y = sy;
        const lp = pt.matrixTransform(m);
        return f.isPointInFill(lp) || f.isPointInStroke(lp);
      });
      if (hit) continue;
      const islet = [];
      for (let j = 0; j < 14; j++) {
        const ang = Math.PI * 2 * j / 14, rr = rad * (.75 + rand() * .45);
        islet.push([x + Math.cos(ang) * rr * 1.3, y + Math.sin(ang) * rr]);
      }
      el('path', {d: smooth(scaled(islet, [x, y], 1.35)), class: 'bp-ripple'}, g, g.firstChild);
      el('path', {d: smooth(islet), class: 'bp-islet'}, g);
      k++;
    }
    nature(g, pts, c, rand);
    const m = user(g);
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    centers.push({x: m.a * cx + m.c * cy + m.e, y: m.b * cx + m.d * cy + m.f, bx: m.a * box.x + m.c * box.y + m.e, by: m.b * box.x + m.d * box.y + m.f});
  });
  // 1→7 순서 항로: 섬 아래(바다 위)에 붉은 점선, 섬 사이 바다 구간에 방향 화살표
  const first = regions[0];
  let d = `M${centers[0].x.toFixed(1)} ${centers[0].y.toFixed(1)}`;
  for (let i = 1; i < centers.length; i++) {
    const a = centers[i - 1], b = centers[i];
    const mx = (a.x + b.x) / 2 + (b.y - a.y) * .12, my = (a.y + b.y) / 2 - (b.x - a.x) * .12;
    d += ` Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }
  const route = el('path', {d, class: 'bp-route'}, svg, first);
  const inLand = (x, y) => faces.some(f => {
    const pt = svg.createSVGPoint(); pt.x = x; pt.y = y;
    const lp = pt.matrixTransform(user(f).inverse());
    return f.isPointInFill(lp) || f.isPointInStroke(lp);
  });
  const total = route.getTotalLength();
  const seg = total / (centers.length - 1);
  const arrows = el('g', {class: 'bp-route-arrows'}, svg);
  for (let i = 0; i < centers.length - 1; i++) {
    const sea = [];
    for (let s = .05; s < .95; s += .02) {
      const p = route.getPointAtLength(seg * (i + s));
      if (!inLand(p.x, p.y)) sea.push(seg * (i + s));
    }
    if (!sea.length) continue;
    const at = sea[Math.floor(sea.length / 2)];
    const p = route.getPointAtLength(at), q = route.getPointAtLength(Math.min(total, at + 2));
    const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
    el('path', {d: 'M-11 -9 L7 0 L-11 9 L-6 0 Z', class: 'bp-arrow', transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${ang.toFixed(1)})`}, arrows);
  }
  doodle(svg);
  requestAnimationFrame(() => replayDoodle(svg));
  // 강세 별 (사용자 손그림 예시 2026-12-14): 한 붓 펜 별. 03 대표작 3개, 04 창작 경험 2개, 07 모아보기 1개
  const doodles = svg.querySelector('.bp-doodle') || svg;
  const counts = {2: 3, 3: 2, 6: 1};
  const rand = rng(1214);
  let k = 0;
  centers.forEach((c, i) => {
    for (let j = 0; j < (counts[i] || 0); j++) {
      const R = 19 + rand() * 5, rot = -0.35 + rand() * 0.5;
      const pts = [0, 2, 4, 1, 3, 0].map(n => {
        const t = rot - Math.PI / 2 + n * 2 * Math.PI / 5, r = R * (0.88 + rand() * 0.22);
        return [(Math.cos(t) * r + (rand() - .5) * 3).toFixed(1), (Math.sin(t) * r + (rand() - .5) * 3).toFixed(1)];
      });
      pts[5] = [(+pts[5][0] + 4 + rand() * 4).toFixed(1), (+pts[5][1] + 3).toFixed(1)];
      const d = 'M' + pts.map(p => p.join(' ')).join(' L');
      const g = el('g', {class: 'bp-doodle-x bp-star', transform: `translate(${(c.bx + 30 + j * 34).toFixed(1)} ${(c.by + 26 + (j % 2 ? -8 : 4)).toFixed(1)})`, style: `--i:${k++}`}, doodles);
      el('path', {d}, g);
    }
  });
}

function run() {
  document.querySelectorAll('svg.editorial-atlas-desktop').forEach(svg => {
    if (svg.getBoundingClientRect().width) decorate(svg);
  });
}

const timer = setInterval(() => {
  run();
  if (document.querySelector('svg.editorial-atlas-desktop[data-bp-map]')) clearInterval(timer);
}, 400);
addEventListener('hashchange', () => setTimeout(() => {
  run();
  if (location.hash === '#map' || location.hash === '') document.querySelectorAll('svg.editorial-atlas-desktop').forEach(replayDoodle);
}, 300));
addEventListener('resize', () => setTimeout(run, 300));
