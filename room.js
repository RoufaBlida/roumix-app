/* The living room, alive. One photograph with a depth map, drawn by the graphics card: the camera drifts through it, the TV plays a
   film that lights the room, rain runs down the window, leaves sway, tea steams, the cat breathes. Coordinates: the photo, 1536 by 1024. */
{
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D room, maps, film, app; uniform vec2 size, cam; uniform float t, beat, zoom, blend; uniform vec3 glow; uniform mat3 tv, pc, phone; uniform vec2 shot, shot2; uniform vec3 tint; uniform float who;
in vec2 at; out vec4 color;
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
vec3 on(mat3 m, vec2 p) { vec3 q = m * vec3(p, 1.); vec2 u = q.xy / q.z; vec2 e = min(u, 1. - u); return vec3(u, min(e.x, e.y)); }
float inside(vec3 u, float soft) { return smoothstep(-soft, soft, u.z); }
vec3 scene(vec2 cell, vec2 u, float push) {   // one shot of the film: the camera moves in, water and light keep moving
  float s = 1.16 - .12 * push; u = (u - .5) / s + .5 + vec2(.012 * sin(t * .3), 0.);
  float low = smoothstep(.35, .95, u.y); u += vec2(fbm(u * 7. + vec2(t * .35, t * .12)) - .47, fbm(u * 8. - vec2(t * .28, 5.)) - .47) * (.008 + .016 * low);
  return texture(film, (clamp(u, .004, .996) + cell) * .5).rgb;
}
void main() {
  vec2 uv = (at - .5) / zoom + .5, p = uv;
  for (int i = 0; i < 9; i++) p = mix(p, uv + cam * (texture(maps, p).r - .4), .55);   // nearer things move further
  vec2 q = p * size; vec3 m = texture(maps, p).rgb;
  // Air: leaves and curtains
  float wind = sin(t * .9) * .6 + sin(t * 1.7 + q.y * .012) * .3 + sin(t * .37) * .5;
  q.x += m.b * (wind * 11. + sin(t * 2.3 + q.x * .03) * 2.5); q.y += m.b * sin(t * 1.3 + q.x * .02) * 3.;
  float cur = smoothstep(1312., 1345., q.x) * smoothstep(1512., 1480., q.x) * smoothstep(300., 200., q.y) + smoothstep(690., 705., q.x) * smoothstep(764., 750., q.x) * smoothstep(420., 300., q.y) * (1. - m.b);
  q.x += cur * sin(q.x * .05 + t * .8 + q.y * .006) * 2.2;
  // The cat breathes; the loudspeaker beats
  vec2 c = (q - vec2(1290., 648.)) / vec2(92., 62.); float cat = exp(-dot(c, c) * 1.3); q -= vec2(.25, 1.) * c * 62. * cat * .034 * (sin(t * 1.55) * .5 + .5);
  vec2 w = q - vec2(1425.3, 374.); float cone = smoothstep(24., 14., length(w)); q -= w * cone * .16 * beat;
  p = q / size; vec3 col = texture(room, p).rgb; float glass = m.g;
  // The window: drops that run and leave a trail, rain beyond them, lights that flicker
  if (glass > .01) {
    vec2 off = vec2(0); float wet = 0.;
    for (int k = 0; k < 3; k++) {
      float f = float(k), n = 26. + f * 17.; vec2 g = q / n; float col1 = floor(g.x), r = h1(col1 + f * 31.), v = .16 + .3 * r, y = q.y / 420. - t * v * (.55 + .45 * sin(t * .7 + r * 40.) * .4) + r * 9.; float yy = fract(y), id = h2(vec2(col1, floor(y) + f * 7.));
      if (id > .5) { vec2 d = vec2(fract(g.x) - .5 - .25 * sin(y * 9. + r * 6.), (yy - .12) * 420. / n); float head = smoothstep(.17, .05, length(d * vec2(1., .72))), tail = smoothstep(.09, .02, abs(d.x)) * smoothstep(0., .05, yy - .12) * smoothstep(.75, .15, yy) * .5; off += -d * head * 26. + vec2(-d.x * tail * 18., 0.); wet += head * .5 + tail * .16; }
    }
    vec3 out1 = texture(room, (q + off) / size).rgb; float l = max(out1.r, max(out1.g, out1.b));
    out1 *= 1. + .45 * smoothstep(.35, .8, l) * sin(t * (1.5 + 3. * h2(floor(q / 9.))) + 40. * h2(floor(q / 9.) + 3.));
    vec2 z = vec2(q.x * .32 + q.y * .02, q.y * .012 + t * 2.1); float streak = smoothstep(.93, 1., h2(vec2(floor(z.x), floor(z.y + h1(floor(z.x)) * 20.)))) * smoothstep(.5, .1, abs(fract(z.x) - .5)) * sin(3.1416 * fract(z.y + h1(floor(z.x)) * 20.));
    float bolt = smoothstep(.965, 1., sin(t * .41)) * step(.5, noise(vec2(t * 9., 2.)));
    out1 += vec3(.36, .46, .62) * (streak * .2 + wet * .22) + vec3(.2, .25, .38) * bolt * smoothstep(380., 0., q.y) * .8;
    col = mix(col, out1, glass);
  }
  // The film, and the light it throws into the room
  vec3 u = on(tv, q); float scr = inside(u, .0035); vec2 tc = vec2(66. + 330. * .5, 400.);
  vec3 shotc = mix(scene(shot, u.xy, fract(t / 9.)), scene(shot2, u.xy, fract(t / 9.) - 1.), blend);
  float flick = .9 + .1 * noise(vec2(t * 3., 1.));
  vec3 lum = col * 1.25 + .02; vec2 dl = (q - vec2(330., 560.)) / vec2(520., 330.); float fall = exp(-dot(dl, dl) * .9) * (1. - scr);
  vec2 dw = (q - vec2(236., 400.)) / vec2(330., 300.); float halo = exp(-dot(dw, dw) * 1.6) * (1. - scr);
  col = mix(col, shotc * 1.12 + vec3(.012, .012, .018), scr) + lum * glow * (fall * 1.5 + halo * .5) * flick;
  // The PC shows Roumix; the phone plays a song
  vec3 v = on(pc, q); float ps = inside(v, .005); col = mix(col, texture(app, v.xy).rgb, ps);
  col += lum * tint * exp(-dot((q - vec2(1206., 420.)) / vec2(170., 60.), (q - vec2(1206., 420.)) / vec2(170., 60.))) * .9 * (1. - ps);
  vec3 f = on(phone, q); float fs = inside(f, .03); float bar = step(abs(f.y - .5), .08 + .32 * abs(sin(floor(f.x * 9.) * 2.1 + t * (3. + floor(f.x * 9.) * .37))) * (.35 + .65 * beat)) * step(.25, fract(f.x * 9.)) * step(.08, f.x) * step(f.x, .92);
  col = mix(col, mix(vec3(.05, .09, .13), vec3(.72, .95, .23), bar) + .06, fs * .94); col += lum * vec3(.5, .8, .25) * exp(-length((q - vec2(684., 674.)) / vec2(62., 34.)) * 1.6) * .35 * (1. - fs) * (who == 1. ? 1. : .4);
  vec2 led = q - vec2(341., 591.); col += vec3(1., .42, .3) * exp(-dot(led, led) / 9.) * (.35 + .65 * (who == 2. ? .5 + .5 * sin(t * 5.) : .2));
  // Steam over the mug, dust in the lamplight
  vec2 s = q - vec2(762., 618.); if (s.y < 6. && s.y > -170.) { float up = -s.y / 170., wide = 12. + 30. * up; s.x += (fbm(vec2(up * 3. - t * .42, t * .13)) - .47) * 62. * up; float d = fbm(vec2(s.x * .055, s.y * .024 + t * .75)); col += vec3(.95, .86, .76) * smoothstep(.36, .8, d) * exp(-s.x * s.x / wide / wide * 2.) * smoothstep(0., .1, up) * smoothstep(1., .25, up) * .34; }
  for (int i = 0; i < 16; i++) { float n = float(i); vec2 d = vec2(360. + 520. * h1(n) + 40. * sin(t * .13 + n * 4.), 110. + mod(560. * h1(n + 40.) - t * (3. + 5. * h1(n + 9.)), 560.)); d = q - d; col += vec3(1., .78, .5) * exp(-dot(d, d) / (1.6 + 2.6 * h1(n + 5.))) * .3 * (.5 + .5 * sin(t * .8 + n * 2.)); }
  col *= 1. + .012 * sin(t * 7.3) * exp(-length(q - vec2(505., 190.)) / 260.);
  vec2 g = at - .5; col *= 1. - .55 * dot(g, g) * 1.3; col = pow(max(col, 0.), vec3(1.04)); col += (h2(at * size + fract(t) * 91.) - .5) * .022;   // a little grain also hides banding
  color = vec4(col, 1.);
}`;
const VERT = `#version 300 es
in vec2 a; out vec2 at; void main() { at = vec2(a.x * .5 + .5, .5 - a.y * .5); gl_Position = vec4(a, 0, 1); }`;
/** From the photo to the unit square of a screen that hangs in it. Corners clockwise from the top left. */
function screen(k) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = k, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, h = (dx1 * sy - sx * dy1) / d;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0, e = y1 - y0 + g * y1, f = y3 - y0 + h * y3, i = y0;
  return new Float32Array([f - i * h, i * g - e, e * h - f * g, c * h - b, a - c * g, b * g - a * h, b * i - c * f, c * e - a * i, a * f - b * e]);
}
const LIGHT = [[.27, .23, .17], [.17, .29, .32], [.08, .27, .38], [.32, .19, .10]], CELL = [[0, 0], [1, 0], [0, 1], [1, 1]], TINT = {tv: [.12, .32, .5], phone: [.34, .46, .1], wire: [.5, .24, .18]}, HUE = {tv: '#3fb0ff', phone: '#b8f23a', wire: '#ff8a72'};

/** Starts the room on a canvas. Returns draw(now, source, shift) or null where the graphics card can't. */
window.livingRoom = async function (canvas) {
  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, powerPreference: 'low-power'}); if (!gl) return null;
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const pics = await Promise.all(['/img/room-base.webp', '/img/room-maps.webp', '/img/film.webp'].map(load));
  const make = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(gl.getAttribLocation(pr, 'a')); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), at = Object.fromEntries(['size', 'cam', 't', 'beat', 'zoom', 'blend', 'glow', 'tv', 'pc', 'phone', 'shot', 'shot2', 'tint', 'who'].map(n => [n, U(n)]));
  const desk = document.createElement('canvas'); desk.width = 640; desk.height = 336; const d = desk.getContext('2d');
  const tex = [...pics, desk].map((pic, i) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic); const mip = i !== 1 && i !== 3; if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return x; });
  ['room', 'maps', 'film', 'app'].forEach((n, i) => gl.uniform1i(U(n), i)); gl.uniform2f(at.size, 1536, 1024);
  gl.uniformMatrix3fv(at.tv, false, screen([[58.5, 244], [401.3, 225.3], [403.3, 468], [71.5, 564.5]])); gl.uniformMatrix3fv(at.pc, false, screen([[1102.6, 250.6], [1316.9, 255.6], [1312.6, 368.4], [1099.6, 359.8]])); gl.uniformMatrix3fv(at.phone, false, screen([[649.5, 663], [678.7, 657.4], [718.2, 680], [683.7, 688]]));
  function pc(t, source, beat) {   // Roumix on the PC's screen
    const c = HUE[source], g = d.createLinearGradient(0, 0, 640, 336); g.addColorStop(0, '#16202b'); g.addColorStop(1, '#0b0f14'); d.fillStyle = g; d.fillRect(0, 0, 640, 336); d.lineCap = 'round';
    [c, '#f2f5f8', c].forEach((s, n) => { d.strokeStyle = s; d.globalAlpha = n === 1 ? .85 : .5; d.lineWidth = n === 1 ? 3 : 2; d.beginPath(); for (let x = 16; x <= 330; x += 5) { const y = 168 + Math.sin(x * .05 + t * (3 + n) + n) * Math.sin(x * .021 - t * 1.4) * 74 * (.5 + beat * .6) * Math.sin(Math.PI * (x - 16) / 314); x > 16 ? d.lineTo(x, y) : d.moveTo(x, y); } d.stroke(); });
    d.globalAlpha = 1; d.fillStyle = '#1d2732'; d.beginPath(); d.roundRect(360, 16, 262, 304, 26); d.fill(); d.strokeStyle = '#4c5965'; d.lineWidth = 2; d.stroke();
    d.lineWidth = 12; [['#b8f23a', 120, .46], ['#3fb0ff', 285, .27], ['#ff8a72', 378, .27]].forEach(([s, a, l], n) => { const r = Math.PI / 180, k = .7 + .25 * Math.sin(t * (2 + n) + n * 2) * (.4 + beat * .6); d.strokeStyle = '#33404c'; d.beginPath(); d.arc(491, 140, 84, a * r, (a + l * 270) * r); d.stroke(); d.strokeStyle = s; d.beginPath(); d.arc(491, 140, 84, a * r, (a + l * 270 * k) * r); d.stroke(); });
    d.fillStyle = '#f2f5f8'; d.beginPath(); d.arc(491, 140, 44, 0, 7); d.fill(); d.strokeStyle = '#10151b'; d.lineWidth = 8; const a = -2.3 + Math.sin(t * .7) * .5; d.beginPath(); d.moveTo(491 + Math.cos(a) * 34, 140 + Math.sin(a) * 34); d.lineTo(491 + Math.cos(a) * 20, 140 + Math.sin(a) * 20); d.stroke();
    ['#b8f23a', '#3fb0ff', '#4c5965'].forEach((s, n) => { d.strokeStyle = s; d.lineWidth = 5; d.beginPath(); d.arc(421 + n * 70, 278, 22, 0, 7); d.stroke(); });
  }
  let last = -1, lost = false, was = 0, due = 0, pace = 33, fine = 1, count = 0; canvas.addEventListener('webglcontextlost', () => { lost = true; });
  return (now, source, shift, zoom) => {
    // 30 pictures a second, and never more dots than the photo has: this is by far the heaviest thing on the page
    if (lost) return false; if (now < due - 2 && now >= was) return true; due = Math.max(due + 1000 / 30, now); const t = now / 1000 % 3600, k = Math.min(devicePixelRatio || 1, 1.75) * fine, w = Math.min(1536, Math.round(canvas.clientWidth * k)), h = Math.round(w / 1.5); if (canvas.width !== w) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    // Slower cards draw fewer pixels; one that can't follow even then gets the still picture
    const gap = now - was; was = now; if (gap > 0 && gap < 400) { pace += (gap - pace) * .06; if (++count > 45) { if (pace > 44 && fine > .45) { fine *= .8; count = 0; } else if (pace > 110) return false; } }
    const beat = Math.max(0, Math.sin(t * 9.63 / 2)) ** 6, n = Math.floor(t / 9), blend = Math.min(1, Math.max(0, (t / 9 % 1 - .88) / .12)), a = LIGHT[n % 4], b = LIGHT[(n + 1) % 4];
    if (now - last > 45 || now < last) { last = now; pc(t, source, beat); gl.activeTexture(gl.TEXTURE3); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGB, gl.UNSIGNED_BYTE, desk); }
    gl.uniform1f(at.t, t); gl.uniform1f(at.beat, beat); gl.uniform1f(at.blend, blend); gl.uniform1f(at.zoom, zoom); gl.uniform2f(at.cam, shift[0], shift[1]); gl.uniform2fv(at.shot, CELL[n % 4]); gl.uniform2fv(at.shot2, CELL[(n + 1) % 4]); gl.uniform3fv(at.glow, a.map((x, i) => x + (b[i] - x) * blend)); gl.uniform3fv(at.tint, TINT[source]); gl.uniform1f(at.who, {tv: 0, phone: 1, wire: 2}[source]);
    gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
  };
};
}
