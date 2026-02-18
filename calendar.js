// ══════════════════════════════════════
//  万年历核心 + 农历 + 扫雷 + 启动
// ══════════════════════════════════════
window.App = window.App || {};

(() => {
  const todayDate = new Date();
  let viewYear = todayDate.getFullYear();
  let viewMonth = todayDate.getMonth();
  let selectedDate = new Date(todayDate);

  const $ = id => document.getElementById(id);
  const titleBtn = $('titleBtn');
  const prevBtn = $('prevBtn');
  const nextBtn = $('nextBtn');
  const daysGrid = $('daysGrid');
  const todayBtn = $('todayBtn');

  // ══════════════════════════════════════
  //  农历
  // ══════════════════════════════════════
  const lunarInfo=[0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,0x06566,0x0d4a0,0x0ea50,0x16a95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6,0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x05ac0,0x0ab60,0x096d5,0x092e0,0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,0x14b63,0x09370,0x049f8,0x04970,0x064b0,0x168a6,0x0ea50,0x06aa0,0x1a6c4,0x0aae0,0x092e0,0x0d2e3,0x0c960,0x0d557,0x0d4a0,0x0da50,0x05d55,0x056a0,0x0a6d0,0x055d4,0x052d0,0x0a9b8,0x0a950,0x0b4a0,0x0b6a6,0x0ad50,0x055a0,0x0aba4,0x0a5b0,0x052b0,0x0b273,0x06930,0x07337,0x06aa0,0x0ad50,0x14b55,0x04b60,0x0a570,0x054e4,0x0d160,0x0e968,0x0d520,0x0daa0,0x16aa6,0x056d0,0x04ae0,0x0a9d4,0x0a4d0,0x0d150,0x0f252,0x0d520];
  const tianGan=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  const diZhi=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  const shengXiao=['鼠','牛','虎','兔','龙','蛇','马','羊','猴','鸡','狗','猪'];
  const lunarMonths=['正','二','三','四','五','六','七','八','九','十','冬','腊'];
  const lunarDays=['初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'];

  function lYearDays(y){let s=348;for(let i=0x8000;i>0x8;i>>=1)s+=(lunarInfo[y-1900]&i)?1:0;return s+leapDays(y)}
  function leapMonth(y){return lunarInfo[y-1900]&0xf}
  function leapDays(y){if(leapMonth(y))return(lunarInfo[y-1900]&0x10000)?30:29;return 0}
  function monthDaysL(y,m){return(lunarInfo[y-1900]&(0x10000>>m))?30:29}
  function solarToLunar(yy,mm,dd){let o=Math.floor((Date.UTC(yy,mm,dd)-Date.UTC(1900,0,31))/86400000);let y=1900;for(;y<2101&&o>0;y++)o-=lYearDays(y);if(o<0)o+=lYearDays(--y);const lp=leapMonth(y);let isL=false,m=1;for(;m<13&&o>0;m++){if(lp>0&&m===(lp+1)&&!isL){--m;isL=true;const d=leapDays(y);if(o<d)break;o-=d;isL=false}else{const d=monthDaysL(y,m);if(o<d)break;o-=d}}return{year:y,month:m,day:o+1,isLeap:isL}}
  function ganZhiYear(y){const i=(y-4)%60;return tianGan[i%10]+diZhi[i%12]}
  function getShengXiao(y){return shengXiao[(y-4)%12]}
  function lunarDateStr(l){return(l.isLeap?'闰':'')+lunarMonths[l.month-1]+'月'+lunarDays[l.day-1]}

  const jieQiNames=['小寒','大寒','立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至'];
  const sTermInfo=[0,21208,42467,63836,85337,107014,128867,150921,173149,195551,218072,240693,263343,285989,308563,331033,353350,375494,397447,419210,440795,462224,483532,504758];
  function getJieQi(y,m,d){for(let i=m*2;i<m*2+2;i++){const idx=i%24,sm=Math.floor(idx/2);if(sm!==m)continue;const t=new Date(31556925974.7*(y-1900)+sTermInfo[idx]*60000);t.setTime(t.getTime()+Date.UTC(1900,0,6,2,5));if(t.getUTCDate()===d)return jieQiNames[idx]}return''}

  const solarFest={'1-1':'元旦','2-14':'情人节','3-8':'妇女节','5-1':'劳动节','6-1':'儿童节','10-1':'国庆节','12-25':'圣诞节'};
  const lunarFest={'1-1':'春节','1-15':'元宵节','5-5':'端午节','7-7':'七夕','8-15':'中秋节','9-9':'重阳节','12-30':'除夕'};
  function getFestival(y,m,d,lunar){return solarFest[`${m+1}-${d}`]||lunarFest[`${lunar.month}-${lunar.day}`]||''}

  // ══════════════════════════════════════
  //  扫雷
  // ══════════════════════════════════════
  const DIFF = { easy: 5, medium: 8, hard: 12 };
  let difficulty = 'easy';
  let mineMap = [], revealMap = [], flagMap = [];
  let cellCount = 0, totalMines = 0;
  let gameState = 'ready', timerInterval = null, elapsed = 0, firstClick = true;
  let gridCols = 7, gridRows = 0, cellElements = [];

  function initMineField(totalCells, safeIdx) {
    totalMines = DIFF[difficulty];
    if (totalMines >= totalCells) totalMines = Math.max(1, totalCells - 1);
    mineMap = new Array(totalCells).fill(false);
    revealMap = new Array(totalCells).fill(false);
    flagMap = new Array(totalCells).fill(false);
    cellCount = totalCells;
    const safeSet = new Set([safeIdx]);
    const sr = Math.floor(safeIdx / gridCols), sc = safeIdx % gridCols;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const nr = sr + dr, nc = sc + dc;
      if (nr >= 0 && nr < gridRows && nc >= 0 && nc < gridCols) safeSet.add(nr * gridCols + nc);
    }
    let placed = 0;
    while (placed < totalMines) {
      const idx = Math.floor(Math.random() * totalCells);
      if (!mineMap[idx] && !safeSet.has(idx)) { mineMap[idx] = true; placed++; }
    }
  }

  function countAdj(idx) {
    const r = Math.floor(idx / gridCols), c = idx % gridCols;
    let n = 0;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < gridRows && nc >= 0 && nc < gridCols && mineMap[nr * gridCols + nc]) n++;
    }
    return n;
  }

  function floodReveal(idx) {
    const stack = [idx];
    while (stack.length) {
      const cur = stack.pop();
      if (revealMap[cur]) continue;
      revealMap[cur] = true; flagMap[cur] = false;
      if (countAdj(cur) === 0) {
        const r = Math.floor(cur / gridCols), c = cur % gridCols;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < gridRows && nc >= 0 && nc < gridCols) {
            const ni = nr * gridCols + nc;
            if (!revealMap[ni] && !mineMap[ni]) stack.push(ni);
          }
        }
      }
    }
  }

  function checkWin() {
    for (let i = 0; i < cellCount; i++) if (!mineMap[i] && !revealMap[i]) return false;
    return true;
  }

  function startTimer() {
    elapsed = 0; clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      elapsed++;
      $('timer').textContent = String(Math.floor(elapsed/60)).padStart(2,'0') + ':' + String(elapsed%60).padStart(2,'0');
    }, 1000);
  }
  function stopTimer() { clearInterval(timerInterval); }

  function updateMineCount() {
    $('mineCount').textContent = `💣 ${Math.max(0, totalMines - flagMap.filter(Boolean).length)}`;
  }
  function updateFace() {
    const f = $('gameFace');
    f.textContent = gameState === 'lost' ? '💀' : gameState === 'won' ? '😎' : '🙂';
  }

  // ══════════════════════════════════════
  //  渲染
  // ══════════════════════════════════════
  function render() {
    titleBtn.textContent = `${viewYear} 年 ${viewMonth + 1} 月`;
    todayBtn.classList.toggle('show', !(viewYear === todayDate.getFullYear() && viewMonth === todayDate.getMonth()));
    renderDays();
    renderInfo(selectedDate);
    updateFace();
    App.todo.updateBadge();
  }

  function renderDays() {
    daysGrid.innerHTML = '';
    cellElements = [];

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();

    const cells = [];
    for (let i = firstDay - 1; i >= 0; i--) cells.push({ day: daysInPrev - i, other: true, y: viewYear, m: viewMonth - 1 });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, other: false, y: viewYear, m: viewMonth });
    const rows = cells.length <= 35 ? 35 : 42;
    for (let i = 1; cells.length < rows; i++) cells.push({ day: i, other: true, y: viewYear, m: viewMonth + 1 });

    gridRows = cells.length / gridCols;

    if (mineMap.length !== cells.length) {
      gameState = 'ready'; firstClick = true;
      mineMap = new Array(cells.length).fill(false);
      revealMap = new Array(cells.length).fill(false);
      flagMap = new Array(cells.length).fill(false);
      cellCount = cells.length;
      totalMines = DIFF[difficulty];
      stopTimer(); elapsed = 0; $('timer').textContent = '00:00';
    }
    updateMineCount();

    const now = new Date();
    const { explode, winFireworks } = App.fx;

    cells.forEach((cell, idx) => {
      const realDate = new Date(cell.y, cell.m, cell.day);
      const ry = realDate.getFullYear(), rm = realDate.getMonth(), rd = realDate.getDate();
      const dateStr = `${ry}-${String(rm+1).padStart(2,'0')}-${String(rd).padStart(2,'0')}`;

      const el = document.createElement('div');
      el.className = 'day';
      if (cell.other) el.classList.add('other-month');
      if (ry === todayDate.getFullYear() && rm === todayDate.getMonth() && rd === todayDate.getDate()) el.classList.add('today');

      if (revealMap[idx]) {
        el.classList.add('revealed');
        if (mineMap[idx]) {
          el.classList.add('mine-hit', 'crater');
          el.innerHTML = '<span class="mine-icon">💥</span>';
        } else {
          const c = countAdj(idx);
          el.innerHTML = `<span class="date-num">${rd}</span>` + (c > 0 ? `<span class="mine-num">${c}</span>` : '');
          if (c > 0) el.classList.add('n' + Math.min(c, 5));
        }
      } else {
        el.classList.add('covered');
        el.innerHTML = `<span class="date-num">${rd}</span>`;
        if (flagMap[idx]) el.innerHTML += '<span class="flag">🚩</span>';
        if (gameState === 'lost' && mineMap[idx] && !flagMap[idx]) {
          el.classList.remove('covered'); el.classList.add('mine-show');
          el.innerHTML = '<span class="mine-icon">💣</span>';
        }
      }

      // 指示点
      const dateTodos = App.todo.getTodosForDate(dateStr);
      if (dateTodos.length > 0) {
        const dot = document.createElement('div');
        dot.className = 'todo-dot';
        if (dateTodos.some(t => !t.done && new Date(t.date + 'T' + t.time) < now)) dot.classList.add('overdue');
        el.appendChild(dot);
      }
      if (App.anniv.getAnnivsForMD(rm + 1, rd).length > 0) {
        const adot = document.createElement('div');
        adot.className = 'anniv-dot';
        el.appendChild(adot);
      }

      // 左键
      el.addEventListener('click', e => {
        e.preventDefault();
        if (gameState === 'won' || gameState === 'lost') return;
        if (revealMap[idx] || flagMap[idx]) return;
        if (firstClick) { firstClick = false; initMineField(cells.length, idx); gameState = 'playing'; startTimer(); updateFace(); }
        if (mineMap[idx]) {
          revealMap[idx] = true; gameState = 'lost'; stopTimer();
          const rect = el.getBoundingClientRect();
          explode(rect.left + rect.width/2, rect.top + rect.height/2);
          const others = [];
          for (let j = 0; j < cellCount; j++) if (j !== idx && mineMap[j]) others.push(j);
          others.forEach((mi, oi) => {
            setTimeout(() => {
              revealMap[mi] = true; renderDays();
              const mEl = cellElements[mi];
              if (mEl) { const r2 = mEl.getBoundingClientRect(); explode(r2.left+r2.width/2, r2.top+r2.height/2); }
            }, 300 + oi * 200);
          });
          renderDays(); updateFace(); return;
        }
        floodReveal(idx);
        if (checkWin()) {
          gameState = 'won'; stopTimer(); updateFace();
          setTimeout(() => {
            winFireworks(cellElements.filter((_, i) => revealMap[i]));
            daysGrid.classList.add('win-glow');
            setTimeout(() => daysGrid.classList.remove('win-glow'), 1000);
          }, 100);
        }
        renderDays(); renderInfo(selectedDate);
      });

      // 右键 / 长按标旗
      el.addEventListener('contextmenu', e => {
        e.preventDefault();
        if (gameState === 'won' || gameState === 'lost' || revealMap[idx]) return;
        flagMap[idx] = !flagMap[idx]; renderDays();
      });

      let longPressTimer = null;
      el.addEventListener('touchstart', e => {
        longPressTimer = setTimeout(() => {
          longPressTimer = null;
          e.preventDefault();
          if (gameState === 'won' || gameState === 'lost' || revealMap[idx]) return;
          flagMap[idx] = !flagMap[idx]; renderDays();
        }, 500);
      }, { passive: false });
      el.addEventListener('touchend', () => { if (longPressTimer) clearTimeout(longPressTimer); });
      el.addEventListener('touchmove', () => { if (longPressTimer) clearTimeout(longPressTimer); });

      // 双击
      el.addEventListener('dblclick', e => {
        e.preventDefault();
        if (gameState !== 'playing' || !revealMap[idx]) return;
        const cnt = countAdj(idx);
        const r = Math.floor(idx / gridCols), c = idx % gridCols;
        let fc = 0; const nb = [];
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < gridRows && nc >= 0 && nc < gridCols) {
            const ni = nr * gridCols + nc;
            if (flagMap[ni]) fc++; nb.push(ni);
          }
        }
        if (fc === cnt) {
          let hit = false;
          nb.forEach(ni => {
            if (!revealMap[ni] && !flagMap[ni]) {
              if (mineMap[ni]) { hit = true; revealMap[ni] = true; } else floodReveal(ni);
            }
          });
          if (hit) {
            gameState = 'lost'; stopTimer(); renderDays(); updateFace();
            nb.forEach(ni => {
              if (mineMap[ni] && revealMap[ni]) {
                const mEl = cellElements[ni];
                if (mEl) { const r2 = mEl.getBoundingClientRect(); explode(r2.left+r2.width/2, r2.top+r2.height/2); }
              }
            });
          } else if (checkWin()) { gameState = 'won'; stopTimer(); updateFace(); }
          renderDays();
        }
      });

      el.addEventListener('mouseenter', () => {
        if (revealMap[idx]) { selectedDate = realDate; renderInfo(selectedDate); }
      });

      daysGrid.appendChild(el);
      cellElements.push(el);
    });
  }

  function renderInfo(date) {
    const y = date.getFullYear(), m = date.getMonth(), d = date.getDate();
    const dayNames = ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];
    const lunar = solarToLunar(y, m, d);
    $('dateFull').textContent = `${y}年${m+1}月${d}日 ${dayNames[date.getDay()]}`;
    let detail = `<span>农历 ${lunarDateStr(lunar)}</span><span>${ganZhiYear(lunar.year)}年（${getShengXiao(lunar.year)}）</span>`;
    const jq = getJieQi(y, m, d); if (jq) detail += `<span>节气：${jq}</span>`;
    const fest = getFestival(y, m, d, lunar); if (fest) detail += `<span>${fest}</span>`;
    $('dateDetail').innerHTML = detail;
  }

  // ══════════════════════════════════════
  //  事件
  // ══════════════════════════════════════
  function resetGame() {
    gameState = 'ready'; firstClick = true;
    mineMap = []; revealMap = []; flagMap = [];
    stopTimer(); elapsed = 0; $('timer').textContent = '00:00';
    render();
  }

  prevBtn.addEventListener('click', () => { viewMonth--; if (viewMonth < 0) { viewMonth = 11; viewYear--; } resetGame(); });
  nextBtn.addEventListener('click', () => { viewMonth++; if (viewMonth > 11) { viewMonth = 0; viewYear++; } resetGame(); });
  titleBtn.addEventListener('click', () => { viewYear = todayDate.getFullYear(); viewMonth = todayDate.getMonth(); selectedDate = new Date(todayDate); resetGame(); });
  todayBtn.addEventListener('click', () => { viewYear = todayDate.getFullYear(); viewMonth = todayDate.getMonth(); selectedDate = new Date(todayDate); resetGame(); });
  $('gameFace').addEventListener('click', resetGame);

  document.querySelectorAll('#diffBar button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#diffBar button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      difficulty = btn.dataset.diff;
      resetGame();
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') prevBtn.click();
    else if (e.key === 'ArrowRight') nextBtn.click();
    else if (e.key === 'r' || e.key === 'R') resetGame();
  });

  // 暴露 render 给其他模块
  App.render = render;

  // ══════════════════════════════════════
  //  启动
  // ══════════════════════════════════════
  render();

  setTimeout(() => {
    const todayAnnivs = App.anniv.getTodayAnnivs();
    const celebrated = sessionStorage.getItem('anniv_celebrated_' + new Date().toDateString());
    if (todayAnnivs.length > 0 && !celebrated) {
      App.anniv.playCakeSequence(todayAnnivs);
      setTimeout(() => {
        const overdue = App.todo.getOverdueTodos();
        if (overdue.length > 0) App.todo.playDoomSequence(overdue);
      }, 8000);
    } else {
      const overdue = App.todo.getOverdueTodos();
      if (overdue.length > 0) App.todo.playDoomSequence(overdue);
    }
  }, 500);
})();
