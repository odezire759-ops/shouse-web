/* ---- overview: the whole room cut open, photographed all the way round (cam.n pictures). Dragging turns it, names lead inside. ---- */
let over = false, plan = null, planP = null, inside = null;
function Spin(room, start){
  const el = $('plan'), g = el.getContext('2d'), box = $('ptags'), C = room.cam, n = C.n, step = 360/n, E = C.el*R, tn = Math.tan(C.fov*R/2);
  const im = new Array(n), names = room.views.map(v => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; b.style.visibility = 'hidden'; b.addEventListener('click', () => view(v.id)); return { v, b, w:0, h:0 }; });
  let az = start, z = 1, fx = 0, fy = 0, run = 0, asked = false, dead = false, paused = false, idle = 0, next = null;
  box.textContent = ''; for(const o of names) box.appendChild(o.b);
  const wrap = i => ((i%n) + n)%n;
  /* pictures: the first one, its neighbours, then every 6th, every 3rd, the rest (every other one on small devices) */
  const get = i => new Promise((ok, no) => { const p = new Image(); p.decoding = 'async'; p.onload = () => { im[i] = p; ok(); if(!dead && Math.abs(wrap(i - Math.round(az/step) + n/2) - n/2) < 4) draw(); }; p.onerror = () => no(new Error('picture')); p.src = BASE + 'over/' + room.id + '/' + String(i).padStart(2, '0') + '.webp?v=' + VER; });
  const s0 = wrap(Math.round(start/step)), rest = ms => new Promise(r => setTimeout(r, ms)), first = get(s0).catch(() => get(wrap(s0 + 1))).catch(() => rest(1200).then(() => get(s0)));
  first.then(() => { const L = [], add = i => { i = wrap(i); if(i !== s0 && !L.includes(i)) L.push(i); }; for(const d of [1,-1,2,-2,3]) add(s0 + d); for(const k of LOW ? [6, 2] : [6, 3, 1]) for(let i = 0; i < n; i += k) add(s0 + i);
    if(!im[s0]) L.unshift(s0); next = () => { if(paused){ idle++; return; } const i = L.shift(); if(i !== undefined && !dead) get(i).catch(() => rest(1500).then(() => dead || get(i))).catch(() => {}).then(next); }; for(let k = 0; k < 4; k++) next(); }, () => {});
  function near(){ const a = az/step; let b = -1, bd = 1e9; for(let i = 0; i < n; i++) if(im[i]){ const d = Math.abs(((i - a)%n + n*1.5)%n - n/2); if(d < bd){ bd = d; b = i; } } return b; }
  function at(p, a){ const u = p[0] - C.t[0], w = p[1] - C.t[1], v = p[2] - C.t[2], s = Math.sin(a), c = Math.cos(a), q = -u*s - v*c, d = C.d + q*Math.cos(E) - w*Math.sin(E); return [(u*c - v*s)/d/tn, -(q*Math.sin(E) + w*Math.cos(E))/d/tn]; }
  function size(){                                                // where the room sits: beside the title card, on a phone between the card and the buttons
    const w = stage.clientWidth, h = stage.clientHeight, tall = h > w; if(!tall){ const s = Math.min(w, h - 84); return { w, h, s, cx:w/2 + Math.max(0, Math.min(110, (1400 - w)*.3, (w - s)/2)), cy:(h - 66)/2 }; }
    const top = $('roomcard').getBoundingClientRect().bottom, low = document.querySelector('.bottom').getBoundingClientRect().top, s = Math.max(w*.8, Math.min(w*1.05, low - top + 50)); return { w, h, s, cx:w/2, cy:Math.min((top + low)/2, low - s*.4) };
  }
  const draw = () => { if(!asked){ asked = true; requestAnimationFrame(paint); } };
  function paint(){
    asked = false; if(dead || !stage.classList.contains('over')) return; const i = near(); if(i < 0) return;
    const { w, h, s, cx, cy } = size(), k = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(w*k), H = Math.round(h*k), a = i*step*R;
    if(el.width !== W || el.height !== H){ el.width = W; el.height = H; } g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingQuality = 'high';
    const X = cx - fx*z, Y = cy - fy*z; g.drawImage(im[i], X - s*z/2, Y - s*z/2, s*z, s*z);
    /* names: moved apart where they would cover each other */
    const L = names.map(o => { if(!o.w){ o.w = o.b.offsetWidth; o.h = o.b.offsetHeight; } const [x, y] = at(o.v.tag, a); const px = X + x*s*z/2, py = Y + y*s*z/2; return { o, x:px, y:py, px, py }; });
    const wall = [$('roomcard'), $('lang')].map(e => e.getBoundingClientRect()), low = document.querySelector('.bottom').getBoundingClientRect().top;
    for(let r = 0; r < 30; r++){
      let hit = false; const push = (A, dx, dy, sx, sy) => { hit = true; if(dx < dy) A.x += sx*dx; else A.y += sy*dy; };
      for(let p = 0; p < L.length; p++) for(let t = p + 1; t < L.length; t++){ const A = L[p], B = L[t], dx = (A.o.w + B.o.w)/2 + 4 - Math.abs(A.x - B.x), dy = (A.o.h + B.o.h)/2 + 4 - Math.abs(A.y - B.y); if(dx > .5 && dy > .5){ const sx = A.x <= B.x ? -.5 : .5, sy = A.y <= B.y ? -.5 : .5; push(A, dx, dy, sx, sy); push(B, dx, dy, -sx, -sy); } }
      /* and clear of the title card, the language buttons, the buttons below and the edges */
      for(const A of L){ wall.forEach((q, c) => { const dx = c ? A.x + A.o.w/2 + 6 - q.left : q.right + 6 - A.x + A.o.w/2, dy = q.bottom + 6 - A.y + A.o.h/2; if(dx > .5 && dy > .5) push(A, dx, dy, c ? -1 : 1, 1); });
        const hx = A.o.w/2 + 5, x = Math.max(hx, Math.min(w - hx, A.x)), y = Math.min(low - A.o.h/2 - 4, A.y); if(Math.abs(x - A.x) + Math.abs(y - A.y) > .5) hit = true; A.x = x; A.y = Math.max(A.o.h/2 + 4, y); }
      if(!hit) break;
    }
    for(const { o, x, y, px, py } of L){ o.b.style.visibility = z > 1.05 && (px < 0 || px > w || py < 0 || py > h) ? 'hidden' : ''; o.b.style.transform = 'translate(' + (x - o.w/2).toFixed(1) + 'px,' + (y - o.h/2).toFixed(1) + 'px)'; }
  }
  function move(to, ms, cb){                                     // glide to a direction, a closeness and a point in the middle
    const id = ++run, a0 = az, da = to.az === undefined ? 0 : norm(to.az - az), z0 = z, x0 = fx, y0 = fy, t0 = performance.now(); if(calm) ms = 1;
    (function go(){ if(id !== run || dead) return; const k = Math.min(1, (performance.now() - t0)/ms), e = k*k*(3 - 2*k); az = a0 + da*e; z = z0*Math.pow(to.z/z0, e); fx = x0 + (to.x - x0)*e; fy = y0 + (to.y - y0)*e; draw(); if(k < 1) requestAnimationFrame(go); else if(cb) cb(); })();
  }
  const spot = (p, a) => { const [x, y] = at([p[0], p[1] - .5, p[2]], a*R), s = size().s; return { x:x*s/2, y:y*s/2 }; };
  const clamp = () => { const m = size().s/2*(1 - 1/z); fx = Math.max(-m, Math.min(m, fx)); fy = Math.max(-m, Math.min(m, fy)); };
  const resume = () => { paused = false; while(idle){ idle--; next(); } };
  return {
    first, draw, resume, end(){ dead = true; run++; box.textContent = ''; g.clearRect(0, 0, el.width, el.height); }, hide(){ run++; },
    words(){ for(const o of names){ o.b.textContent = o.v[lang]; o.w = 0; } draw(); },
    show(from){ resume(); if(from){ az = -from.yaw; z = 3; const p = spot(from.pos, az); fx = p.x; fy = p.y; move({ z:1, x:0, y:0 }, 620); }
      else{ z = 1; fx = fy = 0; draw(); if(!calm){ az = start - 3*step; move({ az:start, z:1, x:0, y:0 }, 1500); } } },
    enter(to, cb){ paused = true; const a = az + norm(-to.yaw - az); move({ az:a, z:3.4, ...spot(to.pos, a) }, 620, cb); },
    back(){ move({ z:1, x:0, y:0 }, 400); },
    drag(dx, dy){ run++; az -= dx*(z > 1 ? .4/Math.sqrt(z) : .4); fy -= dy/z; clamp(); draw(); },
    zoom(k){ run++; z = Math.max(1, Math.min(3.2, z*k)); clamp(); draw(); }
  };
}
function loadPlan(){ return planP || (plan = Spin(ROOM, ROOM.cam.start), plan.words(), planP = plan.first.catch(e => { plan.end(); plan = planP = null; throw e; })); }
