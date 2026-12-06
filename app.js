/**
 * DreamGame — describe a game, get a playable game. The text model writes one
 * self-contained HTML file; it runs in a sandboxed iframe. Sign-in is
 * Pollinations Connect, so the visitor spends their own pollen.
 */
(function () {
  const el = (id) => document.getElementById(id);
  const widget = document.querySelector('polli-connect');
  const key = () => (widget && widget.apiKey ? widget.apiKey : null);
  const MODEL = 'openai';
  const SYSTEM = [
    'You are a tiny game studio.',
    'The user describes a game. Return ONLY one complete, self-contained HTML document.',
    'No markdown, no explanation, no code fences.',
    'Use a <canvas> that scales to the iframe, requestAnimationFrame, and a visible score.',
    'Support keyboard (Arrow keys and WASD) and pointer/touch controls.',
    'No external assets, no network requests, no localStorage, no popups, no alerts.',
    'Keep it under 250 lines. Include a short title, a score, and a restart on game over.',
    'Make it fun in 30 seconds and playable on a phone.',
  ].join(' ');

  const DEMO = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#070b18;font-family:ui-sans-serif,system-ui,sans-serif;color:#eef2ff}
canvas{display:block;width:100%;height:100%}
.hud{position:fixed;top:12px;left:14px;font:700 14px/1 ui-sans-serif;letter-spacing:.04em;color:#eef2ff;text-shadow:0 2px 8px #000}
.over{position:fixed;inset:0;display:grid;place-items:center;background:rgba(7,11,24,.78);backdrop-filter:blur(3px)}
.over div{text-align:center;padding:24px}
h1{margin:0 0 6px;font-size:clamp(28px,6vw,46px);letter-spacing:-.03em}
p{margin:0 0 16px;color:#93a0c8;font-size:14px}
button{font:700 15px/1 ui-sans-serif;padding:12px 18px;border:0;border-radius:12px;background:linear-gradient(135deg,#ffd166,#ff9f43);color:#201400;cursor:pointer}
</style>
</head>
<body>
<canvas id="c"></canvas>
<div class="hud" id="hud">score 0 · lives 3</div>
<div class="over" id="over"><div><h1>Catch the stars</h1><p>Move with arrows / WASD / drag. Catch the falling stars.</p><button id="go">Play</button></div></div>
<script>
(() => {
  const c = document.getElementById('c'), x = c.getContext('2d');
  const hud = document.getElementById('hud'), over = document.getElementById('over');
  let W = 0, H = 0, dpr = 1;
  function fit() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = c.clientWidth; H = c.clientHeight;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', fit); fit();
  let player = { x: W / 2, w: 86, h: 12, y: H - 34 };
  let stars = [], score = 0, lives = 3, playing = false, last = 0, spawn = 0;
  const keys = new Set();
  addEventListener('keydown', (e) => { keys.add(e.key); if (e.key === ' ') e.preventDefault(); });
  addEventListener('keyup', (e) => keys.delete(e.key));
  function point(e) {
    const r = c.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    player.x = Math.max(player.w / 2, Math.min(W - player.w / 2, p.clientX - r.left));
  }
  addEventListener('pointermove', point);
  addEventListener('touchmove', (e) => { point(e); e.preventDefault(); }, { passive: false });
  function reset() {
    player = { x: W / 2, w: 86, h: 12, y: H - 34 };
    stars = []; score = 0; lives = 3; playing = true; last = performance.now(); spawn = 0;
    over.hidden = true; hud.textContent = 'score 0 · lives 3';
  }
  document.getElementById('go').onclick = reset;
  function star() {
    const r = 5 + Math.random() * 7;
    return { x: r + Math.random() * (W - 2 * r), y: -r, r, v: 70 + Math.random() * 90, a: Math.random() * 6 };
  }
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    if (playing) {
      const speed = 620 * dt;
      if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) player.x -= speed;
      if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) player.x += speed;
      player.x = Math.max(player.w / 2, Math.min(W - player.w / 2, player.x));
      spawn -= dt;
      if (spawn <= 0) { stars.push(star()); spawn = 0.45 + Math.random() * 0.35; }
      for (const s of stars) { s.y += s.v * dt; s.a += dt * 3; }
      for (const s of stars) {
        if (s.y + s.r >= player.y && s.y - s.r <= player.y + player.h && Math.abs(s.x - player.x) < player.w / 2 + s.r) {
          s.dead = true; score += 1;
        } else if (s.y - s.r > H) { s.dead = true; lives -= 1; }
      }
      stars = stars.filter((s) => !s.dead);
      hud.textContent = 'score ' + score + ' · lives ' + lives;
      if (lives <= 0) {
        playing = false; over.hidden = false;
        over.querySelector('h1').textContent = 'Score ' + score;
        over.querySelector('p').textContent = 'Nice. Play again?';
      }
    }
    x.fillStyle = '#070b18'; x.fillRect(0, 0, W, H);
    for (const s of stars) {
      x.save(); x.translate(s.x, s.y); x.rotate(s.a);
      x.fillStyle = '#ffd166'; x.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? s.r * 0.45 : s.r;
        const a = Math.PI * i / 5;
        x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      x.closePath(); x.fill(); x.restore();
    }
    x.fillStyle = '#7c5cff'; x.beginPath();
    if (x.roundRect) x.roundRect(player.x - player.w / 2, player.y, player.w, player.h, 6);
    else x.rect(player.x - player.w / 2, player.y, player.w, player.h);
    x.fill();
    requestAnimationFrame(loop);
  }
  reset(); requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;

  function cleanHtml(text) {
    let s = String(text || '').trim();
    const fence = s.match(/```(?:html)?\s*([\s\S]*?)```/i);
    if (fence) s = fence[1].trim();
    if (!/^<!doctype html/i.test(s)) s = '<!doctype html>\n' + s;
    return s;
  }

  function setGame(html) { el('game').srcdoc = html; }
  function status(t) { el('status').textContent = t; }
  function statusHtml(html) { el('status').innerHTML = html; }

  async function generate() {
    const prompt = el('prompt').value.trim();
    if (!prompt) { status('describe a game first'); return; }
    if (!key()) { status('connect first (top right)'); return; }
    el('make').disabled = true;
    el('again').disabled = true;
    status('writing your game…');
    try {
      const res = await fetch('https://gen.pollinations.ai/v1/chat/completions', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key()}` },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: 'system', content: SYSTEM },
            { role: 'user', content: `Build this game: ${prompt}` },
          ],
          temperature: 0.9,
          max_tokens: 4000,
        }),
      });
      if (res.status === 402) {
        statusHtml('pollen kurang — <a href="https://enter.pollinations.ai/" target="_blank" rel="noopener">top up di dashboard</a>');
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const text = data && data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : '';
      if (!text.trim()) throw new Error('empty answer');
      setGame(cleanHtml(text));
      status('ready — click the preview and play');
    } catch (err) {
      status(`failed: ${err.message}`);
    } finally {
      el('make').disabled = false;
      el('again').disabled = false;
    }
  }

  function demo() { setGame(DEMO); status('demo game — sign in and make your own'); }

  el('make').addEventListener('click', generate);
  el('again').addEventListener('click', generate);
  for (const chip of document.querySelectorAll('.chip')) {
    chip.addEventListener('click', () => {
      el('prompt').value = chip.dataset.p;
      el('prompt').focus();
    });
  }
  demo();
})();
