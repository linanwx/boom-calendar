// ══════════════════════════════════════
//  粒子系统 — 爆炸 / 飘带 / 烟花
// ══════════════════════════════════════
window.App = window.App || {};

(() => {
  const canvas = document.getElementById('boomCanvas');
  const ctx = canvas.getContext('2d');

  const particles = [];
  const shockwaves = [];
  const flashes = [];
  const debris = [];
  const ribbons = [];
  let screenFlash = 0;
  let animRunning = false;

  const RIBBON_COLORS = [
    '#ff4d6d','#ff758f','#c9184a',
    '#4cc9f0','#4895ef','#3f37c9',
    '#f9c74f','#f8961e','#f3722c',
    '#90be6d','#43aa8b','#577590',
    '#b5179e','#7209b7','#560bad',
  ];

  function resizeCanvas() {
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // ── 普通爆炸 ──
  function explode(x, y) {
    const app = document.getElementById('appRoot');
    app.classList.remove('shake');
    void app.offsetWidth;
    app.classList.add('shake');
    setTimeout(() => app.classList.remove('shake'), 600);

    flashes.push({ x, y, r: 10, maxR: 180, alpha: 1, speed: 12 });
    shockwaves.push({ x, y, r: 5, maxR: 220, lineWidth: 6, alpha: 1 });
    setTimeout(() => shockwaves.push({ x, y, r: 5, maxR: 160, lineWidth: 3, alpha: .7 }), 80);

    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 10;
      particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2,
        size: 2 + Math.random() * 6, alpha: 1, decay: .015 + Math.random() * .02,
        gravity: .15, color: Math.random() > .3 ? '#111' : '#666',
        rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - .5) * .3,
        shape: Math.random() > .5 ? 'rect' : 'circle'
      });
    }
    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 6 + Math.random() * 14;
      particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 3,
        size: .8 + Math.random() * 2, alpha: 1, decay: .02 + Math.random() * .03,
        gravity: .1, color: Math.random() > .5 ? '#333' : '#999',
        rotation: 0, rotSpeed: 0, shape: 'circle'
      });
    }
    for (let i = 0; i < 15; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3;
      debris.push({
        x: x + (Math.random() - .5) * 20, y: y + (Math.random() - .5) * 20,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1,
        size: 8 + Math.random() * 20, alpha: .4 + Math.random() * .3,
        decay: .005 + Math.random() * .008, gravity: -.02, color: 'rgba(100,100,100,'
      });
    }
    for (let i = 0; i < 6; i++) {
      const angle = -Math.PI / 2 + (Math.random() - .5) * Math.PI;
      const speed = 4 + Math.random() * 6;
      particles.push({
        x: x + (Math.random() - .5) * 10, y: y + (Math.random() - .5) * 10,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        size: 10 + Math.random() * 4, alpha: 1, decay: .018, gravity: .2, color: '#111',
        rotation: (Math.random() - .5) * .5, rotSpeed: (Math.random() - .5) * .15,
        shape: 'text', text: String(Math.floor(Math.random() * 30) + 1)
      });
    }
    if (!animRunning) { animRunning = true; animLoop(); }
  }

  // ── 超级爆炸 ──
  function megaExplode(x, y) {
    screenFlash = 1.0;

    const app = document.getElementById('appRoot');
    const doom = document.getElementById('doomOverlay');
    const cake = document.getElementById('cakeOverlay');
    [app, doom, cake].forEach(el => {
      if (!el) return;
      el.classList.remove('mega-shake');
      void el.offsetWidth;
      el.classList.add('mega-shake');
      setTimeout(() => el.classList.remove('mega-shake'), 1500);
    });

    flashes.push({ x, y, r: 10, maxR: 600, alpha: 1, speed: 20 });
    setTimeout(() => flashes.push({ x, y, r: 10, maxR: 400, alpha: .8, speed: 15 }), 100);
    setTimeout(() => flashes.push({ x, y, r: 10, maxR: 300, alpha: .6, speed: 12 }), 200);

    shockwaves.push({ x, y, r: 5, maxR: 800, lineWidth: 12, alpha: 1 });
    setTimeout(() => shockwaves.push({ x, y, r: 5, maxR: 600, lineWidth: 8, alpha: .9 }), 100);
    setTimeout(() => shockwaves.push({ x, y, r: 5, maxR: 500, lineWidth: 5, alpha: .7 }), 200);

    for (let i = 0; i < 120; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 5 + Math.random() * 20;
      particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 4,
        size: 3 + Math.random() * 10, alpha: 1, decay: .008 + Math.random() * .015,
        gravity: .12, color: Math.random() > .3 ? '#111' : '#555',
        rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - .5) * .4,
        shape: Math.random() > .4 ? 'rect' : 'circle'
      });
    }

    for (let i = 0; i < 200; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 8 + Math.random() * 25;
      particles.push({
        x: x + (Math.random() - .5) * 30, y: y + (Math.random() - .5) * 30,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 5,
        size: .5 + Math.random() * 3, alpha: 1, decay: .01 + Math.random() * .02,
        gravity: .08, color: ['#111','#333','#666','#999'][Math.floor(Math.random()*4)],
        rotation: 0, rotSpeed: 0, shape: 'circle'
      });
    }

    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 5;
      debris.push({
        x: x + (Math.random() - .5) * 50, y: y + (Math.random() - .5) * 50,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2,
        size: 15 + Math.random() * 40, alpha: .5 + Math.random() * .3,
        decay: .003 + Math.random() * .005, gravity: -.03,
        color: 'rgba(80,80,80,'
      });
    }

    const chars = '你的待办事项未完成！！！'.split('');
    chars.forEach(ch => {
      const a = Math.random() * Math.PI * 2;
      const sp = 6 + Math.random() * 12;
      particles.push({
        x: x + (Math.random() - .5) * 40, y: y + (Math.random() - .5) * 30,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3,
        size: 16 + Math.random() * 14, alpha: 1, decay: .01 + Math.random() * .008,
        gravity: .15, color: '#fff',
        rotation: (Math.random() - .5) * 1, rotSpeed: (Math.random() - .5) * .2,
        shape: 'text', text: ch
      });
    });

    if (!animRunning) { animRunning = true; animLoop(); }
  }

  // ── 彩色飘带 ──
  function spawnRibbons(x, y, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      ribbons.push({
        x: x + (Math.random() - .5) * 60, y: y + (Math.random() - .5) * 40,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 4 - Math.random() * 3,
        width: 3 + Math.random() * 4, length: 18 + Math.random() * 30,
        alpha: 1, decay: .003 + Math.random() * .004,
        gravity: .06 + Math.random() * .03,
        color: RIBBON_COLORS[Math.floor(Math.random() * RIBBON_COLORS.length)],
        rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - .5) * .15,
        wobble: Math.random() * Math.PI * 2, wobbleSpeed: .05 + Math.random() * .08,
        wobbleAmp: .5 + Math.random() * 1.5, curl: .2 + Math.random() * .4,
      });
    }
    if (!animRunning) { animRunning = true; animLoop(); }
  }

  // ── 胜利烟花 ──
  function winFireworks(cells) {
    let delay = 0;
    cells.forEach(el => {
      setTimeout(() => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
        for (let j = 0; j < 6; j++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2 + Math.random() * 4;
          particles.push({
            x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1,
            size: 1.5 + Math.random() * 2, alpha: 1, decay: .025 + Math.random() * .02,
            gravity: .08, color: Math.random() > .5 ? '#111' : '#888',
            rotation: 0, rotSpeed: 0, shape: 'circle'
          });
        }
        if (!animRunning) { animRunning = true; animLoop(); }
      }, delay);
      delay += 40;
    });
  }

  // ── 动画主循环 ──
  function animLoop() {
    const W = window.innerWidth, H = window.innerHeight;
    ctx.clearRect(0, 0, W, H);

    if (screenFlash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${screenFlash})`;
      ctx.fillRect(0, 0, W, H);
      screenFlash -= .03;
    }

    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.r += f.speed; f.alpha -= .04;
      if (f.alpha <= 0) { flashes.splice(i, 1); continue; }
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      grad.addColorStop(0, `rgba(255,255,255,${f.alpha})`);
      grad.addColorStop(.4, `rgba(200,200,200,${f.alpha * .5})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.r += 6; s.alpha -= .02; s.lineWidth *= .97;
      if (s.alpha <= 0 || s.r > s.maxR) { shockwaves.splice(i, 1); continue; }
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${s.alpha})`; ctx.lineWidth = s.lineWidth; ctx.stroke();
    }

    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i];
      d.x += d.vx; d.y += d.vy; d.vy += d.gravity; d.vx *= .99;
      d.alpha -= d.decay; d.size += .3;
      if (d.alpha <= 0) { debris.splice(i, 1); continue; }
      ctx.beginPath(); ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fillStyle = d.color + d.alpha + ')'; ctx.fill();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += p.gravity; p.vx *= .98;
      p.alpha -= p.decay; p.rotation += p.rotSpeed;
      if (p.alpha <= 0) { particles.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
      if (p.shape === 'rect') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * .6);
      } else if (p.shape === 'text') {
        ctx.fillStyle = p.color;
        ctx.font = `700 ${p.size}px -apple-system, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(p.text, 0, 0);
      } else {
        ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color; ctx.fill();
      }
      ctx.restore();
    }

    for (let i = ribbons.length - 1; i >= 0; i--) {
      const r = ribbons[i];
      r.vx *= .99; r.vy += r.gravity; r.vy *= .995;
      r.wobble += r.wobbleSpeed;
      r.vx += Math.sin(r.wobble) * r.wobbleAmp * .1;
      r.x += r.vx; r.y += r.vy;
      r.rotation += r.rotSpeed; r.rotSpeed *= .998;
      r.alpha -= r.decay;
      if (r.alpha <= 0 || r.y > H + 50) { ribbons.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = r.alpha;
      ctx.translate(r.x, r.y); ctx.rotate(r.rotation);
      const cp1x = Math.sin(r.wobble) * r.length * r.curl;
      const cp1y = -r.length * .1;
      const cp2x = Math.sin(r.wobble + 1) * r.length * r.curl * .6;
      const cp2y = r.length * .1;
      ctx.beginPath();
      ctx.moveTo(0, -r.length / 2);
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, 0, r.length / 2);
      ctx.lineWidth = r.width; ctx.lineCap = 'round';
      ctx.strokeStyle = r.color; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(1, -r.length / 2 + 2);
      ctx.bezierCurveTo(cp1x + 1, cp1y + 1, cp2x + 1, cp2y + 1, 1, r.length / 2 - 2);
      ctx.lineWidth = r.width * .3;
      ctx.strokeStyle = `rgba(255,255,255,${r.alpha * .4})`;
      ctx.stroke();
      ctx.restore();
    }

    if (particles.length || shockwaves.length || flashes.length || debris.length || ribbons.length || screenFlash > 0) {
      requestAnimationFrame(animLoop);
    } else {
      animRunning = false;
      ctx.clearRect(0, 0, W, H);
    }
  }

  // 导出
  App.fx = { explode, megaExplode, spawnRibbons, winFireworks, particles, canvas };
})();
