/* ---- overview: the whole room as one light 3D model with the light of the Blender room painted on it (one picture, one or two draws per frame),
   so it turns freely in every direction on any phone. Outside walls that would stand in the way go down as whole flat walls, the others stay tall; furniture is never cut.
   A still picture stands there until the model has arrived. Dragging turns and tilts it, names lead inside.
   Files: over/<room>.bin (model, gzip), <room>[-n]-2k.webp and -4k.webp (its surface), <room>[-n].webp (still picture). ---- */
let over = false, plan = null, planP = null, inside = null;
const PG = { gl:null, on:false, tried:false };                    // the overview's own graphics context, kept when another room is chosen
function inflate(b){                                               // unpacks gzip in browsers that cannot do it themselves (iPhones before 2023)
  const o = new Uint8Array(new DataView(b.buffer, b.byteOffset).getUint32(b.length - 4, true)); let p = 10, q = 0, h = 0, c = 0, end = 0;
  const bits = k => { while(c < k){ h |= b[p++] << c; c += 8; } const v = h & (1 << k) - 1; h >>>= k; c -= k; return v; };
  const tree = L => { const n = new Uint16Array(16), at = new Uint16Array(16), s = new Uint16Array(L.length); for(const l of L) n[l]++; n[0] = 0; for(let i = 1; i < 16; i++) at[i] = at[i - 1] + n[i - 1]; L.forEach((l, i) => { if(l) s[at[l]++] = i; }); return { n, s }; };
  const sym = t => { let v = 0, f = 0, i = 0; for(let l = 1; l < 16; l++){ v |= bits(1); const k = t.n[l]; if(v - k < f) return t.s[i + v - f]; i += k; f = f + k << 1; v <<= 1; } throw new Error('model'); };
  while(!end){
    end = bits(1); const type = bits(2); if(!type){ h = c = 0; const n = b[p] | b[p + 1] << 8; p += 4; o.set(b.subarray(p, p + n), q); p += n; q += n; continue; }
    let A, B; if(type === 1){ A = tree(Array.from({ length:288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); B = tree(Array(30).fill(5)); }
    else{ const a = bits(5) + 257, d = bits(5) + 1, k = bits(4) + 4, L = Array(19).fill(0); for(let i = 0; i < k; i++) L[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3); const t = tree(L), M = []; while(M.length < a + d){ const v = sym(t); if(v < 16) M.push(v); else{ const w = v === 16 ? M[M.length - 1] : 0; for(let r = v === 16 ? 3 + bits(2) : v === 17 ? 3 + bits(3) : 11 + bits(7); r--;) M.push(w); } } A = tree(M.slice(0, a)); B = tree(M.slice(a)); }
    for(let v; (v = sym(A)) !== 256;){ if(v < 256){ o[q++] = v; continue; } v -= 257; const e = v < 8 || v === 28 ? 0 : (v >> 2) - 1; let n = v === 28 ? 258 : v < 8 ? v + 3 : (4 + (v & 3) << e) + 3 + bits(e); const s = sym(B), g = s < 4 ? 0 : (s >> 1) - 1, d = s < 4 ? s + 1 : (2 + (s & 1) << g) + 1 + bits(g); while(n--){ o[q] = o[q - d]; q++; } }
  }
  return o;
}
function planGl(el){
  if(!PG.tried){
    PG.tried = true; PG.gl = q.has('flat') ? null : el.getContext('webgl', { antialias:true, alpha:false, depth:true, stencil:false, powerPreference:'high-performance' });
    if(PG.gl){
      PG.on = planSetup(); if(!PG.on){ PG.gl = null; return null; }
      el.addEventListener('webglcontextlost', e => { e.preventDefault(); PG.on = false; if(plan) plan.lost(); }); el.addEventListener('webglcontextrestored', () => { PG.on = planSetup(); if(plan) plan.found(); });
    }
  }
  return PG.gl;
}
function planSetup(){
  const x = PG.gl, sh = (t, s) => { const o = x.createShader(t); x.shaderSource(o, s); x.compileShader(o); return o; };
  if(!x.getExtension('OES_element_index_uint')) return false; const dv = !!x.getExtension('OES_standard_derivatives'); PG.an = x.getExtension('EXT_texture_filter_anisotropic');
  const prog = (v, f, at) => { const p = x.createProgram(); x.attachShader(p, sh(x.VERTEX_SHADER, v)); x.attachShader(p, sh(x.FRAGMENT_SHADER, f)); at.forEach((n, i) => x.bindAttribLocation(p, i, n)); x.linkProgram(p); if(!x.getProgramParameter(p, x.LINK_STATUS)) return null; const u = {}; for(let i = 0, n = x.getProgramParameter(p, x.ACTIVE_UNIFORMS); i < n; i++){ const a = x.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = x.getUniformLocation(p, a); } return { p, u }; };
  /* f = solid (its inside shows as a cut face), whole (never cut), part (which wall it is or hangs on, g = how high that one stands now), plain (0 surface, 1 cut face, 2 glass, 3 the back of a cupboard: seen from behind only) */
  PG.room = prog('attribute vec3 p;attribute vec2 t;attribute vec4 f;uniform mat4 M;uniform vec4 o;uniform float g[17],e;varying vec2 u;varying float h;varying vec2 k;void main(){vec3 P=o.xyz+p*o.w;u=t;h=(f.y>.5?9.:g[int(f.z)])-P.y;k=vec2(f.x,f.w);gl_Position=M*vec4(P,1.);gl_Position.z-=e*f.x*gl_Position.w;}',
    (dv ? '#extension GL_OES_standard_derivatives:enable\n' : '') + 'precision highp float;varying vec2 u;varying float h;varying vec2 k;uniform sampler2D s;uniform vec3 cap,gls;uniform float A;void main(){' + (dv ? 'float a=clamp(h/max(fwidth(h),1e-6)+.5,0.,1.);' : 'float a=step(0.,h);') + 'if(a<=.02||(k.y>2.5&&!gl_FrontFacing))discard;vec3 c=k.y>1.5&&k.y<2.5?gls:(k.y>.5&&k.y<2.5)||(!gl_FrontFacing&&k.x>.5)?cap:texture2D(s,u).rgb;gl_FragColor=vec4(c,A*(A<1.?step(.5,a):a));}', ['p','t','f']);
  PG.back = prog('attribute vec2 p;void main(){gl_Position=vec4(p,1.,1.);}', 'precision highp float;uniform vec3 a,b;uniform vec4 r;void main(){vec2 d=gl_FragCoord.xy-r.xy;gl_FragColor=vec4(mix(a,b,clamp(length(d)/r.z,0.,1.))+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}', ['p']);
  if(!PG.room || !PG.back) return false; PG.quad = x.createBuffer(); x.bindBuffer(x.ARRAY_BUFFER, PG.quad); x.bufferData(x.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), x.STATIC_DRAW);
  x.enable(x.DEPTH_TEST); x.depthFunc(x.LEQUAL); x.blendFunc(x.SRC_ALPHA, x.ONE_MINUS_SRC_ALPHA); return true;
}
function Spin(room, start, bare){
  const el = $('plan'), x = planGl(el), box = $('ptags'), C = room.cam, tn = Math.tan(C.fov*R/2), LO = 8, HI = 90, INNER = 1.2;
  const names = room.views.filter(v => v.tag).map(v => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; b.style.visibility = 'hidden'; b.addEventListener('click', () => view(v.id)); return { v, b, w:0, h:0, ox:0, oy:0 }; });
  const dims = (room.dims || []).map(v => { const b = document.createElement('span'), l = document.createElementNS('http://www.w3.org/2000/svg', 'path'); b.className = 'dim'; return { v, b, l, w:0, h:0 }; });
  const rest0 = start - 30; let az = rest0, gz = az, tilt = C.el, gt = tilt, z = 1, fx = 0, fy = 0, run = 0, run2 = 0, asked = false, dead = false, set = bare ? '-n' : '', lastT = 0, touchT = 0, fresh = true, shown = false;
  box.textContent = ''; if(dims.length){ const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'dims'); for(const o of dims) s.appendChild(o.l); box.appendChild(s); for(const o of dims) box.appendChild(o.b); } for(const o of names) box.appendChild(o.b);
  const file = f => BASE + 'over/' + room.id + f + '?v=' + OVER, rest = ms => new Promise(r => setTimeout(r, ms)), tries = f => f().catch(() => rest(700).then(f)).catch(() => rest(1800).then(f));
  const get = (u, as) => tries(() => fetch(u).then(r => { if(!r.ok) throw new Error(r.status); return r[as](); }));

  /* the still picture: first thing to see, gone once the model stands there */
  let still = null, want2 = null; const photo = () => new Promise(ok => { still = document.createElement('img'); still.className = 'still'; still.alt = ''; still.decoding = 'async'; still.onload = () => ok(1); still.onerror = () => ok(0); box.before(still); still.src = file((want2 === null ? set : want2) + '.webp'); });

  /* the model */
  let mesh = null, bufs = null; const tex = {};                    // tex[set] = { t, w, busy }
  const unzip = b => { const h = new Uint8Array(b); return h[0] !== 0x1f || h[1] !== 0x8b ? b : window.DecompressionStream ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : inflate(h).buffer; };
  function read(b){                                               // columns of small differences -> points, places on the surface, flags, triangles
    const u8 = new Uint8Array(b), hl = new DataView(b).getUint32(4, true), H = JSON.parse(new TextDecoder().decode(u8.subarray(8, 8 + hl))), n = H.nv, ni = H.cnt.reduce((a, c) => a + c, 0), V = new ArrayBuffer(n*16), s = new Int16Array(V), t = new Uint16Array(V), f = new Uint8Array(V), I = new Uint32Array(ni); let o = 8 + hl;
    for(let c = 0; c < 5; c++){ const to = c < 3 ? c : c + 1; let v = 0; for(let i = 0; i < n; i++){ const d = u8[o + i] | u8[o + n + i] << 8; v = (v + (d & 1 ? -((d + 1) >> 1) : d >> 1)) & 65535; t[i*8 + to] = c < 3 ? v : v << 3 | v >> 10; } o += 2*n; }
    for(let c = 0; c < 4; c++){ for(let i = 0; i < n; i++) f[i*16 + 12 + c] = u8[o + i]; o += n; }
    let hw = 0; for(let i = 0; i < ni; i++){ const v = hw - (u8[o + i] | u8[o + ni + i] << 8 | u8[o + 2*ni + i] << 16); I[i] = v; if(v === hw) hw++; } return { H, V, I };
  }
  function upload(){ if(!mesh || !PG.on) return; const v = x.createBuffer(), i = x.createBuffer(); x.bindBuffer(x.ARRAY_BUFFER, v); x.bufferData(x.ARRAY_BUFFER, mesh.V, x.STATIC_DRAW); x.bindBuffer(x.ELEMENT_ARRAY_BUFFER, i); x.bufferData(x.ELEMENT_ARRAY_BUFFER, mesh.I, x.STATIC_DRAW); bufs = { v, i }; }
  function image(b){ return new Promise((ok, no) => { const p = new Image(), u = URL.createObjectURL(b); p.onload = () => { URL.revokeObjectURL(u); ok(p); }; p.onerror = () => { URL.revokeObjectURL(u); no(new Error('picture')); }; p.src = u; }); }
  const unpack = async b => { if(window.createImageBitmap){ try{ return await createImageBitmap(b); }catch(e){} } return image(b); };
  function skin(s, big){                                          // the surface: 2048 first, 4096 for a computer or when someone looks closer
    const k = big ? '4k' : '2k', o = tex[s] = tex[s] || { t:null, w:0, ask:{} }; if(o.ask[k]) return o.ask[k];
    return o.ask[k] = get(file(s + '-' + k + '.webp'), 'blob').then(unpack).then(async p => {
      const gone = () => dead || !PG.on || p.width <= o.w; if(gone()){ if(p.close) p.close(); return; }
      const t = x.createTexture(), W = p.width, on = () => { x.activeTexture(x.TEXTURE0); x.bindTexture(x.TEXTURE_2D, t); }; on();
      if(big && p.close){                                         // handed over in strips, one per frame, while nothing moves
        x.texImage2D(x.TEXTURE_2D, 0, x.RGB, W, W, 0, x.RGB, x.UNSIGNED_BYTE, null);
        for(let y = 0; y < W; y += 128){ while(!dead && (performance.now() - touchT < 160 || run2)) await rest(60); const b = await createImageBitmap(p, 0, y, W, 128); await new Promise(r => requestAnimationFrame(r)); if(gone()){ b.close(); p.close(); if(!dead && PG.on) x.deleteTexture(t); return; } on(); x.texSubImage2D(x.TEXTURE_2D, 0, 0, y, x.RGB, x.UNSIGNED_BYTE, b); b.close(); }
      }else x.texImage2D(x.TEXTURE_2D, 0, x.RGB, x.RGB, x.UNSIGNED_BYTE, p);
      x.generateMipmap(x.TEXTURE_2D);
      x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MIN_FILTER, x.LINEAR_MIPMAP_LINEAR); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_WRAP_S, x.CLAMP_TO_EDGE); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_WRAP_T, x.CLAMP_TO_EDGE); if(PG.an) x.texParameterf(x.TEXTURE_2D, PG.an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, x.getParameter(PG.an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      if(o.t) x.deleteTexture(o.t); o.t = t; o.w = p.width; if(p.close) p.close(); draw();
    }).catch(e => { o.ask[k] = null; throw e; });
  }
  const sharp = () => { if(live && !soft && !(navigator.deviceMemory <= 3) && x.getParameter(x.MAX_TEXTURE_SIZE) >= 4096 && (fine || z > 1.3) && tex[set] && tex[set].w && tex[set].w < 4096) skin(set, 1).catch(() => {}); };
  let live = false, born = 0, fail = null;                                   // live = the model stands there
  const wake = () => skin(set).then(() => {
    if(dead || live || !PG.on || !mesh) return; upload(); live = true; born = performance.now(); fresh = true; el.style.objectPosition = ''; draw(); if(fine) setTimeout(sharp, 1900);
    if(still){ const s = still; still = null; requestAnimationFrame(() => requestAnimationFrame(() => { s.style.opacity = 0; setTimeout(() => s.remove(), 350); })); }
  });
  const model = !x ? Promise.reject(new Error('no graphics')) : Promise.all([get(file('.bin'), 'arrayBuffer').then(unzip).then(b => { mesh = read(b); }), skin(set)]).then(() => rest(0)).then(wake);
  model.catch(e => { fail = e; });
  const seen = photo(), first = Promise.race([seen.then(ok => ok ? null : model), model.catch(() => seen.then(ok => { if(!ok) throw fail; }))]).then(() => null);
  model.then(() => rest(420)).then(() => { if(!dead && live && over && !inside && shown && !calm && !run2 && !T.size && performance.now() - touchT > 400 && z === 1) intro(); }, () => {});      // the model's first frames cost time: it starts turning after them

  let sa = 0, ca = 1, se = 0, ce = 1; const face = () => { sa = Math.sin(az*R); ca = Math.cos(az*R); se = Math.sin(tilt*R); ce = Math.cos(tilt*R); };
  function at(p){ const u = p[0] - C.t[0], w = p[1] - C.t[1], t = p[2] - C.t[2], q = -u*sa - t*ca, d = C.d + q*ce - w*se; return [(u*ca - t*sa)/d/tn, -(q*se + w*ce)/d/tn]; }
  let geo = null, geoT = 0, place = null;
  function size(){                                                // where the room sits: beside the title card, on a phone between the card and the buttons
    const now = performance.now(); if(geo && now - geoT < 400) return geo; geoT = now;
    const w = stage.clientWidth, h = stage.clientHeight, tall = h > w, card = $('roomcard').getBoundingClientRect(), wall = [card, $('lang').getBoundingClientRect()], low = document.querySelector('.bottom').getBoundingClientRect().top;
    if(!tall){ const pn = $('seg'), base = Math.min($('rail').getBoundingClientRect().top, pn && pn.offsetHeight ? pn.getBoundingClientRect().top : h), s = Math.min(w, base - 28); return geo = { w, h, s:dims.length ? s*.94 : s, wall, low, cx:w/2 + Math.max(0, Math.min(110, (1400 - w)*.3, (w - s)/2)), cy:(base - 10)/2 }; }
    const s = Math.max(w*.8, Math.min(w*1.05, low - card.bottom + 50)); return geo = { w, h, s, wall, low, cx:w/2, cy:Math.min((card.bottom + low)/2, low - s*.4) };
  }
  const fit1 = () => { const k = Math.max(0, Math.min(1, (tilt - 52)/38)); return stage.clientWidth > stage.clientHeight ? 1 - .1*k : 1; };      // seen from above the room is longer: a little smaller on a wide screen
  const draw = () => { if(!asked && !dead){ asked = true; requestAnimationFrame(paint); } };
  let hue = null; const hues = () => { const c = getComputedStyle(document.documentElement), f = n => { const m = c.getPropertyValue(n).trim().match(/^#(..)(..)(..)$/); return m ? m.slice(1).map(v => parseInt(v, 16)/255) : [.92, .94, .96]; }; return hue = [f('--bg2'), f('--bg')]; };
  const near = a => az + norm(a - az); let slow = 0, q1 = 1; const lift = new Float32Array(8).fill(1), down = Array(8).fill(false), high = new Float32Array(17);         // lift: how far each kind of wall stands up (0..1, eased) · high: the same in metres, then for the things that hang on them
  function picture(G, dt, moving){
    if(!PG.on) return;
    const k = Math.min(window.devicePixelRatio || 1, soft ? 1 : 2)*(moving ? q1 : 1), W = Math.round(G.w*k), Hh = Math.round(G.h*k); if(el.width !== W || el.height !== Hh){ el.width = W; el.height = Hh; }
    x.viewport(0, 0, W, Hh); x.clear(x.DEPTH_BUFFER_BIT); x.disable(x.BLEND); const [b2, b1] = hue || hues();
    x.useProgram(PG.back.p); x.depthMask(false); x.bindBuffer(x.ARRAY_BUFFER, PG.quad); x.enableVertexAttribArray(0); x.disableVertexAttribArray(1); x.disableVertexAttribArray(2); x.vertexAttribPointer(0, 2, x.FLOAT, false, 0, 0); x.uniform3fv(PG.back.u.a, b2); x.uniform3fv(PG.back.u.b, b1); x.uniform4f(PG.back.u.r, W/2, Hh*.54, Math.hypot(W/2, Hh*.54)*.72, 0); x.drawArrays(x.TRIANGLES, 0, 3); x.depthMask(true); if(!live || !bufs || !tex[set] || !tex[set].t) return; const H = mesh.H; let more = false;
    /* the eye: turned by az, raised by tilt, looking at the middle of the room; then shifted to its place on the page */
    const u = PG.room.u, s = G.s*z, sx = s/G.w, sy = s/G.h, ox = (G.cx - fx*z)/G.w*2 - 1, oy = 1 - (G.cy - fy*z)/G.h*2, n = Math.max(1, C.d - 9), f = C.d + 9, [tx, ty, tz] = C.t;
    const X = [ca, 0, -sa], Y = [-sa*se, ce, -ca*se], D = [-sa*ce, -se, -ca*ce], row = v => -(v[0]*tx + v[1]*ty + v[2]*tz), dx = row(X), dy = row(Y), dw = row(D) + C.d, A = (f + n)/(f - n), B = -2*f*n/(f - n), M = new Float32Array(16);
    for(let i = 0; i < 4; i++){ const a = i < 3 ? X[i] : dx, b = i < 3 ? Y[i] : dy, w = i < 3 ? D[i] : dw; M[i*4] = a*sx/tn + w*ox; M[i*4 + 1] = b*sy/tn + w*oy; M[i*4 + 2] = w*A + (i === 3 ? B : 0); M[i*4 + 3] = w; }
    const ex = tx + C.d*ce*sa, ez = tz + C.d*ce*ca;                 // where the eye stands: a wall goes down once its outer side comes into view
    for(let i = 0; i < 8; i++){
      const e = [ex, -ex, ez, -ez][i & 3] - (i & 1 ? -1 : 1)*H.wall[i]; down[i] = e > (down[i] ? .2 : .9);
      const to = down[i] ? 0 : 1, d = to - lift[i]; if(d){ if(fresh || calm || Math.abs(d) < .01) lift[i] = to; else{ lift[i] += d*(1 - Math.exp(-dt/130)); more = true; } }
      const top = i > 3 ? INNER : H.hi; high[i + 1] = H.low + lift[i]*(top - H.low); high[i + 9] = lift[i] < .02 ? -1 : high[i + 1];
    }
    x.useProgram(PG.room.p); x.bindBuffer(x.ARRAY_BUFFER, bufs.v); x.bindBuffer(x.ELEMENT_ARRAY_BUFFER, bufs.i); for(const i of [0, 1, 2]) x.enableVertexAttribArray(i); x.vertexAttribPointer(0, 3, x.SHORT, false, 16, 0); x.vertexAttribPointer(1, 2, x.UNSIGNED_SHORT, true, 16, 8); x.vertexAttribPointer(2, 4, x.UNSIGNED_BYTE, false, 16, 12);
    x.uniformMatrix4fv(u.M, false, M); x.uniform4f(u.o, H.lo[0], H.lo[1], H.lo[2], H.sc); x.uniform1fv(u.g, high); x.uniform3fv(u.cap, H.cap.map(v => v/255)); x.uniform3fv(u.gls, H.glass.map(v => v/255)); x.uniform1i(u.s, 0); x.uniform1f(u.A, 1);
    x.activeTexture(x.TEXTURE0); x.bindTexture(x.TEXTURE_2D, tex[set].t); x.enable(x.SAMPLE_ALPHA_TO_COVERAGE); const [c0, c1, c2, c3] = H.cnt, part = (a, n) => { if(n) x.drawElements(x.TRIANGLES, n, x.UNSIGNED_INT, a*4); };
    /* what faces the eye first, then the insides: a cut face lies 1 mm nearer than it is, so where a door frame ends exactly under the wall above it the cut face wins every time and nothing blinks */
    const all = () => { if(set) { part(0, c0); part(c0 + c1, c2); } else part(0, c0 + c1); }; x.uniform1f(u.e, 0); x.enable(x.CULL_FACE); x.cullFace(x.BACK); all(); x.cullFace(x.FRONT); x.uniform1f(u.e, .002*f*n/((f - n)*C.d*C.d)); all(); x.uniform1f(u.e, 0); x.disable(x.CULL_FACE); x.disable(x.SAMPLE_ALPHA_TO_COVERAGE); x.enable(x.BLEND); x.depthMask(false); x.uniform1f(u.A, .16); part(c0 + c1 + c2, c3); x.depthMask(true); x.disable(x.BLEND); if(more) draw();
  }
  let prev = 0;
  function paint(now){
    asked = false; if(dead || !stage.classList.contains('over')) return; const gapT = lastT ? now - lastT : 0, dt = Math.min(50, Math.max(1, gapT && gapT < 200 ? gapT : 16)); lastT = now; let more = false; const az0 = az, t0 = tilt, z0 = z;
    if(!run2 && live){                                            // follow the finger
      const e = calm ? 1 : 1 - Math.exp(-dt/34), d = gz - az, d2 = gt - tilt; if(Math.abs(d) + Math.abs(d2) < .02){ az = gz; tilt = gt; }else{ az += d*e; tilt += d2*e; more = true; } if(performance.now() - touchT < 200) more = true;
    }
    const G0 = size(), e1 = fresh || calm || !place ? 1 : 1 - Math.exp(-dt/90); if(!place) place = {};
    for(const k of ['s','cx','cy']){ const d = G0[k] - (place[k] || 0); if(e1 === 1 || Math.abs(d) < .3) place[k] = G0[k]; else{ place[k] += d*e1; more = true; } } const G = { ...G0, ...place }; G.s *= fit1(); const { w, h, s, cx, cy } = G;
    face(); const moving = more || run2 || az !== az0 || tilt !== t0 || z !== z0;
    if(moving && prev && gapT > 1 && gapT < 200 && now - born > 1200){ slow = slow*.9 + gapT*.1; if(slow > 26 && q1 > .5){ q1 = Math.max(.5, q1*.8); slow = 17; } } else if(!moving) slow = 0; prev = moving;       // a phone that cannot keep up draws fewer dots while the room moves
    picture(G, dt, moving); if(q1 < 1 && moving && !more && !run2) more = true;
    const X = cx - fx*z, Y = cy - fy*z; if(still){ still.style.width = still.style.height = s*z + 'px'; still.style.transform = 'translate(' + (X - s*z/2).toFixed(1) + 'px,' + (Y - s*z/2).toFixed(1) + 'px)'; }
    const D = [];
    for(const o of dims){                                         // sizes: only those on the side toward the eye
      const [p0, p1] = o.v.line, on = (o.v.n[0]*sa + o.v.n[1]*ca > .2 || tilt > 80) && z < 1.3 && G0.s > 338 && !(o.v.x && w < 600), S = p => { const [u, t] = at([p[0], .02, p[1]]); return [X + u*s*z/2, Y + t*s*z/2]; };
      o.b.style.opacity = o.l.style.opacity = on ? 1 : 0; if(!o.w){ o.w = o.b.offsetWidth; o.h = o.b.offsetHeight; }
      const A = S(p0), B = S(p1), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = -(B[1] - A[1])/l*6, uy = (B[0] - A[0])/l*6, c = q => q.map(t => t.toFixed(1)).join(' ');
      o.l.setAttribute('d', 'M' + c(A) + 'L' + c(B) + 'M' + c([A[0] - ux, A[1] - uy]) + 'L' + c([A[0] + ux, A[1] + uy]) + 'M' + c([B[0] - ux, B[1] - uy]) + 'L' + c([B[0] + ux, B[1] + uy]));
      const mx = Math.max(o.w/2 + 5, Math.min(w - o.w/2 - 5, (A[0] + B[0])/2)), my = Math.min(G.low - o.h/2 - 4, (A[1] + B[1])/2); if(on) D.push({ x:mx, y:my, o }); o.b.style.transform = 'translate(' + (mx - o.w/2).toFixed(1) + 'px,' + (my - o.h/2).toFixed(1) + 'px)';
    }
    /* names: moved apart where they would cover each other; a name glides when it has to make room */
    const L = names.filter(o => !(o.v.x && set)).map(o => { if(!o.w){ o.w = o.b.offsetWidth; o.h = o.b.offsetHeight; } const [u, t] = at(o.v.tag); const px = X + u*s*z/2, py = Y + t*s*z/2; return { o, x:px, y:py, px, py }; });
    for(let r = 0; r < 60; r++){
      let hit = false; const push = (A, dx, dy, sx, sy) => { hit = true; if(dx < dy) A.x += sx*dx; else A.y += sy*dy; };
      for(let p = 0; p < L.length; p++) for(let t = p + 1; t < L.length; t++){ const A = L[p], B = L[t], dx = (A.o.w + B.o.w)/2 + 4 - Math.abs(A.x - B.x), dy = (A.o.h + B.o.h)/2 + 4 - Math.abs(A.y - B.y); if(dx > .5 && dy > .5){ const sx = A.x <= B.x ? -.5 : .5, sy = A.y <= B.y ? -.5 : .5; push(A, dx, dy, sx, sy); push(B, dx, dy, -sx, -sy); } }
      for(const A of L) for(const B of D){ const dx = (A.o.w + B.o.w)/2 + 4 - Math.abs(A.x - B.x), dy = (A.o.h + B.o.h)/2 + 4 - Math.abs(A.y - B.y); if(dx > .5 && dy > .5) push(A, dx, dy, A.x < B.x ? -1 : 1, A.y <= B.y ? -1 : 1); }
      /* and clear of the title card, the language buttons, the buttons below and the edges */
      for(const A of L){ G.wall.forEach((q, c) => { const dx = c ? A.x + A.o.w/2 + 6 - q.left : q.right + 6 - A.x + A.o.w/2, dy = q.bottom + 6 - A.y + A.o.h/2; if(dx > .5 && dy > .5) push(A, dx, dy, c ? -1 : 1, 1); });
        const hx = A.o.w/2 + 5, x1 = Math.max(hx, Math.min(w - hx, A.x)), y1 = Math.min(G.low - A.o.h/2 - 4, A.y); if(Math.abs(x1 - A.x) + Math.abs(y1 - A.y) > .5) hit = true; A.x = x1; A.y = Math.max(A.o.h/2 + 4, y1); }
      if(!hit) break;
    }
    /* no room for all of them: the ones that still cover another are left out for now (their buttons below are always there) */
    const put = []; for(const A of L){ const hit = (B, q) => (A.o.w + B.w)/2 - Math.abs(A.x - B.x) > q && (A.o.h + B.h)/2 - Math.abs(A.y - B.y) > q, q = A.o.out ? 0 : 1.2, out = !!A.o.w && (put.some(B => hit({ x:B.x, y:B.y, w:B.o.w, h:B.o.h }, q)) || D.some(B => hit({ x:B.x, y:B.y, w:B.o.w, h:B.o.h }, q)) || G.wall.some(B => hit({ x:(B.left + B.right)/2, y:(B.top + B.bottom)/2, w:B.width, h:B.height }, q))); if(!out) put.push(A); if(out !== !!A.o.out){ A.o.out = out; A.o.b.classList.toggle('gone', out); } }
    const ease = fresh || calm ? 1 : 1 - Math.exp(-dt/90); fresh = false;
    for(const { o, x:tx, y:ty, px, py } of L){
      const dx = tx - px - o.ox, dy = ty - py - o.oy; if(Math.abs(dx) + Math.abs(dy) > .4){ o.ox += dx*ease; o.oy += dy*ease; more = true; }else{ o.ox = tx - px; o.oy = ty - py; }
      o.b.style.visibility = z > 1.05 && (px < 0 || px > w || py < 0 || py > h) ? 'hidden' : ''; o.b.style.transform = 'translate(' + (px + o.ox - o.w/2).toFixed(1) + 'px,' + (py + o.oy - o.h/2).toFixed(1) + 'px)';
    }
    if(more || run2) draw();
  }
  function move(to, ms, cb){                                     // glide to a direction, a height, a closeness and a point in the middle
    const id = run2 = ++run, a0 = az, da = to.az === undefined ? 0 : to.az - az, h0 = tilt, dh = to.tilt === undefined ? 0 : to.tilt - tilt, z0 = z, x0 = fx, y0 = fy, t0 = performance.now(); if(calm) ms = 1;
    (function go(){ if(id !== run || dead) return; const k = Math.min(1, (performance.now() - t0)/ms), e = k*k*(3 - 2*k); az = gz = a0 + da*e; tilt = gt = h0 + dh*e; z = z0*Math.pow(to.z/z0, e); fx = x0 + (to.x - x0)*e; fy = y0 + (to.y - y0)*e; if(k >= 1) run2 = 0; draw(); if(k < 1) requestAnimationFrame(go); else if(cb) cb(); })();
  }
  const halt = () => { run++; run2 = 0; touchT = performance.now(); };
  const spot = (p, a, e) => { const k = [az, tilt]; az = a; tilt = e; face(); const [u, t] = at([p[0], p[1] - .5, p[2]]), s = size().s*fit1(); [az, tilt] = k; face(); return { x:u*s/2, y:t*s/2 }; };
  const clamp = () => { const m = size().s*fit1()/2*(1 - 1/z); fx = Math.max(-m, Math.min(m, fx)); fy = Math.max(-m, Math.min(m, fy)); };
  const intro = () => move({ az:start, z:1, x:0, y:0 }, 1700);
  if(document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { if(dead) return; for(const o of names.concat(dims)) o.w = 0; geo = null; draw(); });      // the names were measured in the spare font
  return {
    first, ready:model, draw, resume(){}, lost(){                                                 // the phone took the graphics away: the still picture stands in until they are back
      bufs = null; for(const k in tex) delete tex[k]; live = false; el.style.objectPosition = '-9999px 0'; if(dead) return; if(!still) photo(); run++; run2 = 0; az = gz = rest0; tilt = gt = C.el; z = 1; fx = fy = 0; fresh = true; draw(); }, found(){ if(mesh) wake().catch(() => {}); }, relay(){ geo = hue = null; draw(); }, resize(){ geo = hue = null; draw(); },
    end(){ dead = true; run++; if(still) still.remove(); if(x && PG.on){ if(bufs){ x.deleteBuffer(bufs.v); x.deleteBuffer(bufs.i); } for(const k in tex) if(tex[k].t) x.deleteTexture(tex[k].t); } box.textContent = ''; }, hide(){ run++; run2 = 0; },
    words(){ for(const o of names.concat(dims)){ o.b.textContent = o.v[lang]; o.w = 0; } for(const o of names) o.b.style.display = o.v.x && set ? 'none' : ''; geo = null; fresh = true; draw(); },
    extras(on){ const s = on ? '' : '-n'; if(s === (want2 === null ? set : want2)) return; if(still) still.src = file(s + '.webp'); const me = this; want2 = s; skin(s).then(() => { if(dead || want2 !== s) return; set = s; me.words(); sharp(); }, () => {}); for(const o of names) o.b.style.display = o.v.x && s ? 'none' : ''; },
    show(from){ lastT = 0; geo = null; fresh = true; if(from){ shown = true; az = gz = live ? near(-from.yaw) : rest0; z = 3; const p = spot(from.pos, az, tilt); fx = p.x; fy = p.y; move({ z:1, x:0, y:0 }, 620); }
      else{ z = 1; fx = fy = 0; draw(); if(!shown){ shown = true; if(live && !calm) intro(); } } },
    enter(to, cb){ const a = live ? az + norm(-to.yaw - az) : az; move({ az:a, z:3.4, ...spot(to.pos, a, tilt) }, 620, cb); },
    back(){ move({ z:1, x:0, y:0 }, 400); },
    drag(dx, dy){ halt(); if(!live) return; const k = z > 1 ? .4/Math.sqrt(z) : .4; gz -= dx*k; gt = Math.max(LO, Math.min(HI, gt + dy*k)); draw(); },
    pan(dx, dy){ halt(); fx -= dx/z; fy -= dy/z; clamp(); draw(); },
    zoom(k, px, py){ halt(); const z0 = z; z = Math.max(1, Math.min(4, z*k)); if(px !== undefined){ const G = size(); fx += (px - G.cx)*(1/z0 - 1/z); fy += (py - G.cy)*(1/z0 - 1/z); } clamp(); sharp(); draw(); },
    get probe(){ return { az, gz, tilt, z, live, set, q:q1, tex:tex[set] ? tex[set].w : 0, tris:mesh ? mesh.I.length/3 : 0 }; }
  };
}
function loadPlan(){ return planP || (plan = Spin(ROOM, ROOM.cam.start, typeof bare !== 'undefined' && bare), plan.words(), planP = plan.first.catch(e => { plan.end(); plan = planP = null; throw e; })); }
