// ══════════════════════════════════════
//  待办事项 + 逾期爆炸
// ══════════════════════════════════════
window.App = window.App || {};

(() => {
  const STORAGE_KEY = 'calendar_todos';

  function loadTodos() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  }
  function saveTodos(todos) { localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)); }

  function getOverdueTodos() {
    const now = new Date();
    return loadTodos().filter(t => {
      if (t.done) return false;
      return new Date(t.date + 'T' + t.time) < now;
    });
  }

  function getTodosForDate(dateStr) {
    return loadTodos().filter(t => t.date === dateStr);
  }

  function formatDeadline(t) {
    const d = new Date(t.date + 'T' + t.time);
    const m = d.getMonth() + 1, day = d.getDate();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${m}月${day}日 ${hh}:${mm}`;
  }

  function updateBadge() {
    const badge = document.getElementById('todoBadge');
    const overdue = getOverdueTodos();
    const todos = loadTodos().filter(t => !t.done);
    if (overdue.length > 0) {
      badge.textContent = overdue.length;
      badge.className = 'badge overdue';
    } else if (todos.length > 0) {
      badge.textContent = todos.length;
      badge.className = 'badge';
    } else {
      badge.textContent = '';
      badge.className = 'badge';
    }
  }

  // ── 逾期爆炸演出 ──
  function playDoomSequence(overdueTodos) {
    const { megaExplode } = App.fx;
    const overlay = document.getElementById('doomOverlay');
    const doomText = document.getElementById('doomText');
    const doomItems = document.getElementById('doomItems');
    const doomSubtitle = document.getElementById('doomSubtitle');
    const doomCountdown = document.getElementById('doomCountdown');
    const doomHint = document.getElementById('doomHint');
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2;

    doomItems.innerHTML = '';
    overdueTodos.forEach(t => {
      const li = document.createElement('li');
      li.innerHTML = `${t.text}<span class="doom-item-time">截止: ${formatDeadline(t)}</span>`;
      doomItems.appendChild(li);
    });
    doomSubtitle.textContent = `共 ${overdueTodos.length} 项逾期`;

    overlay.classList.add('show');
    App.fx.canvas.style.zIndex = '10001';

    setTimeout(() => {
      doomText.style.transition = 'opacity .6s, transform .6s';
      doomText.style.opacity = '1';
      doomText.style.transform = 'scale(1)';
    }, 800);

    const items = doomItems.querySelectorAll('li');
    items.forEach((li, i) => {
      setTimeout(() => {
        li.style.transition = 'opacity .3s, transform .3s';
        li.style.opacity = '1';
        li.style.transform = 'translateX(0)';
      }, 1500 + i * 200);
    });

    const countdownStart = 1500 + items.length * 200 + 600;

    setTimeout(() => {
      doomText.style.transition = 'opacity .3s';
      doomText.style.opacity = '0';
    }, countdownStart - 200);

    [3, 2, 1].forEach((n, i) => {
      setTimeout(() => {
        doomCountdown.style.opacity = '0';
        doomCountdown.style.transform = 'scale(2)';
        doomCountdown.textContent = n;
        void doomCountdown.offsetWidth;
        doomCountdown.style.transition = 'opacity .25s, transform .25s ease-out';
        doomCountdown.style.opacity = '1';
        doomCountdown.style.transform = 'scale(1)';
        const app = document.getElementById('appRoot');
        app.classList.remove('shake'); void app.offsetWidth;
        app.classList.add('shake');
      }, countdownStart + i * 700);
    });

    const boomTime = countdownStart + 3 * 700 + 200;

    setTimeout(() => {
      doomCountdown.style.opacity = '0';
      megaExplode(cx, cy);
      setTimeout(() => { megaExplode(cx * 0.3, cy * 0.4); megaExplode(cx * 1.7, cy * 0.4); }, 300);
      setTimeout(() => { megaExplode(cx * 0.4, cy * 1.5); megaExplode(cx * 1.6, cy * 1.5); }, 600);
      for (let i = 0; i < 6; i++) {
        setTimeout(() => megaExplode(Math.random() * window.innerWidth, Math.random() * window.innerHeight), 900 + i * 250);
      }
      setTimeout(() => { megaExplode(cx, cy); megaExplode(cx, cy); }, 2500);
    }, boomTime);

    const endTime = boomTime + 3500;
    setTimeout(() => {
      doomHint.style.transition = 'opacity .5s';
      doomHint.style.opacity = '1';
      const dismiss = () => {
        overlay.classList.remove('show');
        App.fx.canvas.style.zIndex = '9999';
        doomText.style.opacity = '0';
        doomText.style.transform = 'scale(.8)';
        doomCountdown.style.opacity = '0';
        doomHint.style.opacity = '0';
        items.forEach(li => { li.style.opacity = '0'; li.style.transform = 'translateX(-20px)'; });
        overlay.removeEventListener('click', dismiss);
      };
      overlay.addEventListener('click', dismiss);
    }, endTime);
  }

  // ── 面板 UI ──
  function renderTodoPanel() {
    const todos = loadTodos();
    const list = document.getElementById('todoList');
    const now = new Date();
    list.innerHTML = '';

    if (todos.length === 0) {
      list.innerHTML = '<div class="todo-empty">暂无待办事项</div>';
      updateBadge();
      return;
    }

    const sorted = [...todos].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time);
    });

    sorted.forEach(todo => {
      const deadline = new Date(todo.date + 'T' + todo.time);
      const isOverdue = !todo.done && deadline < now;

      const li = document.createElement('li');
      li.className = 'todo-item' + (todo.done ? ' done' : '');

      const check = document.createElement('div');
      check.className = 'check';
      check.textContent = todo.done ? '✓' : '';
      check.onclick = () => { todo.done = !todo.done; saveTodos(todos); renderTodoPanel(); };

      const content = document.createElement('div');
      content.className = 'content';
      const textEl = document.createElement('div');
      textEl.className = 'text';
      textEl.textContent = todo.text;
      const meta = document.createElement('div');
      meta.className = 'meta' + (isOverdue ? ' overdue' : '');
      meta.textContent = (isOverdue ? '已逾期 · ' : '') + formatDeadline(todo);
      content.appendChild(textEl);
      content.appendChild(meta);

      const del = document.createElement('button');
      del.className = 'del-btn';
      del.textContent = '×';
      del.onclick = () => {
        const idx = todos.indexOf(todo);
        if (idx > -1) { todos.splice(idx, 1); saveTodos(todos); renderTodoPanel(); }
      };

      li.appendChild(check);
      li.appendChild(content);
      li.appendChild(del);
      list.appendChild(li);
    });
    updateBadge();
  }

  // ── 面板事件 ──
  document.getElementById('todoToggle').onclick = () => {
    document.getElementById('todoOverlay').classList.add('show');
    renderTodoPanel();
  };
  document.getElementById('todoClose').onclick = () => {
    document.getElementById('todoOverlay').classList.remove('show');
  };
  document.getElementById('todoOverlay').onclick = (e) => {
    if (e.target === document.getElementById('todoOverlay'))
      document.getElementById('todoOverlay').classList.remove('show');
  };

  document.getElementById('todoDate').value = new Date().toISOString().slice(0, 10);

  document.getElementById('todoAdd').onclick = () => {
    const text = document.getElementById('todoText').value.trim();
    const date = document.getElementById('todoDate').value;
    const time = document.getElementById('todoTime').value;
    if (!text || !date) return;
    const todos = loadTodos();
    todos.push({ id: Date.now(), text, date, time: time || '23:59', done: false });
    saveTodos(todos);
    document.getElementById('todoText').value = '';
    renderTodoPanel();
  };

  document.getElementById('todoText').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('todoAdd').click();
  });

  // 导出
  App.todo = { loadTodos, saveTodos, getOverdueTodos, getTodosForDate, updateBadge, playDoomSequence, renderTodoPanel };
})();
