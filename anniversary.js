// ══════════════════════════════════════
//  纪念日 + 蛋糕庆祝
// ══════════════════════════════════════
window.App = window.App || {};

(() => {
  const ANNIV_KEY = 'calendar_anniversaries';

  function loadAnnivs() {
    try { return JSON.parse(localStorage.getItem(ANNIV_KEY)) || []; }
    catch { return []; }
  }
  function saveAnnivs(list) { localStorage.setItem(ANNIV_KEY, JSON.stringify(list)); }

  function getTodayAnnivs() {
    const now = new Date();
    const m = now.getMonth() + 1, d = now.getDate();
    return loadAnnivs().filter(a => {
      const ad = new Date(a.date);
      return (ad.getMonth() + 1) === m && ad.getDate() === d;
    });
  }

  function getAnnivsForMD(month, day) {
    return loadAnnivs().filter(a => {
      const ad = new Date(a.date);
      return (ad.getMonth() + 1) === month && ad.getDate() === day;
    });
  }

  function calcYears(dateStr) {
    const origin = new Date(dateStr);
    const now = new Date();
    let years = now.getFullYear() - origin.getFullYear();
    const mDiff = now.getMonth() - origin.getMonth();
    if (mDiff < 0 || (mDiff === 0 && now.getDate() < origin.getDate())) years--;
    return Math.max(0, years);
  }

  // ── 面板 ──
  function renderAnnivPanel() {
    const list = loadAnnivs();
    const ul = document.getElementById('annivList');
    ul.innerHTML = '';

    if (list.length === 0) {
      ul.innerHTML = '<div class="todo-empty">暂无纪念日</div>';
      return;
    }

    const sorted = [...list].sort((a, b) => {
      const da = new Date(a.date), db = new Date(b.date);
      return ((da.getMonth() + 1) * 100 + da.getDate()) - ((db.getMonth() + 1) * 100 + db.getDate());
    });

    const now = new Date();
    sorted.forEach(anniv => {
      const d = new Date(anniv.date);
      const m = d.getMonth() + 1, day = d.getDate(), yr = d.getFullYear();
      const years = calcYears(anniv.date);
      const isToday = (now.getMonth() + 1) === m && now.getDate() === day;

      const li = document.createElement('li');
      li.className = 'anniv-item';

      const icon = document.createElement('div');
      icon.className = 'icon';
      icon.textContent = isToday ? '🎂' : '📅';

      const content = document.createElement('div');
      content.className = 'content';
      const textEl = document.createElement('div');
      textEl.className = 'text';
      textEl.textContent = anniv.name;
      const meta = document.createElement('div');
      meta.className = 'meta';
      meta.textContent = `${yr}年${m}月${day}日` + (years > 0 ? ` · 第${years}年` : ' · 今年设立') + (isToday ? ' · 今天！' : '');
      content.appendChild(textEl);
      content.appendChild(meta);

      const del = document.createElement('button');
      del.className = 'del-btn';
      del.textContent = '×';
      del.onclick = () => {
        const all = loadAnnivs();
        const idx = all.findIndex(a => a.id === anniv.id);
        if (idx > -1) { all.splice(idx, 1); saveAnnivs(all); renderAnnivPanel(); if (App.render) App.render(); }
      };

      li.appendChild(icon);
      li.appendChild(content);
      li.appendChild(del);
      ul.appendChild(li);
    });
  }

  // 面板事件
  document.getElementById('annivToggle').onclick = () => {
    document.getElementById('annivOverlay').classList.add('show');
    renderAnnivPanel();
  };
  document.getElementById('annivClose').onclick = () => {
    document.getElementById('annivOverlay').classList.remove('show');
  };
  document.getElementById('annivOverlay').onclick = (e) => {
    if (e.target === document.getElementById('annivOverlay'))
      document.getElementById('annivOverlay').classList.remove('show');
  };

  document.getElementById('annivDate').value = new Date().toISOString().slice(0, 10);

  document.getElementById('annivAdd').onclick = () => {
    const name = document.getElementById('annivName').value.trim();
    const date = document.getElementById('annivDate').value;
    if (!name || !date) return;
    const list = loadAnnivs();
    list.push({ id: Date.now(), name, date });
    saveAnnivs(list);
    document.getElementById('annivName').value = '';
    renderAnnivPanel();
    if (App.render) App.render();
  };

  document.getElementById('annivName').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('annivAdd').click();
  });

  // ── 蛋糕庆祝演出 ──
  function playCakeSequence(annivList) {
    const { megaExplode, spawnRibbons, particles, canvas } = App.fx;
    const overlay = document.getElementById('cakeOverlay');
    const cakeText = document.getElementById('cakeText');
    const cakeWrapper = document.getElementById('cakeWrapper');
    const cakeHint = document.getElementById('cakeHint');
    const cakeCandles = document.getElementById('cakeCandles');
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2;

    const main = annivList[0];
    const years = calcYears(main.date);
    const allNames = annivList.map(a => a.name).join(' / ');

    document.getElementById('cakeTitle').textContent = '纪念日快乐';
    document.getElementById('cakeYears').textContent = years > 0 ? `第 ${years} 年` : '';
    document.getElementById('cakeName').textContent = allNames;
    document.getElementById('cakeLabel').textContent = years > 0 ? `${years}th` : 'HAPPY';

    cakeCandles.innerHTML = '';
    const candleCount = Math.max(1, Math.min(years || 1, 7));
    for (let i = 0; i < candleCount; i++) {
      const candle = document.createElement('div');
      candle.className = 'candle';
      candle.innerHTML = `<div class="flame" style="animation-delay:${i * 0.1}s"></div><div class="wick"></div>`;
      cakeCandles.appendChild(candle);
    }

    overlay.classList.add('show');
    canvas.style.zIndex = '10001';

    // 阶段2: 中心爆炸 + 飘带
    setTimeout(() => {
      megaExplode(cx, cy);
      for (let i = 0; i < 80; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 15;
        particles.push({
          x: cx + (Math.random() - .5) * 40, y: cy + (Math.random() - .5) * 40,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 5,
          size: 2 + Math.random() * 5, alpha: 1, decay: .008 + Math.random() * .012,
          gravity: .1, color: ['#fff','#ddd','#bbb','#999'][Math.floor(Math.random()*4)],
          rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - .5) * .3,
          shape: Math.random() > .5 ? 'rect' : 'circle'
        });
      }
      spawnRibbons(cx, cy, 35);
    }, 600);

    // 阶段3: 两侧爆炸 + 飘带
    setTimeout(() => {
      megaExplode(cx * 0.4, cy * 0.6);
      megaExplode(cx * 1.6, cy * 0.6);
      spawnRibbons(cx * 0.4, cy * 0.6, 20);
      spawnRibbons(cx * 1.6, cy * 0.6, 20);
    }, 1200);

    // 阶段4: 文字
    setTimeout(() => {
      cakeText.style.transition = 'opacity .8s ease-out, transform .8s ease-out';
      cakeText.style.opacity = '1';
      cakeText.style.transform = 'translateY(0)';
    }, 2500);

    // 阶段5: 蛋糕升起 + 飘带
    setTimeout(() => {
      cakeWrapper.style.transition = 'opacity 1s ease-out, transform 1s cubic-bezier(.34,1.56,.64,1)';
      cakeWrapper.style.opacity = '1';
      cakeWrapper.style.transform = 'translateY(0) scale(1)';
      setTimeout(() => {
        for (let i = 0; i < 40; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2 + Math.random() * 6;
          particles.push({
            x: cx + (Math.random() - .5) * 160, y: cy + 30 + (Math.random() - .5) * 60,
            vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2,
            size: 1 + Math.random() * 3, alpha: 1, decay: .015 + Math.random() * .015,
            gravity: .06, color: ['#fff','#ccc','#888'][Math.floor(Math.random()*3)],
            rotation: 0, rotSpeed: 0, shape: 'circle'
          });
        }
        spawnRibbons(cx - 80, cy + 20, 15);
        spawnRibbons(cx + 80, cy + 20, 15);
      }, 300);
    }, 3300);

    // 阶段6: 烟花 + 飘带雨
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        const fx = cx + (Math.random() - .5) * 300;
        const fy = cy + (Math.random() - .5) * 200 - 50;
        for (let j = 0; j < 20; j++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2 + Math.random() * 5;
          particles.push({
            x: fx, y: fy,
            vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1,
            size: 1 + Math.random() * 2, alpha: 1, decay: .02 + Math.random() * .02,
            gravity: .05, color: Math.random() > .5 ? '#fff' : '#aaa',
            rotation: 0, rotSpeed: 0, shape: 'circle'
          });
        }
        spawnRibbons(fx, fy, 8);
      }, 4000 + i * 600);
    }
    for (let i = 0; i < 8; i++) {
      setTimeout(() => spawnRibbons(Math.random() * window.innerWidth, -20, 6), 2000 + i * 500);
    }

    // 阶段7: 可关闭
    setTimeout(() => {
      cakeHint.style.transition = 'opacity .5s';
      cakeHint.style.opacity = '1';
      const dismiss = () => {
        overlay.classList.remove('show');
        canvas.style.zIndex = '9999';
        cakeText.style.opacity = '0';
        cakeText.style.transform = 'translateY(20px)';
        cakeWrapper.style.opacity = '0';
        cakeWrapper.style.transform = 'translateY(80px) scale(.8)';
        cakeHint.style.opacity = '0';
        overlay.removeEventListener('click', dismiss);
        sessionStorage.setItem('anniv_celebrated_' + new Date().toDateString(), '1');
      };
      overlay.addEventListener('click', dismiss);
    }, 5000);
  }

  // 导出
  App.anniv = { loadAnnivs, saveAnnivs, getTodayAnnivs, getAnnivsForMD, calcYears, playCakeSequence, renderAnnivPanel };
})();
