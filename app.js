/* Dime Dock app.js — router + views */
(function () {
  const $app = document.getElementById('app');
  let TXS = [];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const { INR, INR2, sameDay, dayKey, monthKey, fmtTime, fmtDay, uid, CATS, catById } = K;

  const ICONS = {
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    pie: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A6.5 6.5 0 0 1 20.5 9H15z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    fuel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16"/><path d="M4 21h12"/><path d="M15 9h3a1.5 1.5 0 0 1 1.5 1.5V17a1.5 1.5 0 0 0 3 0V9.5L20 7"/><path d="M8 7h4v4H8z"/></svg>',
    backspace: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h11a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H9l-7-8z"/><path d="m12 9 6 6m0-6-6 6"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16V4m0 0L4 7m3-3 3 3M17 8v12m0 0 3-3m-3 3-3-3"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v14m0 0-5-5m5 5 5-5"/></svg>',
  };

  function avatar(catOrLetter, size) {
    if (typeof catOrLetter === 'object' && catOrLetter) {
      const c = catOrLetter;
      return `<div class="avatar ${size || ''}" style="background:${c.bg};color:${c.color}">${esc(c.letter)}</div>`;
    }
    return '';
  }

  function methodChip(t) {
    if (t.method === 'upi') return `<span class="chip upi">${esc(t.app || 'UPI')}</span>`;
    if (t.method === 'card') return `<span class="chip card">${esc(t.account || 'Card')}</span>`;
    if (t.method === 'cash') return `<span class="chip cash">Cash</span>`;
    if (t.method === 'bank') return `<span class="chip card">Bank</span>`;
    return '';
  }

  function txRow(t, sub) {
    const c = catById(t.category);
    const sign = t.type === 'income' ? '+' : '-';
    const initial = { letter: (t.merchant || '?')[0].toUpperCase(), color: c.color, bg: c.bg };
    return `<div class="tx" data-tx="${t.id}">
      ${avatar(initial, 'sm')}
      <div class="t-main">
        <div class="t-name">${esc(t.merchant)}</div>
        <div class="t-sub">${sub || ''}${methodChip(t)}</div>
      </div>
      <div class="t-amt">${sign}${INR(t.amount)}</div>
    </div>`;
  }

  function nav(active) {
    const item = (id, icon, label) => `<button class="ni ${active === id ? 'on' : ''}" data-nav="${id}">${ICONS[icon]}<span>${label}</span></button>`;
    return `<div class="nav">
      ${item('home', 'home', 'Home')}
      ${item('activity', 'list', 'Activity')}
      <span style="width:64px"></span>
      ${item('insights', 'pie', 'Insights')}
      ${item('accounts', 'gear', 'More')}
    </div>
    <button class="nav-fab" data-nav="add">${ICONS.plus}</button>`;
  }

  function toast(msg) {
    let el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    requestAnimationFrame(() => { el.style.opacity = '1'; });
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0'; }, 1800);
  }

  /* ---------------- Home ---------------- */
  async function viewHome(root) {
    const now = new Date();
    const prof = await DB.kvGet('profile', { name: 'Romit' });
    const budget = await DB.kvGet('budget', { monthly: 38000, cats: {} });
    const rec = await DB.kvGet('recurring', []);
    const mTx = TXS.filter(t => t.type === 'expense' && monthKey(new Date(t.ts)) === monthKey(now));
    const spent = mTx.reduce((s, t) => s + t.amount, 0);
    const left = Math.max(0, budget.monthly - spent);
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysLeft = daysInMonth - now.getDate();
    const safe = daysLeft > 0 ? Math.floor(left / daysLeft) : left;

    // this week bars (Mon..Sun)
    const dow = (now.getDay() + 6) % 7; // 0=Mon
    const monday = new Date(now); monday.setDate(now.getDate() - dow);
    const weekDays = []; const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    for (let i = 0; i < 7; i++) { const d = new Date(monday); d.setDate(monday.getDate() + i); weekDays.push(d); }
    const daySums = weekDays.map(d => TXS.filter(t => t.type === 'expense' && sameDay(new Date(t.ts), d)).reduce((s, t) => s + t.amount, 0));
    const maxSum = Math.max(...daySums, 1);
    const bars = weekDays.map((d, i) => {
      const isToday = sameDay(d, now);
      const h = Math.max(10, Math.round((daySums[i] / maxSum) * 96));
      return `<div class="bcol"><div class="bar ${isToday ? 'today' : ''}" style="height:${h}px"></div><div class="blab ${isToday ? 'today' : ''}">${isToday ? 'Today' : labels[i]}</div></div>`;
    }).join('');

    // categories top 4 by spend
    const byCat = {};
    mTx.forEach(t => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
    const topCats = Object.keys(byCat).sort((a, b) => byCat[b] - byCat[a]).slice(0, 4);
    ['food', 'groc', 'bills', 'shop'].forEach(c => { if (topCats.length < 4 && !topCats.includes(c)) topCats.push(c); });
    const catTiles = topCats.map(cid => {
      const c = catById(cid);
      return `<button class="cat-tile" data-cat="${cid}">${avatar(c)}<span class="ct-name">${esc(c.name)}</span><span class="ct-amt">${INR(byCat[cid] || 0)}</span></button>`;
    }).join('');

    // next bill
    let nextBill = null;
    rec.forEach(r => { let d = r.day - now.getDate(); if (d < 0) d += daysInMonth; if (!nextBill || d < nextBill.days) nextBill = { ...r, days: d }; });
    const loansAll = await DB.loansAll();
    loansAll.filter(l => l.type !== 'card' && !l.autoDebit && l.lastPaidMonth !== monthKey(now)).forEach(l => {
      let d = l.emiDay - now.getDate(); if (d < 0) d += daysInMonth;
      if (!nextBill || d < nextBill.days) nextBill = { name: l.name, amount: l.emi, days: d, loan: true };
    });

    const alertCount = (await buildAlerts(now)).list.filter(a => a.days <= 7).length;
    const recent = [...TXS].filter(t => t.type === 'expense').sort((a, b) => b.ts - a.ts).slice(0, 2);
    const recentHtml = recent.map(t => {
      const d = new Date(t.ts);
      const when = sameDay(d, now) ? fmtTime(d) : (sameDay(d, new Date(now.getTime() - 864e5)) ? 'Yesterday' : fmtDay(d));
      return txRow(t, `${when} · ${esc(catById(t.category).name)} `);
    }).join('');

    root.innerHTML = `<div class="screen">
      <div class="row-between">
        <div>
          <div class="greet-date">${now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</div>
          <div class="greet">Namaste, ${esc(prof.name)}</div>
        </div>
        <div class="greet-right">
          <button class="bell-btn" data-nav="alerts" aria-label="Notifications">${ICONS.bell}${alertCount ? `<span class="bell-badge">${alertCount}</span>` : ''}</button>
          <button class="greet-avatar" data-nav="profile" aria-label="Profile">${esc((prof.name || 'R')[0].toUpperCase())}</button>
        </div>
      </div>
      <div class="month-card" data-nav="budgets">
        <div class="mc-label">SPENT THIS MONTH</div>
        <div class="mc-amt"><span class="rs">₹</span>${Math.round(spent).toLocaleString('en-IN')}</div>
        <div class="mc-sub">${INR(left)} left of ${INR(budget.monthly)} · ${daysLeft} days to go</div>
        <div class="bars">${bars}</div>
      </div>
      <div class="stat-grid">
        <div class="stat-card"><div class="sc-label">SAFE TO SPEND TODAY</div><div class="sc-val accent">${INR(safe)}</div></div>
        <div class="stat-card" data-nav="${nextBill && nextBill.loan ? 'loans' : 'alerts'}"><div class="sc-label">${nextBill && nextBill.loan ? 'NEXT EMI' : 'NEXT BILL'}</div><div class="sc-val">${nextBill ? INR(nextBill.amount) + ' <small>in ' + nextBill.days + 'd</small>' : '—'}</div></div>
      </div>
      <div class="row-between" style="margin-top:26px"><span class="h2">Categories</span><a data-nav="activity" style="font-weight:700">Edit</a></div>
      <div class="cat-grid">${catTiles}</div>
      <div class="row-between" style="margin-top:26px"><span class="h2">Recent</span><a data-nav="activity" style="font-weight:700">See all</a></div>
      <div style="margin-top:14px">${recentHtml || '<div class="empty">No expenses yet</div>'}</div>
    </div>${nav('home')}`;

    root.querySelectorAll('.cat-tile').forEach(el => el.addEventListener('click', () => {
      if (el.dataset.cat === 'car') location.hash = '#/car';
      else location.hash = '#/activity?cat=' + el.dataset.cat;
    }));
  }

  /* ---------------- Activity ---------------- */
  let actFilter = 'All', actQuery = '';
  async function viewActivity(root, params) {
    if (params.get('cat')) { const c = catById(params.get('cat')); actFilter = c.name; }
    const now = new Date();
    const chips = ['All', 'UPI', 'Card', 'Cash', ...CATS.slice(0, 5).map(c => c.name)];

    let list = TXS.filter(t => t.type === 'expense').sort((a, b) => b.ts - a.ts);
    if (actQuery) {
      const q = actQuery.toLowerCase();
      list = list.filter(t => (t.merchant + ' ' + (t.note || '') + ' ' + t.amount).toLowerCase().includes(q));
    }
    if (actFilter !== 'All') {
      list = list.filter(t => {
        if (actFilter === 'UPI') return t.method === 'upi';
        if (actFilter === 'Card') return t.method === 'card';
        if (actFilter === 'Cash') return t.method === 'cash';
        return catById(t.category).name === actFilter || t.category === actFilter.toLowerCase();
      });
    }

    const groups = {};
    list.forEach(t => { const k = dayKey(new Date(t.ts)); (groups[k] = groups[k] || []).push(t); });
    const days = Object.keys(groups).sort().reverse();
    const yest = new Date(now.getTime() - 864e5);
    let body = '';
    days.forEach(k => {
      const d = new Date(k + 'T12:00:00');
      const label = sameDay(d, now) ? 'TODAY' : (sameDay(d, yest) ? 'YESTERDAY' : fmtDay(d).toUpperCase());
      const total = groups[k].reduce((s, t) => s + t.amount, 0);
      body += `<div class="day-head"><span>${label}</span><span>-${INR(total)}</span></div>`;
      body += groups[k].map(t => txRow(t, `${fmtTime(new Date(t.ts))} · ${esc(catById(t.category).name)} `)).join('');
    });

    root.innerHTML = `<div class="screen">
      <div class="row-between"><span class="h-title">Activity</span><button class="icon-btn" id="act-s">${ICONS.search}</button></div>
      <div class="search-box">${ICONS.search}<input id="act-q" placeholder="Search merchant, note or amount" value="${esc(actQuery)}"></div>
      <div class="filter-row">${chips.map(c => `<button class="fchip ${actFilter === c ? 'on' : ''}" data-f="${c}">${c}</button>`).join('')}</div>
      ${body || '<div class="empty">Nothing matches</div>'}
      <div class="hint-card">Tap an expense to edit, split or delete</div>
    </div>${nav('activity')}`;

    root.querySelector('#act-s').addEventListener('click', () => { const q = root.querySelector('#act-q'); q.scrollIntoView({block:'center'}); q.focus(); });
    root.querySelector('#act-q').addEventListener('input', (e) => { actQuery = e.target.value; viewActivity(root, new URLSearchParams()); const inp = root.querySelector('#act-q'); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); });
    root.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { actFilter = b.dataset.f; viewActivity(root, new URLSearchParams()); }));
    bindTxActions(root);
  }

  function bindTxActions(root) {
    root.querySelectorAll('[data-tx]').forEach(el => el.addEventListener('click', () => {
      const t = TXS.find(x => x.id === el.dataset.tx);
      if (!t) return;
      const sh = document.createElement('div');
      sh.className = 'action-sheet';
      sh.innerHTML = `<div class="as-body">
        <div style="font-size:19px;font-weight:800;padding:4px 8px 14px">${esc(t.merchant)} · ${INR(t.amount)}</div>
        <button class="as-btn" data-a="edit">Edit</button>
        <button class="as-btn" data-a="note">Add note</button>
        <button class="as-btn danger" data-a="del">Delete</button>
        <button class="as-btn" data-a="x">Cancel</button>
      </div>`;
      document.body.appendChild(sh);
      sh.addEventListener('click', async (e) => {
        const a = e.target.dataset.a;
        if (e.target === sh || a === 'x') { sh.remove(); return; }
        if (a === 'del') { await DB.delTx(t.id); sh.remove(); toast('Deleted'); route(); }
        if (a === 'edit') { sh.remove(); location.hash = '#/add?edit=' + t.id; }
        if (a === 'note') {
          sh.remove();
          const note = await askText('Note for ' + t.merchant, t.note || '');
          if (note !== null) { t.note = note; await DB.putTx(t); route(); }
        }
      });
    }));
  }
  function formSheet(title, fields, saveLabel, onSave, extra) {
    const sh = document.createElement('div'); sh.className = 'action-sheet';
    const fh = fields.map(f => {
      let inp;
      if (f.type === 'select') inp = `<select class="note-input" id="fs-${f.id}">${f.options.map(o => `<option value="${esc(o[0])}" ${o[0] === f.val ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
      else inp = `<input class="note-input" id="fs-${f.id}" placeholder="${esc(f.ph || '')}" value="${esc(f.val == null ? '' : String(f.val))}" ${f.type === 'number' ? 'type="number" inputmode="decimal"' : ''} ${f.max ? 'maxlength="' + f.max + '"' : ''}>`;
      return `<div class="section-label" style="margin-top:12px">${f.label}</div>${inp}`;
    }).join('');
    const xb = (extra || []).map((x, k) => `<button class="as-btn ${x.danger ? 'danger' : ''}" data-xb="${k}" style="text-align:center">${x.label}</button>`).join('');
    sh.innerHTML = `<div class="as-body" style="padding-bottom:26px;max-height:88vh;overflow-y:auto"><div class="sheet-handle"></div>
      <div style="text-align:center;font-size:20px;font-weight:700;margin-top:4px">${title}</div>${fh}
      <button class="save-btn" id="fs-save" style="margin-top:18px">${saveLabel}</button>${xb}
      <button class="as-btn" data-x="1" style="text-align:center;color:var(--dim)">Cancel</button></div>`;
    document.body.appendChild(sh);
    sh.addEventListener('click', async (e) => {
      if (e.target === sh || e.target.dataset.x) { sh.remove(); return; }
      if (e.target.dataset.xb != null) { sh.remove(); extra[+e.target.dataset.xb].fn(); return; }
      if (e.target.id !== 'fs-save') return;
      const v = {}; fields.forEach(f => { v[f.id] = (sh.querySelector('#fs-' + f.id) || {}).value || ''; });
      const ok = await onSave(v);
      if (ok !== false) sh.remove();
    });
    return sh;
  }
  function confirmSheet(title, sub, label, fn) {
    const sh = document.createElement('div'); sh.className = 'action-sheet';
    sh.innerHTML = `<div class="as-body" style="padding-bottom:26px"><div class="sheet-handle"></div>
      <div style="text-align:center;font-size:20px;font-weight:700;margin-top:4px">${title}</div>
      <div class="dim" style="text-align:center;font-size:14px;margin:8px 12px 14px;line-height:1.45">${sub}</div>
      <button class="as-btn danger" data-ok="1" style="text-align:center">${label}</button>
      <button class="as-btn" data-x="1" style="text-align:center;color:var(--dim)">Cancel</button></div>`;
    document.body.appendChild(sh);
    sh.addEventListener('click', async (e) => {
      if (e.target === sh || e.target.dataset.x) { sh.remove(); return; }
      if (e.target.dataset.ok) { sh.remove(); await fn(); }
    });
  }
  function askText(label, val) {
    return new Promise(res => {
      let done = false;
      const sh = formSheet(label, [{ id: 'v', label: 'NOTE', ph: 'Add a note', val: val || '' }], 'Save', v => { done = true; res(v.v); });
      sh.addEventListener('click', e => { if (!done && (e.target === sh || e.target.dataset.x)) { done = true; res(null); } });
    });
  }
  function shareOut(text, name) {
    try { if (window.KharchaNative && KharchaNative.shareText) { KharchaNative.shareText(text, name || 'Dime Dock'); return true; } } catch (_) {}
    return false;
  }
  async function copyOut(text, ok) {
    try { await navigator.clipboard.writeText(text); toast(ok || 'Copied'); } catch (_) { toast('Could not copy'); }
  }

  /* ---------------- Add ---------------- */
  const addState = { amount: '', cat: 'food', pay: 'upi', kind: 'expense', editId: null, ts: null, cardId: null };
  const CAT_COLORS = ['#f5b04c', '#6ea8fe', '#f06ba8', '#3fd68f', '#a48cf5', '#e5645f', '#3ec9b0', '#d8c94a', '#9aa7b5', '#ff8a5b'];
  function tint(hex) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const m = (c, base) => Math.round(base + (c - base) * 0.2);
    return '#' + [m(r, 10), m(g, 15), m(b, 20)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  function newCatSheet(done) {
    let color = CAT_COLORS[4];
    const sh = document.createElement('div');
    sh.className = 'action-sheet';
    sh.innerHTML = `<div class="as-body" style="padding-bottom:26px">
      <div class="sheet-handle"></div>
      <div style="text-align:center;font-size:20px;font-weight:700;margin-top:4px">New category</div>
      <div style="display:flex;justify-content:center;margin-top:14px"><div class="avatar" id="nc-prev" style="width:64px;height:64px;font-size:26px"></div></div>
      <div class="section-label" style="margin-top:16px">NAME</div>
      <input class="note-input" id="nc-name" maxlength="14" placeholder="e.g. Gym">
      <div class="section-label" style="margin-top:14px">LETTER OR EMOJI</div>
      <input class="note-input" id="nc-letter" maxlength="2" placeholder="G">
      <div class="section-label" style="margin-top:14px">COLOUR</div>
      <div class="nc-colors">${CAT_COLORS.map(c => `<button data-col="${c}" style="background:${c}"></button>`).join('')}</div>
      <button class="save-btn" id="nc-save" style="margin-top:18px">Add category</button>
      <button class="as-btn" data-x="1" style="text-align:center;color:var(--dim)">Cancel</button>
    </div>`;
    document.body.appendChild(sh);
    const nameIn = sh.querySelector('#nc-name'), letIn = sh.querySelector('#nc-letter'), prev = sh.querySelector('#nc-prev');
    const paint = () => {
      const l = (letIn.value || nameIn.value[0] || '?').toUpperCase();
      prev.textContent = l; prev.style.background = tint(color); prev.style.color = color;
      sh.querySelectorAll('[data-col]').forEach(b => b.classList.toggle('on', b.dataset.col === color));
    };
    nameIn.addEventListener('input', paint); letIn.addEventListener('input', paint);
    sh.querySelectorAll('[data-col]').forEach(b => b.addEventListener('click', () => { color = b.dataset.col; paint(); }));
    paint();
    sh.addEventListener('click', async (e) => {
      if (e.target === sh || e.target.dataset.x) { sh.remove(); return; }
      if (e.target.id !== 'nc-save') return;
      const name = nameIn.value.trim();
      if (!name) { toast('Give it a name'); return; }
      const c = { id: 'c_' + uid(), name, letter: (letIn.value || name[0]).toUpperCase(), color, bg: tint(color), custom: true };
      CATS.push(c);
      const all = await DB.kvGet('customCats', []);
      all.push(c); await DB.kvSet('customCats', all);
      sh.remove(); toast('Category added'); done(c);
    });
  }

  async function viewAdd(root, params) {
    const editId = params.get('edit');
    if (editId) {
      const t = TXS.find(x => x.id === editId);
      if (t) { addState.amount = String(t.amount); addState.cat = t.category; addState.pay = t.method; addState.kind = t.type; addState.editId = t.id; addState.ts = t.ts; addState.cardId = t.cardId || null; }
    } else if (!addState._keep) {
      addState.amount = ''; addState.cat = 'food'; addState.pay = 'upi'; addState.kind = 'expense'; addState.editId = null; addState.ts = null; addState.cardId = null;
    }
    addState._keep = false;
    const now = new Date();
    const when = addState.ts ? new Date(addState.ts) : now;
    const p2 = n => String(n).padStart(2, '0');
    const dkey = `${when.getFullYear()}-${p2(when.getMonth() + 1)}-${p2(when.getDate())}`;
    const tkey = `${p2(when.getHours())}:${p2(when.getMinutes())}`;
    const amt = addState.amount || '0';
    const [int, dec] = amt.split('.');
    const amtFmt = Number(int || 0).toLocaleString('en-IN') + (dec !== undefined ? '.' + dec : '');

    const catCells = CATS.map(c => `<button class="cp ${addState.cat === c.id ? 'on' : ''}" data-c="${c.id}">${avatar(c)}<span>${esc(c.name)}</span></button>`).join('') +
      (CATS.some(c => c.custom) ? '' : `<button class="cp" data-newcat="1"><div class="avatar" style="background:transparent;border:1.5px dashed #2a3542;color:var(--dim)">+</div><span>New</span></button>`);

    const accD = await loadAcc();
    const allCards = [...accD.cards, ...accD.banks];
    const listFor = p => p === 'card' ? allCards : accD.banks;
    const defFor = p => { const l = listFor(p); return (l.find(x => x.id === addState.cardId) || (p === 'card' ? accD.cards[0] : accD.banks[0]) || {}); };
    const cardSub = p => { const d = defFor(p); return d.id ? cardLabel(d) : ''; };
    const pays = [
      { id: 'upi', t: 'UPI', s: 'PhonePe' },
      { id: 'card', t: 'Card', s: cardSub('card') },
      { id: 'cash', t: 'Cash', s: '' },
      { id: 'bank', t: 'Bank', s: cardSub('bank') },
    ];
    const payCells = pays.map(p => `<button class="pay-opt ${addState.pay === p.id ? 'on' : ''}" data-p="${p.id}"><div class="po-t ${addState.pay === p.id ? 'on2' : ''}">${p.t}</div>${p.s ? `<div class="po-s">${p.s}</div>` : ''}</button>`).join('');

    root.innerHTML = `<div class="screen add-screen">
      <div class="row-between">
        <button class="icon-btn" data-nav="home"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
        <span style="font-size:21px;font-weight:800">${addState.editId ? 'Edit' : 'Add'} expense</span>
        <span class="icon-btn" style="visibility:hidden"></span>
      </div>
      <div class="seg">
        ${['expense', 'income', 'transfer'].map(k => `<button class="${addState.kind === k ? 'on' : ''}" data-k="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}
      </div>
      <div class="amt-display"><span class="rs">₹</span>${amtFmt}</div>
      <div class="amt-date dt-row">
        <label class="dt-pill"><span>${sameDay(when, now) ? 'Today' : ''}${sameDay(when, now) ? ', ' : ''}${fmtDay(when)}</span><input type="date" id="add-d" value="${dkey}"></label>
        <label class="dt-pill"><span>${fmtTime(when)}</span><input type="time" id="add-t" value="${tkey}"></label>
        ${addState.ts ? '<button class="dt-now" id="add-now">Now</button>' : ''}
      </div>
      <div class="section-label cat-head" style="margin-top:26px"><span>CATEGORY</span>${CATS.some(c => c.custom) ? '<button class="new-pill" data-newcat="1">+ New</button>' : ''}</div>
      <div class="cat-pick ${CATS.some(c => c.custom) ? 'scroll' : ''}">${catCells}</div>
      <div class="section-label" style="margin-top:24px">PAID WITH</div>
      <div class="pay-row">${payCells}</div>
      <div class="pad">
        <button data-n="1">1</button><button data-n="2">2</button><button data-n="3">3</button>
        <button class="pad-fn" data-n="back">${ICONS.backspace}</button>
        <button data-n="4">4</button><button data-n="5">5</button><button data-n="6">6</button>
        <button class="pad-save" data-n="save">Save</button>
        <button data-n="7">7</button><button data-n="8">8</button><button data-n="9">9</button>
        <button class="pad-fn" data-n="neg">+ −</button><button data-n=".">.</button><button data-n="0">0</button><button data-n="00">00</button>
      </div>
    </div>`;

    const selEl = root.querySelector('.cat-pick .cp.on'); if (selEl && selEl.scrollIntoView) selEl.scrollIntoView({ block: 'nearest' });
    const setWhen = () => {
      const d = root.querySelector('#add-d').value, tt = root.querySelector('#add-t').value;
      if (!d || !tt) return;
      const [y, mo, da] = d.split('-').map(Number), [hh, mm] = tt.split(':').map(Number);
      addState.ts = new Date(y, mo - 1, da, hh, mm).getTime(); addState._keep = true; viewAdd(root, new URLSearchParams());
    };
    root.querySelector('#add-d').addEventListener('change', setWhen);
    root.querySelector('#add-t').addEventListener('change', setWhen);
    const nowB = root.querySelector('#add-now'); if (nowB) nowB.addEventListener('click', () => { addState.ts = null; addState._keep = true; viewAdd(root, new URLSearchParams()); });
    root.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { addState.kind = b.dataset.k; addState._keep = true; viewAdd(root, new URLSearchParams()); }));
    root.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { addState.cat = b.dataset.c; addState._keep = true; viewAdd(root, new URLSearchParams()); }));
    root.querySelectorAll('[data-newcat]').forEach(b => b.addEventListener('click', () => newCatSheet((c) => { addState.cat = c.id; addState._keep = true; viewAdd(root, new URLSearchParams()); })));
    root.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => {
      const p = b.dataset.p, l = (p === 'card' || p === 'bank') ? listFor(p) : [];
      const re = () => { addState._keep = true; viewAdd(root, new URLSearchParams()); };
      if ((p === 'card' || p === 'bank') && addState.pay === p && l.length > 1) { pickCardSheet(l, defFor(p).id, (id) => { addState.cardId = id; re(); }); return; }
      addState.pay = p;
      if (p === 'card' || p === 'bank') addState.cardId = defFor(p).id || null; else addState.cardId = null;
      re();
    }));
    root.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', async () => {
      const n = b.dataset.n;
      if (n === 'back') addState.amount = addState.amount.slice(0, -1);
      else if (n === 'save') { await saveAdd(); return; }
      else if (n === 'neg') { /* +/- no-op for expenses */ }
      else if (n === '.') { if (!addState.amount.includes('.')) addState.amount = (addState.amount || '0') + '.'; }
      else {
        const cur = addState.amount.replace('.', '');
        if (cur.length < 7) addState.amount += n;
      }
      addState._keep = true; viewAdd(root, new URLSearchParams());
    }));

    async function saveAdd() {
      const val = parseFloat(addState.amount);
      if (!val || val <= 0) { toast('Enter an amount'); addState._keep = true; viewAdd(root, new URLSearchParams()); return; }
      if (addState.editId) {
        const t = TXS.find(x => x.id === addState.editId);
        Object.assign(t, { amount: Math.round(val * 100) / 100, category: addState.cat, method: addState.pay, type: addState.kind, ts: addState.ts || t.ts, cardId: (addState.pay === 'card' || addState.pay === 'bank') ? (defFor(addState.pay).id || null) : null });
        await DB.putTx(t); toast('Updated');
      } else {
        await DB.putTx({
          id: uid(), type: addState.kind, merchant: addState.kind === 'income' ? 'Income' : 'Manual entry',
          amount: Math.round(val * 100) / 100, category: addState.cat, method: addState.pay,
          app: addState.pay === 'upi' ? 'PhonePe' : '', account: (addState.pay === 'card' || addState.pay === 'bank') ? (defFor(addState.pay).name || '') : '', cardId: (addState.pay === 'card' || addState.pay === 'bank') ? (defFor(addState.pay).id || null) : null,
          note: '', ts: addState.ts || Date.now(), source: 'manual',
        });
        toast('Saved');
      }
      addState.amount = ''; addState._keep = false; location.hash = '#/home';
    }
  }

  /* ---------------- Insights ---------------- */
  let insRange = 'Month', insBar = null, insAllMerch = false, insAllCats = false, insTab = 'insights', cardTab = 'credit';
  function insPeriod(range, now) {
    const y = now.getFullYear(), m = now.getMonth(), d0 = new Date(y, m, now.getDate());
    const end = new Date(d0.getTime() + 864e5);
    if (range === 'Week') { const st = new Date(d0.getTime() - 6 * 864e5); return { st, en: end, pst: new Date(st.getTime() - 7 * 864e5), pen: st, label: 'Last 7 days' }; }
    if (range === '3 months') { const st = new Date(y, m - 2, 1); return { st, en: end, pst: new Date(y, m - 5, 1), pen: st, label: 'Last 3 months' }; }
    if (range === 'Year') { const st = new Date(y, m - 11, 1); return { st, en: end, pst: new Date(y, m - 23, 1), pen: st, label: 'Last 12 months' }; }
    const st = new Date(y, m, 1); return { st, en: end, pst: new Date(y, m - 1, 1), pen: st, label: now.toLocaleDateString('en-IN', { month: 'short' }) + ' so far' };
  }
  function insCsv(list) {
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = [['Date', 'Merchant', 'Category', 'Method', 'Amount', 'Note'].join(',')];
    list.sort((a, b) => a.ts - b.ts).forEach(t => rows.push([dayKey(new Date(t.ts)), q(t.merchant), q(catById(t.category).name), t.method || '', t.amount, q(t.note)].join(',')));
    return rows.join('\n');
  }
  async function loadAcc() {
    const acc = await DB.kvGet('accounts', null);
    let ch = false;
    (acc.cards || []).forEach(c => { if (!c.since) { c.since = Date.now(); c.opening = c.due || 0; c.paid = 0; ch = true; } });
    (acc.banks || []).forEach(b => { if (!b.since) { b.since = Date.now(); b.opening = b.bal || 0; ch = true; } });
    if (ch) await DB.kvSet('accounts', acc);
    return acc;
  }
  function cardOf(t, acc) {
    if (t.cardId) return t.cardId;
    if (t.method === 'card') return acc.cards[0] && acc.cards[0].id;
    if (t.method === 'bank') return acc.banks[0] && acc.banks[0].id;
    return null;
  }
  function cardStats(acc, txs, now) {
    const mk = monthKey(now);
    const mine = id => txs.filter(t => cardOf(t, acc) === id);
    const credit = (acc.cards || []).map(c => {
      const all = mine(c.id), since = all.filter(t => t.type === 'expense' && t.ts >= c.since);
      const spent = since.reduce((s, t) => s + t.amount, 0);
      const used = Math.max(0, (c.opening || 0) + spent - (c.paid || 0));
      const month = all.filter(t => t.type === 'expense' && monthKey(new Date(t.ts)) === mk).reduce((s, t) => s + t.amount, 0);
      return { c, used, avail: Math.max(0, c.limit - used), pct: c.limit ? Math.min(100, Math.round(used / c.limit * 100)) : 0, month, count: since.length };
    });
    const debit = (acc.banks || []).map(b => {
      const all = mine(b.id).filter(t => t.ts >= b.since);
      const out = all.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      const inn = all.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const month = mine(b.id).filter(t => t.type === 'expense' && monthKey(new Date(t.ts)) === mk).reduce((s, t) => s + t.amount, 0);
      return { b, bal: (b.opening || 0) + inn - out, out, inn, month, count: all.length };
    });
    return { credit, debit };
  }
  const cardLabel = (x) => { const n = (x.name || '').replace(/ credit card$/i, '').split(' ')[0]; return n + (x.num ? ' ••' + x.num : ''); };
  function pickCardSheet(list, cur, cb) {
    const sh = document.createElement('div'); sh.className = 'action-sheet';
    sh.innerHTML = `<div class="as-body" style="padding-bottom:26px"><div class="sheet-handle"></div>
      <div style="text-align:center;font-size:20px;font-weight:700;margin:4px 0 8px">Choose card</div>
      ${list.map(x => `<button class="as-btn" data-id="${x.id}" style="display:flex;justify-content:space-between">${esc(x.name)}${x.num ? ' ••' + esc(x.num) : ''}<span style="color:var(--acc)">${x.id === cur ? '✓' : ''}</span></button>`).join('')}
      <button class="as-btn" data-x="1" style="text-align:center;color:var(--dim)">Cancel</button></div>`;
    document.body.appendChild(sh);
    sh.addEventListener('click', (e) => { if (e.target === sh || e.target.dataset.x) { sh.remove(); return; } const id = e.target.closest('[data-id]'); if (id) { sh.remove(); cb(id.dataset.id); } });
  }
  function insHead(right) {
    return `<div class="row-between"><div class="h-tabs"><button class="${insTab === 'insights' ? 'on' : ''}" data-itab="insights">Insights</button><span>/</span><button class="${insTab === 'accounts' ? 'on' : ''}" data-itab="accounts">Accounts</button></div>${right || ''}</div>`;
  }
  function bindHead(root) {
    root.querySelectorAll('[data-itab]').forEach(b => b.addEventListener('click', () => { insTab = b.dataset.itab; viewInsights(root); }));
  }
  async function viewCards(root) {
    const acc = await loadAcc();
    const now = new Date();
    const mo = now.toLocaleDateString('en-IN', { month: 'short' });
    const st = cardStats(acc, TXS, now);
    const fd = ts => new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    let body = '', note = '';
    if (cardTab === 'credit') {
      body = st.credit.map(x => { const cc = x.c;
        return `<div class="cc-card" data-cid="${cc.id}"><div class="cc-top"><span>${esc(cc.name)}</span><span>Due ${cc.dueDate} ${mo}</span></div>
          <div class="cc-amt">${INR(x.used)} <small>used</small></div><div class="cc-num">•••• ${esc(cc.num)}</div></div>
          <div class="limit-card"><div class="row-between"><span class="dim">Credit limit used</span><span class="dim">${INR(x.used)} / ${INR(cc.limit)}</span></div>
          <div class="bar"><div style="width:${x.pct}%;background:linear-gradient(90deg,#35dfa4,#f5b04c)"></div></div>
          <div class="row-between" style="margin-top:12px"><span class="dim">${x.pct}% used</span><span class="dim">${INR(x.avail)} available</span></div>
          <div class="row-between" style="margin-top:12px"><span class="dim">Spent in ${mo}</span><b>${INR(x.month)}</b></div>
          <button class="as-btn" data-pay="${cc.id}" style="margin-top:10px;text-align:center;color:var(--acc)">Record bill payment</button></div>`;
      }).join('') || '<div class="empty" style="margin-top:30px">No credit cards yet</div>';
      if (st.credit.length) note = 'Used = amount when added + expenses you log on the card, minus payments you record.';
    } else {
      body = st.debit.map(x => `<div class="cc-card dc-card" data-bid="${x.b.id}"><div class="cc-top"><span>${esc(x.b.name).toUpperCase()}</span><span>DEBIT</span></div>
          <div class="cc-amt">${INR(x.bal)} <small>balance</small></div><div class="cc-num" style="font-size:16px;letter-spacing:1px">${x.b.num ? '•••• ' + esc(x.b.num) + ' · ' : ''}${esc(x.b.sub || '')}</div></div>
          <div class="limit-card"><div class="row-between"><span class="dim">Spent in ${mo}</span><b>${INR(x.month)}</b></div>
          <div class="row-between" style="margin-top:12px"><span class="dim">Money in, since ${fd(x.b.since)}</span><b>${INR(x.inn)}</b></div>
          <div class="row-between" style="margin-top:12px"><span class="dim">Money out, since ${fd(x.b.since)}</span><b>${INR(x.out)}</b></div></div>`).join('') || '<div class="empty" style="margin-top:30px">No debit cards yet</div>';
      if (st.debit.length) note = 'Balance = balance when added + income, minus expenses you log with this card or Bank.';
    }
    root.innerHTML = `<div class="screen">
      ${insHead(`<button class="icon-btn" id="card-add">${ICONS.plus}</button>`)}
      <div class="filter-row ins-chips" style="margin-top:18px"><button class="fchip ${cardTab === 'credit' ? 'on' : ''}" data-ct="credit">Credit Card</button><button class="fchip ${cardTab === 'debit' ? 'on' : ''}" data-ct="debit">Debit Card</button></div>
      ${body}
      ${note ? `<div class="dim" style="font-size:13.5px;line-height:1.45;margin-top:16px;text-align:center">${note}<br>Only from expenses logged in Dime Dock. No bank sync. Only the last 4 digits are kept.</div>` : ''}
    </div>${nav('insights')}`;
    bindHead(root);
    root.querySelectorAll('[data-ct]').forEach(b => b.addEventListener('click', () => { cardTab = b.dataset.ct; viewInsights(root); }));
    root.querySelectorAll('[data-cid],[data-bid]').forEach(el => el.addEventListener('click', (e) => {
      if (e.target.closest('[data-pay]')) return;
      const id = el.dataset.cid || el.dataset.bid;
      confirmSheet('Remove this card?', 'Your logged expenses stay. Only the card and its balance tracking are removed.', 'Remove card', async () => {
        const acc = await loadAcc(); acc.cards = (acc.cards || []).filter(c => c.id !== id); acc.banks = (acc.banks || []).filter(b => b.id !== id);
        await DB.kvSet('accounts', acc); toast('Card removed'); viewInsights(root);
      });
    }));
    root.querySelector('#card-add').addEventListener('click', () => addCardSheet(cardTab, () => viewInsights(root)));
    root.querySelectorAll('[data-pay]').forEach(b => b.addEventListener('click', () => cardPaySheet(b.dataset.pay, () => viewInsights(root))));
  }
  function cardPaySheet(id, done) {
    const sh = document.createElement('div'); sh.className = 'action-sheet';
    sh.innerHTML = `<div class="as-body" style="padding-bottom:26px"><div class="sheet-handle"></div>
      <div style="text-align:center;font-size:20px;font-weight:700;margin-top:4px">Record bill payment</div>
      <div class="section-label" style="margin-top:14px">AMOUNT PAID TO THE CARD</div>
      <input class="note-input" id="pb-amt" type="number" inputmode="decimal" placeholder="0">
      <button class="save-btn" id="pb-save" style="margin-top:18px">Save</button>
      <button class="as-btn" data-x="1" style="text-align:center;color:var(--dim)">Cancel</button></div>`;
    document.body.appendChild(sh);
    sh.addEventListener('click', async (e) => {
      if (e.target === sh || e.target.dataset.x) { sh.remove(); return; }
      if (e.target.id !== 'pb-save') return;
      const v = +sh.querySelector('#pb-amt').value; if (!(v > 0)) { toast('Enter an amount'); return; }
      const acc = await loadAcc(); const c = acc.cards.find(x => x.id === id); c.paid = (c.paid || 0) + v;
      await DB.kvSet('accounts', acc); sh.remove(); toast('Payment recorded'); done();
    });
  }
  function addCardSheet(kind, done) {
    const credit = kind === 'credit';
    const sh = document.createElement('div'); sh.className = 'action-sheet';
    const f = (id, label, ph, type, extra) => `<div class="section-label" style="margin-top:12px">${label}</div><input class="note-input" id="${id}" placeholder="${ph}" ${type ? 'type="' + type + '" inputmode="decimal"' : ''} ${extra || ''}>`;
    sh.innerHTML = `<div class="as-body" style="padding-bottom:26px;max-height:88vh;overflow-y:auto"><div class="sheet-handle"></div>
      <div style="text-align:center;font-size:20px;font-weight:700;margin-top:4px">Add ${credit ? 'credit' : 'debit'} card</div>
      <div class="dim" style="text-align:center;font-size:13px;margin-top:6px">Only the last 4 digits are kept. Never enter the full number or CVV.</div>
      ${credit ? f('ac-name', 'CARD NAME', 'e.g. SBI Card') + f('ac-num', 'LAST 4 DIGITS', '1234', 'text', 'maxlength="4" inputmode="numeric"') + f('ac-lim', 'CREDIT LIMIT', '100000', 'number') + f('ac-due', 'AMOUNT USED RIGHT NOW', '0', 'number') + f('ac-day', 'BILL DUE DAY OF MONTH', '8', 'number')
               : f('ac-name', 'BANK NAME', 'e.g. SBI Savings') + f('ac-num', 'LAST 4 DIGITS', '1234', 'text', 'maxlength="4" inputmode="numeric"') + f('ac-bal', 'BALANCE RIGHT NOW', '0', 'number') + f('ac-sub', 'UPI ID OR NOTE (OPTIONAL)', 'name@bank')}
      <button class="save-btn" id="ac-save" style="margin-top:18px">Add card</button>
      <button class="as-btn" data-x="1" style="text-align:center;color:var(--dim)">Cancel</button></div>`;
    document.body.appendChild(sh);
    const v = id => (sh.querySelector('#' + id) || {}).value || '';
    sh.addEventListener('click', async (e) => {
      if (e.target === sh || e.target.dataset.x) { sh.remove(); return; }
      if (e.target.id !== 'ac-save') return;
      const name = v('ac-name').trim(); if (!name) { toast('Give it a name'); return; }
      if (/\d{8,}/.test(name.replace(/\s/g, '')) || /\d{8,}/.test(v('ac-sub').replace(/\s/g, ''))) { toast('Do not enter a full card number'); return; }
      const raw = v('ac-num').replace(/\D/g, ''); if (raw.length > 4) { toast('Last 4 digits only'); return; }
      const acc = await loadAcc();
      if (credit) { const due = +v('ac-due') || 0; acc.cards.push({ id: 'cc' + uid(), name: name.toUpperCase(), due, opening: due, paid: 0, since: Date.now(), dueDate: Math.min(28, Math.max(1, +v('ac-day') || 1)), num: raw, limit: +v('ac-lim') || 100000 }); }
      else { const bal = +v('ac-bal') || 0; acc.banks.push({ id: 'b' + uid(), name, sub: v('ac-sub'), bal, opening: bal, since: Date.now(), num: raw, letter: name[0].toUpperCase(), color: '#6ea8fe', bg: '#15293f' }); }
      await DB.kvSet('accounts', acc); sh.remove(); toast('Card added'); done();
    });
  }
  async function viewInsights(root) {
    if (insTab === 'accounts') return viewCards(root);
    const now = new Date();
    const P = insPeriod(insRange, now);
    const inR = (t, a, b) => t.type === 'expense' && t.ts >= a.getTime() && t.ts < b.getTime();
    const mTx = TXS.filter(t => inR(t, P.st, P.en));
    const pTx = TXS.filter(t => inR(t, P.pst, P.pen));
    const total = mTx.reduce((s, t) => s + t.amount, 0);
    const pTotal = pTx.reduce((s, t) => s + t.amount, 0);
    const byCat = {};
    mTx.forEach(t => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
    const allCats = Object.keys(byCat).sort((a, b) => byCat[b] - byCat[a]);
    const cats = insAllCats ? allCats : allCats.slice(0, 4);
    const other = total - cats.reduce((s, c) => s + byCat[c], 0);
    const segs = cats.map(c => ({ id: c, name: catById(c).name, v: byCat[c], color: catById(c).color }));
    if (other > 0.5) segs.push({ id: '', name: 'Other', v: other, color: '#a48cf5' });

    const R = 78, C = 2 * Math.PI * R;
    let acc = 0;
    const arcs = segs.map(s => {
      const frac = total ? s.v / total : 0;
      const off = -acc * C + C * 0.25;
      acc += frac;
      return `<circle class="arc" data-seg="${esc(s.id)}" cx="95" cy="95" r="${R}" fill="none" stroke="${s.color}" stroke-width="26" stroke-dasharray="${frac * C} ${C}" stroke-dashoffset="${off}" style="cursor:pointer"/>`;
    }).join('');
    const legend = segs.map(s => `<div class="li" data-seg="${esc(s.id)}" style="cursor:pointer"><span class="dot" style="background:${s.color}"></span>${esc(s.name)}<b>${total ? Math.round(s.v / total * 100) : 0}%</b></div>`).join('')
      + (insAllCats && allCats.length > 4 ? '<div class="li" data-less="1" style="cursor:pointer;color:var(--acc);font-weight:700">Show fewer</div>' : '');

    // bars
    const buckets = [];
    if (insRange === 'Week') {
      for (let i = 6; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i); buckets.push({ a: d, b: new Date(d.getTime() + 864e5), label: d.toLocaleDateString('en-IN', { weekday: 'short' }).slice(0, 2), full: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }), cur: i === 0 }); }
    } else {
      const n = insRange === 'Year' ? 12 : (insRange === '3 months' ? 3 : 6);
      for (let i = n - 1; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); buckets.push({ a: d, b: new Date(d.getFullYear(), d.getMonth() + 1, 1), label: d.toLocaleDateString('en-IN', { month: 'short' }).slice(0, n > 6 ? 1 : 3), full: d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }), cur: i === 0 }); }
    }
    buckets.forEach(k => { k.sum = TXS.filter(t => inR(t, k.a, k.b)).reduce((s, t) => s + t.amount, 0); });
    if (insBar != null && insBar >= buckets.length) insBar = null;
    const mMax = Math.max(...buckets.map(k => k.sum), 1);
    const mbars = buckets.map((k, i) => `<div class="bcol" data-bar="${i}" style="cursor:pointer"><div class="bar ${k.cur || insBar === i ? 'today' : ''}" style="height:${Math.max(8, Math.round(k.sum / mMax * 110))}px;${insBar != null && insBar !== i ? 'opacity:.55' : ''}"></div><div class="blab ${k.cur || insBar === i ? 'today' : ''}">${k.label}</div></div>`).join('');
    const barTitle = insRange === 'Week' ? 'LAST 7 DAYS' : insRange === 'Year' ? 'LAST 12 MONTHS' : insRange === '3 months' ? 'LAST 3 MONTHS' : 'LAST 6 MONTHS';
    const diff = pTotal ? Math.round((total - pTotal) / pTotal * 100) : 0;
    const vs = { Week: 'prev week', Month: 'last month', '3 months': 'prev 3 months', Year: 'prev year' }[insRange];
    const diffHtml = !pTotal ? '<span class="dim">No earlier data</span>' : diff <= 0 ? `<span class="accent">▼ ${Math.abs(diff)}% vs ${vs}</span>` : `<span style="color:var(--red)">▲ ${diff}% vs ${vs}</span>`;
    const selHtml = insBar != null ? `<div class="dim" style="margin-top:10px;font-size:15px;text-align:center"><b style="color:var(--text)">${esc(buckets[insBar].full)}</b> · ${INR(buckets[insBar].sum)}</div>` : '';

    // merchants
    const byM = {};
    mTx.forEach(t => { (byM[t.merchant] = byM[t.merchant] || { v: 0, n: 0, cat: t.category }); byM[t.merchant].v += t.amount; byM[t.merchant].n++; });
    const mKeys = Object.keys(byM).sort((a, b) => byM[b].v - byM[a].v);
    const tops = insAllMerch ? mKeys.slice(0, 15) : mKeys.slice(0, 2);
    const topHtml = tops.map(m => `<div class="acct-row" data-merch="${esc(m)}" style="cursor:pointer">${avatar({ letter: m[0].toUpperCase(), color: catById(byM[m].cat).color, bg: catById(byM[m].cat).bg }, 'sm')}<div class="t-main" style="flex:1"><div class="t-name" style="font-size:18px;font-weight:700">${esc(m)}</div><div class="t-sub" style="margin-top:4px">${byM[m].n} payment${byM[m].n === 1 ? '' : 's'}</div></div><div class="t-amt" style="font-size:20px;font-weight:800">${INR(byM[m].v)}</div></div>`).join('');

    // callout
    let callout = 'No spending in this period yet.', calCat = '';
    if (allCats.length) {
      calCat = allCats[0];
      const nm = catById(calCat).name, pv = pTx.filter(t => t.category === calCat).reduce((s, t) => s + t.amount, 0);
      const up = pv ? Math.round((byCat[calCat] - pv) / pv * 100) : 0;
      callout = `${nm} is your biggest spend: ${INR(byCat[calCat])}, ${Math.round(byCat[calCat] / total * 100)}% of ${insRange === 'Month' ? 'spending in ' + P.label.replace(' so far', '') : P.label.toLowerCase()}.` + (pv && up >= 15 ? ` That is up ${up}% on the previous period.` : (pv && up <= -15 ? ` That is down ${Math.abs(up)}% on the previous period.` : ''));
    }

    root.innerHTML = `<div class="screen">
      ${insHead(`<button class="icon-btn" id="ins-exp">${ICONS.down}</button>`)}
      <div class="filter-row ins-chips" style="margin-top:18px">${['Week', 'Month', '3 months', 'Year'].map(r => `<button class="fchip ${insRange === r ? 'on' : ''}" data-r="${r}">${r}</button>`).join('')}</div>
      <div class="donut-card">
        <div class="donut-wrap">
          <svg width="190" height="190" viewBox="0 0 190 190">${arcs}</svg>
          <div class="donut-c"><div class="dc-v">${total >= 1000 ? '₹' + (total / 1000).toFixed(1) + 'k' : INR(total)}</div><div class="dc-l">${esc(insRange === 'Month' ? P.label : P.label.replace('Last ', ''))}</div></div>
        </div>
        <div class="legend">${legend || '<div class="dim">No spending</div>'}</div>
      </div>
      <div class="months-card">
        <div class="row-between"><span class="section-label">${barTitle}</span>${diffHtml}</div>
        <div class="bars mbars" ${insRange === 'Year' ? 'style="gap:6px"' : ''}>${mbars}</div>
        ${selHtml}
      </div>
      <div class="row-between" style="margin-top:24px"><span class="h2">Top merchants</span>${mKeys.length > 2 ? `<a id="ins-all" style="font-weight:700;cursor:pointer">${insAllMerch ? 'Top 2' : 'All'}</a>` : ''}</div>
      <div style="margin-top:14px">${topHtml || '<div class="empty">No data yet</div>'}</div>
      <div class="callout" id="ins-call" style="cursor:pointer"><div class="cico">!</div><p>${esc(callout)}</p></div>
    </div>${nav('insights')}`;

    bindHead(root);
    const go = (cat, q) => { actQuery = q || ''; if (cat) { location.hash = '#/activity?cat=' + encodeURIComponent(cat); } else { actFilter = 'All'; location.hash = '#/activity'; } };
    root.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => { insRange = b.dataset.r; insBar = null; insAllMerch = false; insAllCats = false; viewInsights(root); }));
    root.querySelectorAll('[data-bar]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.bar; insBar = insBar === i ? null : i; viewInsights(root); }));
    root.querySelectorAll('[data-seg]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.seg;
      if (id) go(id); else { insAllCats = true; viewInsights(root); }
    }));
    const less = root.querySelector('[data-less]'); if (less) less.addEventListener('click', () => { insAllCats = false; viewInsights(root); });
    root.querySelectorAll('[data-merch]').forEach(b => b.addEventListener('click', () => { actFilter = 'All'; go('', b.dataset.merch); }));
    const all = root.querySelector('#ins-all'); if (all) all.addEventListener('click', () => { insAllMerch = !insAllMerch; viewInsights(root); });
    root.querySelector('#ins-call').addEventListener('click', () => { if (calCat) go(calCat); });
    root.querySelector('#ins-exp').addEventListener('click', () => {
      const csv = insCsv(mTx.slice());
      const sh = document.createElement('div'); sh.className = 'action-sheet';
      sh.innerHTML = `<div class="as-body" style="padding-bottom:26px"><div class="sheet-handle"></div>
        <div style="text-align:center;font-size:20px;font-weight:700;margin-top:4px">Export ${esc(insRange === 'Month' ? P.label : P.label.toLowerCase())}</div>
        <div class="dim" style="text-align:center;margin:8px 0 12px">${mTx.length} expense${mTx.length === 1 ? '' : 's'} · ${INR(total)}</div>
        <button class="as-btn" data-a="copy">Copy as CSV</button>
        ${navigator.share ? '<button class="as-btn" data-a="share">Share</button>' : ''}
        <button class="as-btn" data-x="1" style="text-align:center;color:var(--dim)">Cancel</button></div>`;
      document.body.appendChild(sh);
      sh.addEventListener('click', async (e) => {
        if (e.target === sh || e.target.dataset.x) { sh.remove(); return; }
        const a = e.target.dataset.a; if (!a) return;
        if (!mTx.length) { toast('Nothing to export'); sh.remove(); return; }
        if (a === 'copy') {
          try { await navigator.clipboard.writeText(csv); toast('CSV copied'); }
          catch (_) { const ta = document.createElement('textarea'); ta.value = csv; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('CSV copied'); } catch (__) { toast('Could not copy'); } ta.remove(); }
        } else { try { await navigator.share({ title: 'Dime Dock expenses', text: csv }); } catch (_) {} }
        sh.remove();
      });
    });
  }

  /* ---------------- Car ---------------- */
  async function viewCar(root) {
    const car = await DB.kvGet('car', null);
    const now = new Date();
    const carTx = TXS.filter(t => t.type === 'expense' && t.category === 'car').sort((a, b) => b.ts - a.ts);
    const mCar = carTx.filter(t => monthKey(new Date(t.ts)) === monthKey(now));
    const mTotal = mCar.reduce((s, t) => s + t.amount, 0);
    const fuels = carTx.filter(t => t.fuel);
    const mFuel = mCar.filter(t => t.fuel).reduce((s, t) => s + t.amount, 0);
    let mileage = '—', costKm = '—', km = 0;
    if (fuels.length >= 2) {
      const odoDiff = fuels[0].fuel.odo - fuels[fuels.length - 1].fuel.odo;
      const litres = fuels.slice(0, -1).reduce((s, t) => s + t.fuel.litres, 0);
      if (litres > 0) mileage = (odoDiff / litres).toFixed(1);
      const fuelCost = fuels.slice(0, -1).reduce((s, t) => s + t.amount, 0);
      if (odoDiff > 0) costKm = '₹' + (fuelCost / odoDiff).toFixed(1);
      // km driven this month, from consecutive fills
      for (let i = 0; i < fuels.length - 1; i++) {
        if (monthKey(new Date(fuels[i].ts)) === monthKey(now)) km += fuels[i].fuel.odo - fuels[i + 1].fuel.odo;
      }
    }
    const fuelRows = fuels.slice(0, 2).map(t => {
      const d = new Date(t.ts);
      const when = sameDay(d, now) ? 'Today' : (sameDay(d, new Date(now.getTime() - 864e5)) ? 'Yesterday' : fmtDay(d));
      return `<div class="acct-row"><div class="avatar sm" style="background:#15293f;color:#6ea8fe">${ICONS.fuel}</div>
        <div style="flex:1"><div style="font-size:18px;font-weight:700">${esc(t.merchant)}</div><div class="t-sub" style="margin-top:4px">${when} · ${t.fuel.litres} L · ₹${t.fuel.pricePerL}/L</div></div>
        <div class="t-amt" style="font-size:20px;font-weight:800">-${INR(t.amount)}</div></div>`;
    }).join('');
    const rems = (car.reminders || []).map(r => `<div class="rem-row"><div class="avatar sm" style="background:${r.bg};color:${r.color}">${r.letter}</div>
      <div class="r-main"><div class="r-name">${esc(r.name)}</div><div class="r-sub">${esc(r.sub)}</div></div>
      <div class="r-tag" style="color:${r.tagColor}">${esc(r.tag)}</div></div>`).join('');

    root.innerHTML = `<div class="screen">
      <div class="row-between"><button class="icon-btn" data-nav="home">${ICONS.back}</button><span style="font-size:21px;font-weight:800">Car</span><span class="icon-btn" style="visibility:hidden"></span></div>
      <div class="car-hero">
        <div class="ch-top">${esc(car.model)} · ${esc(car.plate)}</div>
        <div class="ch-amt">${INR(mTotal)} <small>this month</small></div>
        <div class="ch-sub">Fuel ${INR(mFuel)} · Parking ${INR(car.parkingThisMonth || 0)} · ${km ? km + ' km driven' : ''}</div>
      </div>
      <div class="mini-grid">
        <div class="mini"><div class="m-l">Mileage</div><div class="m-v blue">${mileage}</div><div class="m-s">km / litre</div></div>
        <div class="mini"><div class="m-l">Cost per km</div><div class="m-v">${costKm}</div><div class="m-s">fuel only</div></div>
        <div class="mini"><div class="m-l">Odometer</div><div class="m-v">${(car.odometer || 0).toLocaleString('en-IN')}</div><div class="m-s">km</div></div>
      </div>
      <div class="h2" style="margin-top:26px">Reminders</div>
      <div style="margin-top:14px">${rems}</div>
      <div class="row-between" style="margin-top:24px"><span class="h2">Fuel log</span><a id="car-fill" style="font-weight:700">+ Add fill-up</a></div>
      <div style="margin-top:14px">${fuelRows || '<div class="empty">No fill-ups yet</div>'}</div>
      <button class="cta-btn" data-nav="add">+ Add car expense</button>
    </div>`;
    root.querySelector('#car-fill').addEventListener('click', () => formSheet('Add fill-up', [
      { id: 'a', label: 'AMOUNT PAID (₹)', type: 'number' }, { id: 'p', label: 'PRICE PER LITRE (₹)', type: 'number', ph: '100' },
      { id: 'o', label: 'ODOMETER (km)', type: 'number', val: car.odometer || '' }, { id: 'm', label: 'PETROL PUMP (OPTIONAL)', ph: 'Fuel', max: 24 }], 'Save fill-up', async v => {
      const amt = +v.a, ppl = +v.p, odo = Math.round(+v.o);
      if (!(amt > 0) || !(ppl > 0) || !(odo > 0)) { toast('Fill amount, price and odometer'); return false; }
      const prev = fuels[0]; if (prev && odo <= prev.fuel.odo) { toast('Odometer must be above ' + prev.fuel.odo); return false; }
      await DB.putTx({ id: uid(), type: 'expense', merchant: v.m.trim() || 'Fuel', amount: amt, category: 'car', method: 'cash', app: '', account: '', note: '', ts: Date.now(), source: 'manual', fuel: { litres: Math.round(amt / ppl * 100) / 100, pricePerL: ppl, odo } });
      car.odometer = Math.max(car.odometer || 0, odo); await DB.kvSet('car', car); toast('Fill-up saved'); route();
    }));
    const cm = root.querySelector('.ch-top'); if (cm) cm.addEventListener('click', () => formSheet('Your car', [
      { id: 'm', label: 'MODEL', val: car.model, max: 24 }, { id: 'p', label: 'PLATE', val: car.plate, max: 14 }, { id: 'o', label: 'ODOMETER (km)', type: 'number', val: car.odometer }], 'Save', async v => {
      car.model = v.m.trim() || car.model; car.plate = v.p.trim(); car.odometer = Math.max(0, +v.o || 0); await DB.kvSet('car', car); route();
    }));
  }

  /* ---------------- Accounts (More) ---------------- */
  async function buildAlerts(now) {
    const rec = await DB.kvGet('recurring', []);
    const read = await DB.kvGet('alertsSeen', 0);
    const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const away = day => { let d = day - now.getDate(); if (d < 0) d += dim; return d; };
    const list = [];
    rec.forEach(r => list.push({ kind: 'bill', name: r.name, amount: r.amount, day: r.day, days: away(r.day), letter: r.letter, color: r.color, bg: r.bg }));
    (await DB.loansAll()).filter(l => l.type !== 'card' && !l.autoDebit && l.lastPaidMonth !== monthKey(now)).forEach(l => list.push({ kind: 'emi', name: l.name + ' EMI', amount: l.emi, day: l.emiDay, days: away(l.emiDay), letter: l.letter, color: l.color, bg: l.bg, nav: 'loan?id=' + l.id }));
    const acc = await DB.kvGet('accounts', null);
    ((acc && acc.cards) || []).forEach(c => list.push({ kind: 'card', name: c.name + ' bill', amount: c.due, day: c.dueDate, days: away(c.dueDate), letter: 'C', color: '#6ea8fe', bg: '#15293f', nav: 'insights' }));
    list.sort((a, b) => a.days - b.days);
    return { list, read };
  }
  const dueText = d => d === 0 ? 'Due today' : d === 1 ? 'Due tomorrow' : `Due in ${d} days`;
  async function viewAlerts(root) {
    const now = new Date();
    const { list } = await buildAlerts(now);
    const mo = now.toLocaleDateString('en-IN', { month: 'short' });
    const bills = list.filter(a => a.kind === 'bill');
    const soon = list.filter(a => a.days <= 3);
    const row = a => `<div class="acct-row" ${a.nav ? `data-nav="${a.nav}" style="cursor:pointer"` : ''}><div class="avatar sm" style="background:${a.bg};color:${a.color}">${esc(a.letter)}</div>
      <div style="flex:1"><div style="font-size:18px;font-weight:700">${esc(a.name)}</div><div class="t-sub" style="margin-top:4px">${a.kind === 'bill' ? 'Monthly · ' + a.day + ' ' + mo + ' · ' : ''}${dueText(a.days)}</div></div>
      <div style="font-size:20px;font-weight:800">${INR(a.amount)}</div></div>`;
    const notif = soon.map(a => `<div class="notif"><span class="nd ${a.days === 0 ? 'hot' : ''}"></span><div><b>${esc(a.name)}</b> ${a.days === 0 ? 'is due today' : a.days === 1 ? 'is due tomorrow' : 'is due in ' + a.days + ' days'}, ${INR(a.amount)}</div></div>`).join('');
    root.innerHTML = `<div class="screen">
      <div class="row-between"><button class="icon-btn" data-nav="home" aria-label="Back">${ICONS.back}</button><span class="h-title" style="font-size:26px">Notifications</span><span style="width:44px"></span></div>
      <div class="section-label" style="margin-top:22px">NEEDS ATTENTION</div>
      <div class="notif-card">${notif || '<div class="dim" style="padding:6px 2px">Nothing due in the next 3 days.</div>'}</div>
      <div class="h2" style="margin-top:26px">Upcoming bills</div>
      <div style="margin-top:14px">${list.map(row).join('') || '<div class="empty">No bills yet</div>'}</div>
      <div class="dim" style="font-size:13.5px;text-align:center;margin-top:18px">Bills, loan EMIs and card dues from your own data. Nothing is sent anywhere.</div>
    </div>${nav('home')}`;
  }
  async function viewProfile(root) {
    const prof = await DB.kvGet('profile', { name: 'Romit' });
    const acc = await DB.kvGet('accounts', null) || { cards: [], banks: [] };
    const loans = (await DB.loansAll()).filter(l => l.type !== 'card');
    const first = TXS.length ? new Date(Math.min(...TXS.map(t => t.ts))) : new Date();
    const since = first.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    const stat = (v, l) => `<div class="stat-card"><div class="sc-val">${v}</div><div class="sc-label" style="margin-top:6px">${l}</div></div>`;
    root.innerHTML = `<div class="screen">
      <div class="row-between"><button class="icon-btn" data-nav="home" aria-label="Back">${ICONS.back}</button><span class="h-title" style="font-size:26px">Profile</span><span style="width:44px"></span></div>
      <div style="display:flex;flex-direction:column;align-items:center;margin-top:24px">
        <div class="greet-avatar" style="width:92px;height:92px;font-size:40px">${esc((prof.name || 'R')[0].toUpperCase())}</div>
        <div style="font-size:26px;font-weight:800;margin-top:14px">${esc(prof.name)}</div>
        <div class="dim" style="margin-top:4px">Tracking since ${since}</div>
      </div>
      <div class="section-label" style="margin-top:26px">YOUR NAME</div>
      <input class="note-input" id="pf-name" maxlength="20" value="${esc(prof.name)}">
      <button class="save-btn" id="pf-save" style="margin-top:14px">Save name</button>
      <div class="stat-row" style="display:flex;gap:12px;margin-top:22px">${stat(TXS.length, 'ENTRIES')}${stat(acc.cards.length + acc.banks.length, 'CARDS')}${stat(loans.length, 'LOANS')}</div>
      <div class="notif-card" style="margin-top:22px"><div class="dim" style="line-height:1.5">All your data stays on this phone. Dime Dock has no account and no sign-in. Only the last 4 digits of a card are ever kept.</div></div>
    </div>${nav('home')}`;
    root.querySelector('#pf-save').addEventListener('click', async () => {
      const n = root.querySelector('#pf-name').value.trim(); if (!n) { toast('Enter a name'); return; }
      await DB.kvSet('profile', { ...prof, name: n }); toast('Saved'); location.hash = '#/home';
    });
  }

  async function viewAccounts(root) {
    const now = new Date();
    const mTx = TXS.filter(t => t.type === 'expense' && monthKey(new Date(t.ts)) === monthKey(now));
    const row = (letter, color, bg, title, sub, right, attrs) => `<div class="acct-row" ${attrs || ''}><div class="avatar sm" style="background:${bg};color:${color}">${letter}</div>
      <div style="flex:1"><div style="font-size:18px;font-weight:700">${title}</div><div class="t-sub" style="margin-top:4px">${sub}</div></div>${right}</div>`;
    const chev = '<span class="dim" style="font-size:22px">›</span>';
    root.innerHTML = `<div class="screen">
      <div class="row-between"><span class="h-title">More</span></div>
      <div class="section-label" style="margin-top:22px">FEATURES</div>
      <div style="margin-top:12px">
        ${row('L', '#35dfa4', '#0f2f27', 'Loans &amp; EMIs', 'Track loans and pay EMIs', chev, 'data-nav="loans"')}
        ${row('B', '#f5b04c', '#3a2c10', 'Budgets &amp; goals', 'Monthly limits per category', chev, 'data-nav="budgets"')}
        ${row('C', '#6ea8fe', '#15293f', 'Car expenses', 'Fuel, service and more', chev, 'data-nav="car"')}
      </div>
      <div class="section-label" style="margin-top:26px">SETTINGS</div>
      <div style="margin-top:12px">
        ${row('+', '#a48cf5', '#241d3f', 'Add a category', 'Name, letter and colour', chev, 'id="mo-cat"')}
        ${row('↓', '#35dfa4', '#0f2f27', 'Export all expenses', 'Copy as CSV, stays on this phone', chev, 'id="mo-exp"')}
        ${row('⇪', '#6ea8fe', '#15293f', 'Back up data', 'Save everything as a file you keep', chev, 'id="mo-bk"')}
        ${row('⇩', '#f5b04c', '#3a2c10', 'Restore from backup', 'Load a Dime Dock backup file', chev, 'id="mo-rs"')}
        ${row('×', '#e5645f', '#3a1512', 'Start fresh', 'Clear sample data and begin with your own', chev, 'id="mo-fresh"')}
        <input type="file" id="mo-file" accept="application/json,.json,text/plain" style="display:none">
        ${row('i', '#9aa7b5', '#1c2530', 'About Dime Dock', 'Version 1.1 · all data stays on this device', '', '')}
      </div>
    </div>${nav('accounts')}`;
    root.querySelectorAll('[data-nav]').forEach(el => { if (el.classList.contains('acct-row')) el.style.cursor = 'pointer'; });
    root.querySelector('#mo-cat').addEventListener('click', () => newCatSheet(() => {}));
    root.querySelector('#mo-exp').addEventListener('click', async () => {
      const csv = insCsv(TXS.filter(t => t.type === 'expense'));
      if (!shareOut(csv, 'Dime Dock expenses')) await copyOut(csv, 'CSV copied');
    });
    root.querySelector('#mo-bk').addEventListener('click', async () => {
      const dump = JSON.stringify(await DB.dump());
      if (!shareOut(dump, 'Dime Dock backup')) await copyOut(dump, 'Backup copied');
    });
    const fi = root.querySelector('#mo-file');
    root.querySelector('#mo-rs').addEventListener('click', () => fi.click());
    fi.addEventListener('change', async () => {
      const f = fi.files[0]; if (!f) return;
      let o; try { o = JSON.parse(await f.text()); } catch (_) { toast('Not a Dime Dock backup'); return; }
      if (!o || o.app !== 'dimedock') { toast('Not a Dime Dock backup'); return; }
      confirmSheet('Restore this backup?', 'Everything on this phone is replaced by the backup.', 'Restore', async () => { await DB.restore(o); toast('Restored'); location.hash = '#/home'; route(); });
    });
    root.querySelector('#mo-fresh').addEventListener('click', () => confirmSheet('Start fresh?', 'Removes all expenses, cards, loans, bills and budgets, sample ones included. Take a backup first if you want one.', 'Clear everything', async () => { await DB.wipe(); toast('Ready for your own data'); location.hash = '#/home'; route(); }));
  }

  /* ---------------- Budgets ---------------- */
  async function viewBudgets(root) {
    const budget = await DB.kvGet('budget', { monthly: 38000, cats: {} });
    const rec = await DB.kvGet('recurring', []);
    const goals = await DB.kvGet('goals', []);
    const now = new Date();
    const mTx = TXS.filter(t => t.type === 'expense' && monthKey(new Date(t.ts)) === monthKey(now));
    const spent = mTx.reduce((s, t) => s + t.amount, 0);
    const pct = Math.min(100, Math.round(spent / budget.monthly * 100));
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysLeft = Math.max(1, daysInMonth - now.getDate());
    const safe = Math.max(0, Math.floor((budget.monthly - spent) / daysLeft));

    const catRows = Object.keys(budget.cats).map(cid => {
      const c = catById(cid);
      const s = mTx.filter(t => t.category === cid).reduce((x, t) => x + t.amount, 0);
      const p = Math.min(100, Math.round(s / budget.cats[cid] * 100));
      const over = s > budget.cats[cid];
      return `<div class="cat-budget" data-cb="${cid}">
        <div class="cb-row"><b>${esc(c.name)}</b><span class="dim">${INR(s)} / ${INR(budget.cats[cid])}</span></div>
        <div class="bar"><div style="width:${p}%;background:${over ? 'var(--red)' : c.color}"></div></div>
        ${over ? `<div class="over-text">Over by ${INR(s - budget.cats[cid])}</div>` : ''}
      </div>`;
    }).join('');

    const recRows = rec.map(r => `<div class="acct-row" data-rec="${r.id}"><div class="avatar sm" style="background:${r.bg};color:${r.color}">${r.letter}</div>
      <div style="flex:1"><div style="font-size:18px;font-weight:700">${esc(r.name)}</div><div class="t-sub" style="margin-top:4px">Every month · ${r.day}th</div></div>
      <div style="font-size:20px;font-weight:800">${INR(r.amount)}</div></div>`).join('');

    const goalRows = goals.map(g => {
      const p = Math.min(100, Math.round(g.saved / g.target * 100));
      return `<div class="cat-budget" data-goal="${g.id}" style="margin-top:14px">
        <div class="cb-row"><b>${esc(g.name)}</b><span class="dim">${INR(g.saved)} / ${INR(g.target)}</span></div>
        <div class="bar"><div style="width:${p}%;background:linear-gradient(90deg,#35dfa4,#f5b04c)"></div></div>
      </div>`;
    }).join('');

    root.innerHTML = `<div class="screen">
      <div class="row-between"><button class="icon-btn" data-nav="home">${ICONS.back}</button><span style="font-size:21px;font-weight:800">Budgets &amp; goals</span><button class="icon-btn" id="bd-month">${ICONS.plus}</button></div>
      <div class="budget-hero">
        <div class="section-label" id="bd-hero">${now.toLocaleDateString('en-IN', { month: 'long' }).toUpperCase()} BUDGET · TAP TO CHANGE</div>
        <div class="bh-amt">${INR(budget.monthly)}</div>
        <div class="bar" style="margin-top:18px"><div style="width:${pct}%;background:linear-gradient(90deg,#35dfa4 0%,#f5b04c 100%)"></div></div>
        <div class="dim" style="margin-top:12px;font-size:15.5px">${pct}% used · ${INR(safe)} safe to spend per day</div>
      </div>
      ${catRows}
      <div style="margin-top:14px"><a id="bd-addcat" style="font-weight:700">+ Set a category limit</a></div>
      <div class="row-between" style="margin-top:28px"><span class="h2">Recurring bills</span><a id="rec-add" style="font-weight:700">Add</a></div>
      <div style="margin-top:14px">${recRows}</div>
      <div class="row-between" style="margin-top:28px"><span class="h2">Goals</span><a id="goal-add" style="font-weight:700">Add</a></div>
      ${goalRows}
    </div>`;
    const redo = () => viewBudgets(root);
    const catOpts = () => CATS.map(c => [c.id, c.name]);
    const setMonthly = () => formSheet('Monthly budget', [{ id: 'm', label: 'AMOUNT (₹)', ph: '30000', type: 'number', val: budget.monthly }], 'Save', async v => {
      const n = +v.m; if (!(n > 0)) { toast('Enter an amount'); return false; }
      budget.monthly = n; await DB.kvSet('budget', budget); redo();
    });
    root.querySelector('#bd-month').addEventListener('click', setMonthly);
    root.querySelector('#bd-hero').parentNode.addEventListener('click', setMonthly);
    root.querySelector('#bd-addcat').addEventListener('click', () => formSheet('Category limit', [
      { id: 'c', label: 'CATEGORY', type: 'select', options: catOpts(), val: 'food' }, { id: 'a', label: 'MONTHLY LIMIT (₹)', ph: '5000', type: 'number' }], 'Save', async v => {
      const n = +v.a; if (!(n > 0)) { toast('Enter an amount'); return false; }
      budget.cats[v.c] = n; await DB.kvSet('budget', budget); redo();
    }));
    root.querySelectorAll('[data-cb]').forEach(el => el.addEventListener('click', () => { const id = el.dataset.cb;
      formSheet(esc(catById(id).name) + ' limit', [{ id: 'a', label: 'MONTHLY LIMIT (₹)', type: 'number', val: budget.cats[id] }], 'Save', async v => {
        const n = +v.a; if (!(n > 0)) { toast('Enter an amount'); return false; }
        budget.cats[id] = n; await DB.kvSet('budget', budget); redo();
      }, [{ label: 'Remove limit', danger: true, fn: async () => { delete budget.cats[id]; await DB.kvSet('budget', budget); redo(); } }]); }));
    const recForm = (r) => formSheet(r ? 'Edit bill' : 'Add recurring bill', [
      { id: 'n', label: 'NAME', ph: 'e.g. Rent', val: r ? r.name : '', max: 24 }, { id: 'a', label: 'AMOUNT (₹)', type: 'number', val: r ? r.amount : '' },
      { id: 'd', label: 'DAY OF MONTH (1-28)', type: 'number', val: r ? r.day : '' }], 'Save', async v => {
      const n = v.n.trim(), a = +v.a, d = Math.min(28, Math.max(1, Math.round(+v.d)));
      if (!n || !(a > 0) || !d) { toast('Fill name, amount and day'); return false; }
      const list = await DB.kvGet('recurring', []);
      if (r) { const x = list.find(q => q.id === r.id); x.name = n; x.amount = a; x.day = d; x.letter = n[0].toUpperCase(); }
      else list.push({ id: 'r' + uid(), name: n, amount: a, day: d, letter: n[0].toUpperCase(), color: '#f5b04c', bg: '#3a2a10' });
      await DB.kvSet('recurring', list); redo();
    }, r ? [{ label: 'Delete bill', danger: true, fn: async () => { await DB.kvSet('recurring', (await DB.kvGet('recurring', [])).filter(q => q.id !== r.id)); redo(); } }] : null);
    root.querySelector('#rec-add').addEventListener('click', () => recForm(null));
    root.querySelectorAll('[data-rec]').forEach(el => el.addEventListener('click', () => recForm(rec.find(q => q.id === el.dataset.rec))));
    const goalForm = (g) => formSheet(g ? 'Edit goal' : 'New goal', [
      { id: 'n', label: 'NAME', ph: 'e.g. Laptop', val: g ? g.name : '', max: 24 }, { id: 't', label: 'TARGET (₹)', type: 'number', val: g ? g.target : '' },
      { id: 's', label: 'SAVED SO FAR (₹)', type: 'number', val: g ? g.saved : 0 }], 'Save', async v => {
      const n = v.n.trim(), t = +v.t, sv = Math.max(0, +v.s || 0); if (!n || !(t > 0)) { toast('Fill name and target'); return false; }
      const list = await DB.kvGet('goals', []);
      if (g) { const x = list.find(q => q.id === g.id); x.name = n; x.target = t; x.saved = sv; } else list.push({ id: 'g' + uid(), name: n, target: t, saved: sv });
      await DB.kvSet('goals', list); redo();
    }, g ? [{ label: 'Delete goal', danger: true, fn: async () => { await DB.kvSet('goals', (await DB.kvGet('goals', [])).filter(q => q.id !== g.id)); redo(); } }] : null);
    root.querySelector('#goal-add').addEventListener('click', () => goalForm(null));
    root.querySelectorAll('[data-goal]').forEach(el => el.addEventListener('click', () => goalForm(goals.find(q => q.id === el.dataset.goal))));
  }

  /* ---------------- Share capture ---------------- */
  async function viewShare(root) {
    const inbox = await DB.shareLatest();
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    const parsed = { amount: '', merchant: '', date: new Date(), via: 'PhonePe · UPI', account: '', utr: '', category: 'food', rawText: '' };

    if (inbox) {
      const text = [inbox.title, inbox.text, inbox.url].filter(Boolean).join('\n');
      parsed.rawText = text;
      Object.assign(parsed, parseReceiptText(text));
      if (inbox.hasImage) parsed.ocrPending = true;
    } else if (params.get('text') || params.get('title')) {
      const text = [params.get('title'), params.get('text'), params.get('url')].filter(Boolean).join('\n');
      parsed.rawText = text;
      Object.assign(parsed, parseReceiptText(text));
    }

    const catChips = CATS.slice(0, 5).map(c => `<button class="fchip ${parsed.category === c.id ? 'on' : ''}" data-cc="${c.id}">${esc(c.name === 'Food' ? 'Food & Tea' : c.name)}</button>`).join('') + `<button class="fchip" data-newcat-share="1">+ New</button>`;

    root.innerHTML = `<div style="padding-top:6px">
      <div class="crumb">PhonePe › Share › <b>Dime Dock</b></div>
      <div class="sheet">
        <div class="sheet-handle"></div>
        <div class="src-row">
          <div class="avatar sm" style="background:linear-gradient(135deg,#35dfa4,#0f9d6e);color:var(--acc-ink)">D</div>
          <span class="dim" style="font-size:16.5px">Read from your PhonePe receipt</span>
          <span class="src-badge">${parsed.amount ? 'Auto-filled' : 'Ready'}</span>
        </div>
        <div class="share-amt"><span class="rs">₹</span>${parsed.amount ? Number(parsed.amount).toLocaleString('en-IN') : '0'}</div>
        <div class="share-to">paid to <b>${esc(parsed.merchant || 'Unknown')}</b></div>
        <div class="kv">
          <div class="kv-row"><span class="kv-k">Date</span><span class="kv-v">${parsed.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}, ${fmtTime(parsed.date)}</span></div>
          <div class="kv-row"><span class="kv-k">Paid via</span><span class="kv-v">${esc(parsed.via)}</span></div>
          <div class="kv-row"><span class="kv-k">Account</span><span class="kv-v">${esc(parsed.account || '—')}</span></div>
          <div class="kv-row"><span class="kv-k">UTR</span><span class="kv-v">${esc(parsed.utr || '—')}</span></div>
        </div>
        <div class="section-label" style="margin-top:26px">CATEGORY (suggested from past payments)</div>
        <div class="cat-chips">${catChips}</div>
        <div class="section-label" style="margin-top:24px">NOTE</div>
        <input class="note-input" id="share-note" placeholder="Add a note (optional)">
        <div class="ocr-status" id="ocr-status">Reading receipt on your phone…</div>
        <div class="privacy-note">Read on your phone only. Nothing is uploaded.</div>
        <button class="save-btn" id="share-save">Save expense</button>
      </div>
    </div>`;

    const selCat = (id) => { parsed.category = id; root.querySelectorAll('[data-cc]').forEach(x => x.classList.toggle('on', x.dataset.cc === id)); };
    root.querySelectorAll('[data-newcat-share]').forEach(b => b.addEventListener('click', () => newCatSheet((c) => {
      const chip = document.createElement('button'); chip.className = 'fchip'; chip.dataset.cc = c.id; chip.textContent = c.name;
      chip.addEventListener('click', () => selCat(c.id)); b.before(chip); selCat(c.id);
    })));
    root.querySelectorAll('[data-cc]').forEach(b => b.addEventListener('click', () => {
      parsed.category = b.dataset.cc;
      root.querySelectorAll('[data-cc]').forEach(x => x.classList.toggle('on', x.dataset.cc === parsed.category));
    }));
    root.querySelector('#share-save').addEventListener('click', async () => {
      const val = parseFloat(parsed.amount);
      if (!val) { toast('Amount not found — add it manually'); return; }
      const loans = await DB.loansAll();
      const hay = ((parsed.merchant || '') + ' ' + (parsed.rawText || '')).toLowerCase();
      const m = loans.find(l => (l.upiId && hay.includes(l.upiId.toLowerCase())) || ((l.lender || '').split(' ')[0].length > 2 && hay.includes((l.lender || '').split(' ')[0].toLowerCase()) && (Math.abs(val - (l.emi || l.minDue || 0)) < 1)));
      if (m && !root.dataset.noMatch) {
        const sh = document.createElement('div');
        sh.className = 'action-sheet';
        sh.innerHTML = `<div class="as-body" style="padding-bottom:32px"><div class="sheet-handle"></div>
          <div style="text-align:center;font-size:20px;font-weight:700;margin-top:6px">Matched a loan</div>
          <div class="dim" style="text-align:center;font-size:16px;margin-top:8px">${INR(val)} to ${esc(m.upiId || m.lender)} looks like your <b>${esc(m.name)}</b> payment.</div>
          <button class="save-btn" data-y="1" style="margin-top:22px">Yes, mark ${esc(m.name)} paid</button>
          <button class="as-btn" data-n="1" style="text-align:center;color:var(--dim)">No, save as a normal expense</button></div>`;
        document.body.appendChild(sh);
        sh.addEventListener('click', async (e) => {
          if (e.target.dataset.y) {
            await applyLoanPayment(m, val, 'PhonePe', parsed.date.getTime ? parsed.date.toISOString() : null, true);
            await DB.shareClear(); sh.remove(); toast(m.name + ' updated'); location.hash = '#/loan?id=' + m.id;
          } else if (e.target.dataset.n) { sh.remove(); root.dataset.noMatch = '1'; root.querySelector('#share-save').click(); }
        });
        return;
      }
      await DB.putTx({
        id: uid(), type: 'expense', merchant: parsed.merchant || 'Unknown', amount: val,
        category: parsed.category, method: 'upi', app: 'PhonePe', account: parsed.account || '',
        note: root.querySelector('#share-note').value || '', ts: parsed.date.getTime(), utr: parsed.utr || '', source: 'share',
      });
      await DB.shareClear();
      toast('Expense saved');
      location.hash = '#/home';
    });

    if (parsed.ocrPending) runOcr(root, inbox, parsed);
  }

  function parseReceiptText(text) {
    const out = {};
    if (!text) return out;
    const amtM = text.match(/(?:₹|Rs\.?|INR)\s*([0-9][0-9,]*(?:\.\d{1,2})?)/);
    if (amtM) out.amount = amtM[1].replace(/,/g, '');
    const toM = text.match(/(?:paid to|paying to|to)\s*[:\-]?\s*([A-Za-z0-9][A-Za-z0-9 &.'\-]{1,40})/i);
    if (toM) out.merchant = toM[1].trim().replace(/\s{2,}.*/, '');
    const utrM = text.match(/(?:UTR|UPI Ref(?:erence)?(?: No\.?)?|Txn ?ID)\s*[:\-]?\s*([0-9]{8,22})/i) || text.match(/\b([0-9]{12})\b/);
    if (utrM) out.utr = utrM[1].replace(/(\d{4})(?=\d)/g, '$1 ');
    const accM = text.match(/([A-Z]{3,}(?:\s?Bank)?)\s*[Xx*•]{0,4}\s*(\d{4})/);
    if (accM) out.account = accM[1] + ' ••' + accM[2];
    if (/gpay|google pay/i.test(text)) out.via = 'GPay · UPI';
    else if (/paytm/i.test(text)) out.via = 'Paytm · UPI';
    else out.via = 'PhonePe · UPI';
    const FOOD = /tea|chai|cafe|hotel|restaurant|zomato|swiggy|food|bakery/i;
    const FUEL = /petrol|fuel|indian oil|bharat petroleum|hp /i;
    if (out.merchant) {
      if (FOOD.test(out.merchant)) out.category = 'food';
      else if (FUEL.test(out.merchant)) out.category = 'car';
      else if (/medical|pharma|medplus|apollo/i.test(out.merchant)) out.category = 'health';
    }
    return out;
  }

  async function runOcr(root, inbox, parsed) {
    const st = root.querySelector('#ocr-status');
    if (st) st.style.display = 'block';
    try {
      await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
      const item = await DB.shareLatest();
      if (!item || !item.blob) throw new Error('no image');
      const res = await Tesseract.recognize(item.blob, 'eng');
      const text = res.data.text || '';
      const found = parseReceiptText(text);
      Object.assign(parsed, found);
      parsed.ocrPending = false;
      viewShare(root); // re-render with OCR results
    } catch (e) {
      if (st) { st.textContent = 'Could not read the image. Amount can be added manually.'; }
    }
  }
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }

  /* ---------------- Loans ---------------- */
  function nextEmiInfo(l) {
    const now = new Date();
    const thisMonth = monthKey(now);
    let d = new Date(now.getFullYear(), now.getMonth(), l.emiDay);
    if (l.lastPaidMonth === thisMonth || l.emiDay < now.getDate()) d = new Date(now.getFullYear(), now.getMonth() + 1, l.emiDay);
    const days = Math.ceil((d - now) / 864e5);
    return { date: d, days };
  }
  function loanProgress(l) {
    return l.total ? Math.min(100, Math.round((1 - l.outstanding / l.total) * 100)) : 0;
  }

  async function viewLoans(root) {
    const loans = (await DB.loansAll());
    const onlyLoans = loans.filter(l => l.type !== 'card');
    const cards = loans.filter(l => l.type === 'card');
    const totalOut = onlyLoans.reduce((s, l) => s + l.outstanding, 0);
    const now = new Date();
    const emisThisMonth = onlyLoans.reduce((s, l) => s + l.emi, 0);
    const paidThisMonth = onlyLoans.filter(l => l.lastPaidMonth === monthKey(now)).reduce((s, l) => s + l.emi, 0);
    const pct = emisThisMonth ? Math.round(paidThisMonth / emisThisMonth * 100) : 0;

    // next unpaid EMI
    let next = null;
    onlyLoans.forEach(l => {
      if (l.lastPaidMonth === monthKey(now) || l.autoDebit) return;
      const n = nextEmiInfo(l);
      if (!next || n.days < next.days) next = { ...n, loan: l };
    });

    const loanRows = onlyLoans.map(l => {
      const n = nextEmiInfo(l);
      const chip = l.autoDebit ? `<span class="due-chip auto">Auto</span>` : (n.days <= 5 ? `<span class="due-chip soon">${n.days <= 0 ? 'Due' : n.days + ' days'}</span>` : `<span class="due-chip later">${n.days} days</span>`);
      const sub = l.autoDebit ? `EMI ${INR(l.emi)} · ${l.emiDay}th · Auto-debit` : `EMI ${INR(l.emi)} · ${l.emiDay}th · ${l.paidCount} of ${l.totalCount} paid`;
      return `<div class="loan-row" data-loan="${l.id}">
        <div class="avatar sm" style="background:${l.bg};color:${l.color}">${l.letter}</div>
        <div class="lr-main"><div class="lr-name">${esc(l.name)}</div><div class="lr-sub">${sub}</div>
        <div class="lr-bar"><div style="width:${loanProgress(l)}%"></div></div></div>
        <div class="lr-right"><div class="lr-amt">${INR(l.outstanding)}</div>${chip}</div>
      </div>`;
    }).join('');

    const cardRows = cards.map(c => `<div class="acct-row" data-loan="${c.id}">
      <div class="avatar sm" style="background:${c.bg};color:${c.color}">${c.letter}</div>
      <div style="flex:1"><div style="font-size:18px;font-weight:700">${esc(c.name)}</div><div class="t-sub" style="margin-top:4px">Min due ${INR(c.minDue)} · due ${c.dueDay} ${now.toLocaleDateString('en-IN', { month: 'short' })}</div></div>
      <div style="font-size:20px;font-weight:800">${INR(c.outstanding)}</div></div>`).join('');

    root.innerHTML = `<div class="screen">
      <div class="row-between"><button class="icon-btn" data-nav="accounts">${ICONS.back}</button><span style="font-size:21px;font-weight:800">Loans &amp; EMIs</span><button class="icon-btn" id="loan-add">${ICONS.plus}</button></div>
      <div class="loan-hero">
        <div class="lh-label">TOTAL OUTSTANDING</div>
        <div class="lh-amt"><span class="rs">₹</span>${totalOut.toLocaleString('en-IN')}</div>
        <div class="lh-sub">EMIs this month ${INR(emisThisMonth)} · paid ${INR(paidThisMonth)}</div>
        <div class="bar" style="margin-top:16px"><div style="width:${pct}%;background:linear-gradient(90deg,#35dfa4,#f5b04c)"></div></div>
      </div>
      ${next ? `<div class="next-banner">
        <div class="nb-ico">!</div>
        <div class="nb-main"><div class="nb-name">Next EMI: ${esc(next.loan.name)}</div><div class="nb-sub">${INR(next.loan.emi)} · due ${next.date.getDate()} ${next.date.toLocaleDateString('en-IN', { month: 'short' })} (${next.days <= 0 ? 'today' : 'in ' + next.days + ' days'})</div></div>
        <button class="nb-btn" data-pay="${next.loan.id}">Pay now</button>
      </div>` : ''}
      <div class="row-between" style="margin-top:26px"><span class="h2">Your loans</span><a data-nav="import" style="font-weight:700">Import</a></div>
      <div style="margin-top:14px">${loanRows || '<div class="empty">No loans yet — import from your credit report</div>'}</div>
      ${cards.length ? `<div class="h2" style="margin-top:24px">Credit cards</div><div style="margin-top:14px">${cardRows}</div>` : ''}
      <button class="cta-btn" data-nav="import">Import my loans in 1 tap</button>
    </div>`;

    root.querySelectorAll('[data-loan]').forEach(el => el.addEventListener('click', () => { location.hash = '#/loan?id=' + el.dataset.loan; }));
    root.querySelectorAll('[data-pay]').forEach(el => el.addEventListener('click', (e) => { e.stopPropagation(); location.hash = '#/loan?id=' + el.dataset.pay + '&pay=1'; }));
    root.querySelector('#loan-add').addEventListener('click', () => editLoanForm(root, null));
  }

  async function viewLoanDetail(root, params) {
    const l = (await DB.loansAll()).find(x => x.id === params.get('id'));
    if (!l) { location.hash = '#/loans'; return; }
    const isCard = l.type === 'card';
    const n = isCard ? null : nextEmiInfo(l);
    const kvRows = isCard
      ? `<div class="kv-row"><span class="kv-k">Min due</span><span class="kv-v">${INR(l.minDue)} · ${l.dueDay} ${fmtDay(nextEmiInfo({ emiDay: l.dueDay, lastPaidMonth: '' }).date).split(' ')[1] || ''}</span></div>
         <div class="kv-row"><span class="kv-k">Limit</span><span class="kv-v">${INR(l.limit)}</span></div>`
      : `<div class="kv-row"><span class="kv-k">Next EMI</span><span class="kv-v">${INR(l.emi)} · ${n.date.getDate()} ${n.date.toLocaleDateString('en-IN', { month: 'short' })}</span></div>
         <div class="kv-row"><span class="kv-k">Interest rate</span><span class="kv-v">${esc(l.rate || '—')}</span></div>
         <div class="kv-row"><span class="kv-k">Ends</span><span class="kv-v">${esc(l.ends || '—')}</span></div>
         <div class="kv-row"><span class="kv-k">Lender UPI</span><span class="kv-v">${esc(l.upiId || 'not set')}</span></div>`;
    const hist = (l.history || []).map(h => `<div class="acct-row">
      <div class="avatar sm" style="background:rgba(53,223,164,.15);color:var(--acc)">✓</div>
      <div style="flex:1"><div style="font-size:18px;font-weight:700">${esc(h.label)}</div><div class="t-sub" style="margin-top:4px">${esc(h.date)}${h.app ? ' · ' + esc(h.app) : ''}${h.matched ? ' · receipt matched' : ''}</div></div>
      <div style="font-size:19px;font-weight:800">${INR(h.amount)}</div></div>`).join('');

    root.innerHTML = `<div class="screen" style="padding-bottom:120px">
      <div class="row-between"><button class="icon-btn" data-nav="loans">${ICONS.back}</button><span style="font-size:21px;font-weight:800">${esc(l.name)}</span><button class="icon-btn" id="loan-edit"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button></div>
      <div class="detail-hero">
        <div class="dh-label">OUTSTANDING</div>
        <div class="dh-amt">${INR(l.outstanding)}</div>
        ${!isCard ? `<div class="dh-sub">of ${INR(l.total)} · ${l.paidCount} of ${l.totalCount} EMIs paid</div>
        <div class="bar"><div style="width:${loanProgress(l)}%;background:linear-gradient(90deg,#6ea8fe,#35dfa4)"></div></div>` : ''}
      </div>
      <div class="kv" style="margin-top:16px">${kvRows}</div>
      ${!isCard ? `<div class="h2" style="margin-top:26px">EMI history</div><div style="margin-top:14px">${hist || '<div class="empty">No payments recorded yet</div>'}</div>` : ''}
      <div class="pay-bar">
        ${!isCard ? `<button class="pb-ghost" id="part-pay">Part pay</button>` : ''}
        <button class="pb-main" id="pay-now">${l.upiId ? 'Pay ' + INR(isCard ? l.minDue : l.emi) + ' now' : 'Mark as paid'}</button>
      </div>
    </div>`;

    root.querySelector('#loan-edit').addEventListener('click', () => formSheet(esc(l.name), [], 'Edit details', async () => { editLoanForm(root, l); }, [{ label: 'Delete', danger: true, fn: () => confirmSheet('Delete this ' + (l.type === 'card' ? 'card' : 'loan') + '?', 'It is removed from this phone. This cannot be undone.', 'Delete', async () => { await DB.delLoan(l.id); toast('Deleted'); location.hash = '#/loans'; }) }]));
    const pp = root.querySelector('#part-pay');
    if (pp) pp.addEventListener('click', () => paySheet(root, l, true));
    root.querySelector('#pay-now').addEventListener('click', () => {
      if (l.upiId) paySheet(root, l, isCard);
      else markPaidForm(root, l);
    });
    if (params.get('pay') === '1') paySheet(root, l, isCard);
  }

  function paySheet(root, l, customAmount) {
    const isCard = l.type === 'card';
    let amount = customAmount ? (isCard ? l.minDue : l.emi) : l.emi;
    const sh = document.createElement('div');
    sh.className = 'action-sheet';
    sh.innerHTML = `<div class="as-body" style="padding-bottom:32px">
      <div class="sheet-handle"></div>
      <div class="dim" style="text-align:center;font-size:16px">Paying to ${esc(l.upiId || l.lender)}</div>
      <div class="share-amt" style="margin-top:14px"><span class="rs">₹</span><span id="pay-amt">${amount.toLocaleString('en-IN')}</span></div>
      ${customAmount ? `<div style="text-align:center;margin-top:6px"><input id="pay-amt-in" type="number" value="${amount}" style="background:#0e141c;border:1px solid var(--line);border-radius:12px;padding:10px 14px;font-size:17px;color:var(--text);text-align:center;width:160px"></div>` : `<div class="dim" style="text-align:center;font-size:16px;margin-top:6px">Amount and UPI ID already filled</div>`}
      <div class="section-label" style="margin-top:26px">PAY WITH</div>
      <div style="margin-top:14px">
        <button class="pay-opt-row" data-app="phonepe"><div class="avatar sm" style="background:#241d3f;color:#a48cf5">P</div><div class="pr-main"><div class="pr-name">PhonePe</div><div class="pr-sub">Last used for this loan</div></div><span class="chev">›</span></button>
        <button class="pay-opt-row" data-app="gpay"><div class="avatar sm" style="background:#15293f;color:#6ea8fe">G</div><div class="pr-main"><div class="pr-name">Google Pay</div><div class="pr-sub"></div></div><span class="chev">›</span></button>
        <button class="pay-opt-row" data-app="any"><div class="avatar sm" style="background:#0f2e25;color:#3fd68f">B</div><div class="pr-main"><div class="pr-name">Other UPI app</div><div class="pr-sub">Paytm, BHIM, bank apps</div></div><span class="chev">›</span></button>
      </div>
      <p class="muted-note">If an app refuses the pre-filled UPI ID, it still opens — enter ${esc(l.upiId || 'the lender UPI ID')} by hand.</p>
      <p class="muted-note">After paying, tap Share on the receipt and pick Dime Dock. Balance updates by itself.</p>
      <button class="as-btn" data-x="1" style="text-align:center;color:var(--dim)">Cancel</button>
    </div>`;
    document.body.appendChild(sh);
    const amtIn = sh.querySelector('#pay-amt-in');
    if (amtIn) amtIn.addEventListener('input', () => { amount = parseFloat(amtIn.value) || 0; sh.querySelector('#pay-amt').textContent = amount.toLocaleString('en-IN'); });
    sh.addEventListener('click', (e) => {
      if (e.target === sh || e.target.dataset.x) { sh.remove(); return; }
      const btn = e.target.closest('[data-app]');
      if (!btn || !l.upiId) return;
      const app = btn.dataset.app;
      const params = `pa=${encodeURIComponent(l.upiId)}&pn=${encodeURIComponent(l.lender)}&am=${amount}&cu=INR`;
      const url = app === 'phonepe' ? `phonepe://pay?${params}` : app === 'gpay' ? `tez://upi/pay?${params}` : `upi://pay?${params}`;
      window.location.href = url;
      if (app !== 'any') { const t0 = Date.now(); setTimeout(() => { if (!document.hidden && Date.now() - t0 < 2500) window.location.href = `upi://pay?${params}`; }, 1200); }
      sh.remove();
      toast('After paying, share the receipt to Dime Dock');
    });
  }

  function markPaidForm(root, l) {
    const sh = document.createElement('div');
    sh.className = 'action-sheet';
    sh.innerHTML = `<div class="as-body" style="padding-bottom:32px">
      <div class="sheet-handle"></div>
      <div style="font-size:19px;font-weight:800;padding:4px 0 8px">Record a payment</div>
      <p class="muted-note" style="text-align:left;margin:0 0 12px">No lender UPI on file — tracking only. Enter what you paid:</p>
      <div class="edit-row"><label>Amount</label><input id="mp-amt" type="number" value="${l.type === 'card' ? l.minDue : l.emi}"></div>
      <div class="edit-row"><label>Date</label><input id="mp-date" type="date" value="${new Date().toISOString().slice(0, 10)}"></div>
      <button class="save-btn" id="mp-save">Save payment</button>
      <button class="as-btn" data-x="1" style="text-align:center;color:var(--dim)">Cancel</button>
    </div>`;
    document.body.appendChild(sh);
    sh.addEventListener('click', async (e) => {
      if (e.target === sh || e.target.dataset.x) { sh.remove(); return; }
      if (e.target.id === 'mp-save') {
        const amt = parseFloat(sh.querySelector('#mp-amt').value) || 0;
        const date = sh.querySelector('#mp-date').value;
        if (amt > 0) await applyLoanPayment(l, amt, '', date, false);
        sh.remove(); route();
      }
    });
  }

  async function applyLoanPayment(l, amount, app, dateStr, matched) {
    const now = new Date();
    l.outstanding = Math.max(0, l.outstanding - amount);
    if (l.type !== 'card') {
      if (amount >= l.emi * 0.95) { l.paidCount = (l.paidCount || 0) + 1; l.lastPaidMonth = monthKey(now); }
      l.history = l.history || [];
      const mon = now.toLocaleDateString('en-IN', { month: 'short' });
      l.history.unshift({ label: mon + ' EMI', date: fmtDay(now), app: app || '', amount, matched: !!matched });
    }
    await DB.putLoan(l);
    await DB.putTx({
      id: uid(), type: 'expense', merchant: l.name, amount, category: 'bills',
      method: 'upi', app: app || '', account: '', note: (l.type === 'card' ? 'Card payment' : 'EMI'), ts: dateStr ? new Date(dateStr).getTime() : Date.now(), source: matched ? 'share' : 'manual',
    });
  }

  function editLoanForm(root, l) {
    const isNew = !l;
    l = l || { name: '', lender: '', outstanding: 0, emi: 0, emiDay: 5, total: 0, totalCount: 0, paidCount: 0, upiId: '', type: 'loan', letter: 'L', color: '#6ea8fe', bg: '#15293f', history: [], autoDebit: false };
    const sh = document.createElement('div');
    sh.className = 'action-sheet';
    sh.innerHTML = `<div class="as-body" style="max-height:85vh;overflow-y:auto;padding-bottom:32px">
      <div class="sheet-handle"></div>
      <div style="font-size:19px;font-weight:800;padding:4px 0 8px">${isNew ? 'Add loan' : 'Edit loan'}</div>
      <div class="edit-row"><label>Name</label><input id="el-name" value="${esc(l.name)}"></div>
      <div class="edit-row"><label>Lender</label><input id="el-lender" value="${esc(l.lender)}"></div>
      <div class="edit-row"><label>Outstanding</label><input id="el-out" type="number" value="${l.outstanding}"></div>
      <div class="edit-row"><label>EMI</label><input id="el-emi" type="number" value="${l.emi || ''}"></div>
      <div class="edit-row"><label>EMI day</label><input id="el-day" type="number" min="1" max="28" value="${l.emiDay || ''}"></div>
      <div class="edit-row"><label>Total loan</label><input id="el-total" type="number" value="${l.total || ''}"></div>
      <div class="edit-row"><label>Total EMIs</label><input id="el-count" type="number" value="${l.totalCount || ''}"></div>
      <div class="edit-row"><label>Lender UPI</label><input id="el-upi" value="${esc(l.upiId || '')}" placeholder="lender@bank"></div>
      <button class="save-btn" id="el-save">${isNew ? 'Add loan' : 'Save'}</button>
      <button class="as-btn" data-x="1" style="text-align:center;color:var(--dim)">Cancel</button>
    </div>`;
    document.body.appendChild(sh);
    sh.addEventListener('click', async (e) => {
      if (e.target === sh || e.target.dataset.x) { sh.remove(); return; }
      if (e.target.id === 'el-save') {
        const v = (id) => sh.querySelector(id).value.trim();
        Object.assign(l, {
          name: v('#el-name') || 'Loan', lender: v('#el-lender'),
          outstanding: parseFloat(v('#el-out')) || 0, emi: parseFloat(v('#el-emi')) || 0,
          emiDay: parseInt(v('#el-day')) || 5, total: parseFloat(v('#el-total')) || 0,
          totalCount: parseInt(v('#el-count')) || 0, upiId: v('#el-upi'),
        });
        if (isNew) { l.id = uid(); l.letter = (l.name[0] || 'L').toUpperCase(); }
        await DB.putLoan(l); sh.remove(); toast('Saved'); route();
      }
    });
  }

  /* ---------------- Import (credit report) ---------------- */
  let importItems = null;
  async function viewImport(root) {
    root.innerHTML = `<div class="screen">
      <div class="row-between"><button class="icon-btn" data-nav="loans">${ICONS.back}</button><span style="font-size:21px;font-weight:800">Import loans &amp; cards</span><span style="width:46px"></span></div>
      <p class="dim" style="font-size:17px;line-height:1.55;margin-top:18px">Pick how to bring in your loans and credit cards. You decide what gets imported, and nothing leaves your phone.</p>
      <div class="imp-card">
        <div class="ic-head">Upload credit report <span class="badge-now">Available now</span></div>
        <div class="ic-sub">Download your free CIBIL or Experian report once a year, then share the PDF with Dime Dock.</div>
        <div class="step-row"><span class="sn">1</span>Open the report PDF, tap Share, pick Dime Dock</div>
        <div class="step-row"><span class="sn">2</span>App reads it on your phone</div>
        <div class="step-row"><span class="sn">3</span>You see every loan and card, tick the ones to add</div>
      </div>
      <div class="imp-card off">
        <div class="ic-head">Account Aggregator <span class="badge-later">Later</span></div>
        <div class="ic-sub">RBI-regulated consent. Approve once and balances refresh by themselves. Needs a licensed partner, so planned for when the app goes public.</div>
      </div>
      <div class="callout" style="margin-top:16px"><div class="cico">i</div><p>Report is read on-device and deleted after import. Only the loan and card details you tick are kept, and you can remove them anytime.</p></div>
      <input type="file" id="pdf-in" accept="application/pdf" style="display:none">
      <button class="cta-btn" id="pick-pdf">Choose credit report PDF</button>
      <div class="ocr-status" id="pdf-status" style="display:block;margin-top:14px"></div>
    </div>`;
    const inp = root.querySelector('#pdf-in');
    root.querySelector('#pick-pdf').addEventListener('click', () => inp.click());
    inp.addEventListener('change', () => { if (inp.files[0]) parseReportPdf(root, inp.files[0]); });
  }

  async function parseReportPdf(root, file) {
    const st = root.querySelector('#pdf-status');
    st.textContent = 'Reading the PDF on your phone…';
    try {
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      let text = '';
      for (let i = 1; i <= Math.min(pdf.numPages, 12); i++) {
        const pg = await pdf.getPage(i);
        const tc = await pg.getTextContent();
        text += tc.items.map(it => it.str).join(' ') + '\n';
      }
      const items = parseCreditText(text);
      if (!items.length) {
        st.textContent = 'Could not read loans from this PDF layout. Add them manually on the next screen.';
      }
      importItems = items;
      location.hash = '#/review';
    } catch (e) {
      st.textContent = 'Could not read this PDF. Check internet for the reader, or add loans manually.';
    }
  }

  function parseCreditText(text) {
    // best-effort: bureaus format reports differently, so the review screen allows edits
    const items = [];
    const lenders = ['HDFC', 'ICICI', 'SBI', 'State Bank', 'Axis', 'Kotak', 'Bajaj', 'IDFC', 'Yes Bank', 'Punjab National', 'Bank of Baroda', 'Tata Capital', 'Home Credit', 'IndusInd', 'Federal Bank', 'Canara'];
    const lines = text.split(/\n+/);
    const num = (s) => { const m = s.replace(/,/g, '').match(/(\d{4,9})(?!\d)/); return m ? parseInt(m[1]) : 0; };
    lines.forEach(ln => {
      const lender = lenders.find(x => ln.toUpperCase().includes(x.toUpperCase()));
      if (!lender) return;
      const amt = num(ln);
      if (!amt) return;
      const isCard = /credit card|card/i.test(ln) || /REGALIA|MILLENNIA|PLATINUM|CARD/i.test(ln);
      const isEdu = /education/i.test(ln);
      const isCar = /car|auto|vehicle/i.test(ln);
      const isClosed = /closed/i.test(ln);
      const name = lender + (isCar ? ' · Car loan' : isEdu ? ' · Education loan' : isCard ? ' · Credit card' : ' · Loan');
      if (items.some(it => it.name === name)) return;
      items.push({
        id: uid(), type: isCard ? 'card' : 'loan', name, lender, outstanding: isClosed ? 0 : amt,
        emi: 0, emiDay: 5, total: amt, paidCount: 0, totalCount: 0, upiId: '', autoDebit: false,
        letter: lender[0], color: '#6ea8fe', bg: '#15293f', history: [],
        sub: isClosed ? 'Closed' : 'Open', tick: !isClosed,
      });
    });
    return items.slice(0, 12);
  }

  async function viewReview(root) {
    const items = importItems || [];
    const loans = items.filter(i => i.type !== 'card');
    const cards = items.filter(i => i.type === 'card');
    const row = (it, i) => {
      const idx = items.indexOf(it);
      return `<div class="tick-row ${it.tick ? '' : 'off'}" data-i="${idx}">
        <div class="avatar sm" style="background:${it.bg};color:${it.color}">${it.letter}</div>
        <div class="tr-main"><div class="tr-name">${esc(it.name)}</div><div class="tr-sub">${esc(it.sub || 'Open')}${it.emi ? ' · EMI ' + INR(it.emi) : ''}</div></div>
        <div class="tr-amt">${INR(it.outstanding)}</div>
        <div class="tick-box ${it.tick ? 'on' : ''}">${it.tick ? '✓' : ''}</div>
      </div>`;
    };
    root.innerHTML = `<div class="screen" style="padding-bottom:130px">
      <div class="row-between"><button class="icon-btn" data-nav="import">${ICONS.back}</button><span style="font-size:21px;font-weight:800">Found in your report</span><span style="width:46px"></span></div>
      <p class="dim" style="font-size:15.5px;margin-top:14px">Credit report · ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}. Tick what to add; tap a row's name to fix it first.</p>
      ${loans.length ? `<div class="section-label" style="margin-top:22px">LOANS</div><div style="margin-top:12px">${loans.map(row).join('')}</div>` : ''}
      ${cards.length ? `<div class="section-label" style="margin-top:22px">CREDIT CARDS</div><div style="margin-top:12px">${cards.map(row).join('')}</div>` : ''}
      ${!items.length ? '<div class="empty">Nothing read from the report. Add a loan manually from the Loans screen.</div>' : ''}
      <div class="callout" style="margin-top:8px"><div class="cico">i</div><p>Missing lender UPI IDs? Add once in the loan, or keep tracking and reminders only.</p></div>
      <div class="pay-bar"><button class="pb-main" id="add-sel" style="flex:1">Add ${items.filter(i => i.tick).length} selected</button></div>
    </div>`;
    root.querySelectorAll('.tick-row').forEach(el => el.addEventListener('click', (e) => {
      if (e.target.closest('.tr-main')) { editLoanForm(root, items[+el.dataset.i]); return; }
      const it = items[+el.dataset.i];
      it.tick = !it.tick;
      viewReview(root);
    }));
    root.querySelector('#add-sel').addEventListener('click', async () => {
      const sel = items.filter(i => i.tick);
      for (const it of sel) { const { sub, tick, ...loan } = it; await DB.putLoan(loan); }
      importItems = null;
      toast(sel.length + ' added');
      location.hash = '#/loans';
    });
  }

  /* ---------------- router ---------------- */
  const routes = {
    home: viewHome, activity: viewActivity, add: viewAdd, insights: viewInsights,
    car: viewCar, alerts: viewAlerts, profile: viewProfile, accounts: viewAccounts, budgets: viewBudgets, share: viewShare,
    loans: viewLoans, loan: viewLoanDetail, import: viewImport, review: viewReview,
  };
  async function route() {
    const hash = location.hash.replace(/^#\/?/, '') || 'home';
    const [path, qs] = hash.split('?');
    const view = routes[path] || viewHome;
    TXS = await DB.allTx();
    $app.innerHTML = '';
    await view($app, new URLSearchParams(qs || ''));
    window.scrollTo(0, 0);
  }

  document.addEventListener('click', (e) => { const el = e.target.closest && e.target.closest('[data-nav]'); if (el && $app.contains(el)) location.hash = '#/' + el.dataset.nav; });
  window.addEventListener('hashchange', route);
  (async function init() {
    await DB.open();
    await K.seedIfEmpty();
    await K.seedLoans();
    (await DB.kvGet('customCats', [])).forEach(c => { if (!CATS.find(x => x.id === c.id)) CATS.push(c); });
    if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !window.KharchaNative) {
      try { navigator.serviceWorker.register('sw.js'); } catch (e) { /* non-fatal */ }
    }
    if (!location.hash) location.hash = '#/home';
    route();
    window.__checkShare = async function () {
      if (!window.KharchaNative) return;
      const j = KharchaNative.takeShare();
      if (!j) return;
      const o = JSON.parse(j);
      const item = { title: o.title || '', text: o.text || '', url: '', ts: Date.now() };
      if (o.b64) {
        const bin = atob(o.b64); const u = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        item.hasImage = true; item.blob = new Blob([u], { type: o.mime || 'image/png' });
      }
      await DB.shareClear();
      await DB.sharePut(item);
      if (location.hash === '#/share') route(); else location.hash = '#/share';
    };
    window.__checkShare();
  })();
})();

// Keep the bottom bar fixed: hide it while a text field has focus (keyboard open)
(function () {
  const isField = el => el && /^(INPUT|TEXTAREA)$/.test(el.tagName) && !/^(checkbox|radio|file|button)$/.test(el.type || '');
  document.addEventListener('focusin', e => { if (isField(e.target)) document.body.classList.add('kb'); });
  document.addEventListener('focusout', () => setTimeout(() => { if (!isField(document.activeElement)) document.body.classList.remove('kb'); }, 50));
})();
