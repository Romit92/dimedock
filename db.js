/* Dime Dock db.js — IndexedDB storage, seed data, helpers. All on-device. */
(function () {
  const DB_NAME = 'kharcha-db';
  const DB_VER = 1;
  let _db = null;

  function open() {
    return new Promise((res, rej) => {
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('tx')) db.createObjectStore('tx', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv', { keyPath: 'k' });
        if (!db.objectStoreNames.contains('loans')) db.createObjectStore('loans', { keyPath: 'id' }); // reserved for loan feature
        if (!db.objectStoreNames.contains('shareInbox')) db.createObjectStore('shareInbox', { keyPath: 'id', autoIncrement: true });
      };
      req.onsuccess = () => { _db = req.result; res(_db); };
      req.onerror = () => rej(req.error);
    });
  }
  function store(name, mode) { return _db.transaction(name, mode || 'readonly').objectStore(name); }
  function p(req) { return new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); }); }

  const DB = {
    open,
    async allTx() { return (await p(store('tx').getAll())) || []; },
    async putTx(t) { return p(store('tx', 'readwrite').put(t)); },
    async delTx(id) { return p(store('tx', 'readwrite').delete(id)); },
    async kvGet(k, dflt) { const r = await p(store('kv').get(k)); return r ? r.v : dflt; },
    async kvSet(k, v) { return p(store('kv', 'readwrite').put({ k, v })); },
    async shareLatest() { const all = (await p(store('shareInbox').getAll())) || []; return all[all.length - 1] || null; },
    async sharePut(item) { return p(store('shareInbox', 'readwrite').put(item)); },
    async shareClear() { return p(store('shareInbox', 'readwrite').clear()); },
    async loansAll() { return (await p(store('loans').getAll())) || []; },
    async putLoan(l) { return p(store('loans', 'readwrite').put(l)); },
    async delLoan(id) { return p(store('loans', 'readwrite').delete(id)); },
    async dump() {
      return { app: 'dimedock', v: 1, at: Date.now(), tx: await p(store('tx').getAll()), kv: await p(store('kv').getAll()), loans: await p(store('loans').getAll()) };
    },
    async restore(o) {
      for (const n of ['tx', 'kv', 'loans']) await p(store(n, 'readwrite').clear());
      for (const t of o.tx || []) await p(store('tx', 'readwrite').put(t));
      for (const r of o.kv || []) await p(store('kv', 'readwrite').put(r));
      for (const l of o.loans || []) await p(store('loans', 'readwrite').put(l));
      await DB.kvSet('seeded.v2', true); await DB.kvSet('loans.v1', true);
    },
    async wipe() {
      const keep = await DB.kvGet('profile', { name: 'Friend' });
      const cc = await DB.kvGet('customCats', null);
      for (const n of ['tx', 'kv', 'loans']) await p(store(n, 'readwrite').clear());
      await DB.kvSet('profile', keep); if (cc) await DB.kvSet('customCats', cc);
      await DB.kvSet('budget', { monthly: 30000, cats: {} });
      await DB.kvSet('recurring', []); await DB.kvSet('goals', []);
      await DB.kvSet('car', { model: 'My car', plate: '', odometer: 0, reminders: [], parkingThisMonth: 0 });
      await DB.kvSet('accounts', { cards: [], banks: [], wallets: [
        { id: 'w1', name: 'PhonePe', letter: 'P', color: '#a48cf5', bg: '#241d3f' }, { id: 'w2', name: 'Google Pay', letter: 'G', color: '#6ea8fe', bg: '#15293f' } ] });
      await DB.kvSet('seeded.v2', true); await DB.kvSet('loans.v1', true);
    },
  };

  /* ---------- helpers ---------- */
  const INR = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const INR2 = (n) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const dayKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const monthKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  const fmtTime = (d) => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
  const fmtDay = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const uid = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  const CATS = [
    { id: 'food', name: 'Food', letter: 'F', color: '#f5b04c', bg: '#3a2a10' },
    { id: 'car', name: 'Car', letter: 'C', color: '#6ea8fe', bg: '#15293f' },
    { id: 'shop', name: 'Shop', letter: 'S', color: '#f06ba8', bg: '#3a1730' },
    { id: 'bills', name: 'Bills', letter: 'B', color: '#3fd68f', bg: '#0f2e25' },
    { id: 'travel', name: 'Travel', letter: 'T', color: '#a48cf5', bg: '#241d3f' },
    { id: 'health', name: 'Health', letter: 'H', color: '#e5645f', bg: '#3a1512' },
    { id: 'groc', name: 'Groc.', letter: 'G', color: '#3ec9b0', bg: '#0e2f2a' },
    { id: 'fun', name: 'Fun', letter: 'E', color: '#d8c94a', bg: '#37330f' },
    { id: 'rent', name: 'Rent', letter: 'R', color: '#9aa7b5', bg: '#26303c' },
  ];
  const catById = (id) => CATS.find(c => c.id === id) || CATS[0];

  /* deterministic PRNG for seed */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- seed ---------- */
  async function seedIfEmpty() {
    const seeded = await DB.kvGet('seeded.v2', false);
    if (seeded) return;
    await DB.wipe(); return;
    const rnd = mulberry32(20261205);
    const now = new Date();
    const txs = [];
    const push = (daysAgo, h, m, merchant, amount, category, method, app, account, extra) => {
      const d = new Date(now); d.setDate(d.getDate() - daysAgo); d.setHours(h, m, 0, 0);
      txs.push(Object.assign({ id: uid() + txs.length, type: 'expense', merchant, amount, category, method, app: app || '', account: account || '', note: '', ts: d.getTime(), source: 'seed' }, extra || {}));
    };

    // showcase rows (match the design)
    push(0, 11, 42, 'Sharma Tea Stall', 1000, 'food', 'upi', 'PhonePe', 'HDFC ••4821', { utr: '4348 2917 6025', source: 'share' });
    push(0, 9, 5, 'Medplus', 240, 'health', 'upi', 'GPay', '');
    push(1, 20, 55, 'Zomato', 468, 'food', 'upi', 'GPay', '');
    push(2, 17, 10, 'Reliance Fresh', 1850, 'groc', 'cash', '', '');

    // fuel fills: consistent odometer + litres so mileage lands near 17.4 km/l
    const FINAL_ODO = 28410;
    const fillPlan = [
      { daysAgo: 1, merchant: 'HP Petrol Pump', litres: 24.1, price: 103.7, km: 419, method: 'card', app: '', account: 'HDFC Card', h: 18, m: 40 },
      { daysAgo: 11, merchant: 'Indian Oil', litres: 21.6, price: 103.2, km: 376, method: 'upi', app: 'GPay', account: '', h: 18, m: 30 },
      { daysAgo: 22, merchant: 'HP Petrol Pump', litres: 23.4, price: 103.5, km: 407, method: 'upi', app: 'PhonePe', account: '', h: 9, m: 15 },
      { daysAgo: 33, merchant: 'Indian Oil', litres: 22.8, price: 103.4, km: 397, method: 'card', app: '', account: 'HDFC Card', h: 19, m: 5 },
      { daysAgo: 45, merchant: 'HP Petrol Pump', litres: 24.9, price: 103.1, km: 433, method: 'upi', app: 'GPay', account: '', h: 8, m: 50 },
      { daysAgo: 57, merchant: 'Indian Oil', litres: 21.2, price: 103.6, km: 369, method: 'cash', app: '', account: '', h: 17, m: 25 },
      { daysAgo: 68, merchant: 'HP Petrol Pump', litres: 23.9, price: 103.3, km: 416, method: 'upi', app: 'PhonePe', account: '', h: 10, m: 10 },
      { daysAgo: 80, merchant: 'Indian Oil', litres: 22.1, price: 103.8, km: 385, method: 'card', app: '', account: 'HDFC Card', h: 18, m: 45 },
      { daysAgo: 92, merchant: 'HP Petrol Pump', litres: 24.4, price: 103.0, km: 425, method: 'upi', app: 'GPay', account: '', h: 9, m: 30 },
      { daysAgo: 104, merchant: 'Indian Oil', litres: 21.9, price: 103.9, km: 381, method: 'upi', app: 'PhonePe', account: '', h: 19, m: 20 },
      { daysAgo: 116, merchant: 'HP Petrol Pump', litres: 23.2, price: 103.4, km: 404, method: 'cash', app: '', account: '', h: 8, m: 40 },
      { daysAgo: 128, merchant: 'Indian Oil', litres: 22.6, price: 103.2, km: 393, method: 'upi', app: 'GPay', account: '', h: 17, m: 55 },
      { daysAgo: 140, merchant: 'HP Petrol Pump', litres: 24.0, price: 103.5, km: 418, method: 'card', app: '', account: 'HDFC Card', h: 10, m: 5 },
      { daysAgo: 152, merchant: 'Indian Oil', litres: 21.5, price: 103.7, km: 374, method: 'upi', app: 'PhonePe', account: '', h: 18, m: 10 },
      { daysAgo: 164, merchant: 'HP Petrol Pump', litres: 23.7, price: 103.3, km: 412, method: 'cash', app: '', account: '', h: 9, m: 0 },
    ];
    let odo = FINAL_ODO;
    for (const f of fillPlan) {
      const amt = Math.round(f.litres * f.price);
      push(f.daysAgo, f.h, f.m, f.merchant, amt, 'car', f.method, f.app, f.account, { fuel: { litres: f.litres, pricePerL: f.price, odo } });
      odo -= f.km;
    }

    // Dec filler
    push(2, 12, 0, 'Swiggy', 380, 'food', 'upi', 'PhonePe', '');
    push(3, 9, 30, 'Chai Point', 60, 'food', 'upi', 'PhonePe', '');
    push(3, 19, 0, 'Parking', 100, 'car', 'cash', '', '');
    push(1, 8, 0, 'Rent', 9000, 'rent', 'bank', '', 'HDFC Savings');
    push(4, 13, 20, 'DMart', 1240, 'groc', 'card', '', 'HDFC Card');
    push(4, 21, 5, 'Amazon', 2100, 'shop', 'card', '', 'HDFC Card');
    push(5, 10, 45, 'Electricity', 1150, 'bills', 'upi', 'PhonePe', '');

    // previous months generator (Jul..Nov)
    const MENU = {
      food: [['Sharma Tea Stall', 30, 120], ['Zomato', 220, 620], ['Swiggy', 240, 560], ['Chai Point', 40, 90], ['Hotel Annapurna', 180, 450]],
      car: [['Fastag', 100, 400], ['Parking', 50, 150], ['Car wash', 150, 300]],
      shop: [['Amazon', 700, 2800], ['Flipkart', 600, 2400], ['Myntra', 800, 2200]],
      bills: [['Airtel Wi-Fi', 1499, 1499], ['Netflix', 649, 649], ['Electricity', 800, 1500], ['Jio Recharge', 299, 719]],
      groc: [['Reliance Fresh', 900, 2000], ['DMart', 1000, 2200]],
      health: [['Medplus', 150, 800]],
      fun: [['BookMyShow', 300, 900], ['Spotify', 119, 119]],
      rent: [['Rent', 9000, 9000]],
      travel: [['Uber', 150, 450], ['IRCTC', 400, 1400]],
    };
    const COUNTS = { food: 12, car: 3, shop: 3, bills: 4, groc: 4, health: 1, fun: 2, rent: 1, travel: 2 };
    const METHODS = [['upi', 'PhonePe'], ['upi', 'GPay'], ['card', 'HDFC Card'], ['cash', '']];
    for (let mBack = 5; mBack >= 1; mBack--) {
      const base = new Date(now.getFullYear(), now.getMonth() - mBack, 1);
      const daysIn = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
      Object.keys(COUNTS).forEach(cat => {
        for (let i = 0; i < COUNTS[cat]; i++) {
          const opts = MENU[cat]; const o = opts[Math.floor(rnd() * opts.length)];
          const amt = Math.round(o[1] + rnd() * (o[2] - o[1]));
          const day = 1 + Math.floor(rnd() * daysIn);
          const mm = METHODS[Math.floor(rnd() * METHODS.length)];
          const d = new Date(base.getFullYear(), base.getMonth(), day, 8 + Math.floor(rnd() * 13), Math.floor(rnd() * 60));
          const t = { id: uid() + txs.length, type: 'expense', merchant: o[0], amount: amt, category: cat, method: mm[0], app: mm[0] === 'upi' ? mm[1] : '', account: mm[0] === 'card' ? 'HDFC Card' : (mm[0] === 'bank' ? 'HDFC Savings' : ''), note: '', ts: d.getTime(), source: 'seed' };
          txs.push(t);
        }
      });
    }

    for (const t of txs) await DB.putTx(t);

    await DB.kvSet('profile', { name: 'Romit' });
    await DB.kvSet('budget', { monthly: 38000, cats: { food: 8000, car: 6000, shop: 3000 } });
    await DB.kvSet('recurring', [
      { id: 'r1', name: 'Airtel Wi-Fi', amount: 1499, day: 8, letter: 'W', color: '#f5b04c', bg: '#3a2a10' },
      { id: 'r2', name: 'Netflix', amount: 649, day: 12, letter: 'N', color: '#a48cf5', bg: '#241d3f' },
    ]);
    await DB.kvSet('goals', [{ id: 'g1', name: 'New phone', saved: 18000, target: 60000 }]);
    await DB.kvSet('car', {
      model: 'HYUNDAI I20', plate: 'OD 02 AB 1234', odometer: 28410,
      reminders: [
        { id: 'c1', name: 'Service due', sub: 'at 30,000 km · about 1,590 km left', tag: 'Soon', tagColor: '#f5b04c', letter: 'S', color: '#f5b04c', bg: '#3a2a10' },
        { id: 'c2', name: 'Insurance renewal', sub: '14 Feb 2027 · ₹12,400 last year', tag: '70 days', tagColor: '#6ea8fe', letter: 'I', color: '#e5645f', bg: '#3a1512' },
      ],
      parkingThisMonth: 500,
    });
    await DB.kvSet('accounts', {
      cards: [{ id: 'cc1', name: 'HDFC CREDIT CARD', due: 18240, dueDate: 8, num: '4821', limit: 100000 }],
      banks: [
        { id: 'b1', name: 'HDFC Savings', sub: 'UPI: romit@okhdfcbank', bal: 41300, letter: 'H', color: '#6ea8fe', bg: '#15293f' },
      ],
      wallets: [
        { id: 'w1', name: 'PhonePe', letter: 'P', color: '#a48cf5', bg: '#241d3f' },
        { id: 'w2', name: 'Google Pay', letter: 'G', color: '#6ea8fe', bg: '#15293f' },
      ],
    });
    await DB.kvSet('seeded.v2', true);
  }

  async function seedLoans() {
    const done = await DB.kvGet('loans.v1', false);
    if (done) return;
    const loans = [
      {
        id: 'loan-car', type: 'loan', name: 'HDFC Car Loan', lender: 'HDFC Bank',
        outstanding: 390000, total: 720000, emi: 14200, emiDay: 8, paidCount: 21, totalCount: 60,
        rate: '9.4% p.a.', ends: 'Sep 2029', upiId: 'hdfcloan@hdfcbank', autoDebit: false,
        letter: 'C', color: '#6ea8fe', bg: '#15293f', lastPaidMonth: '2026-11',
        history: [
          { label: 'Nov EMI', date: '8 Nov', app: 'PhonePe', amount: 14200, matched: true },
          { label: 'Oct EMI', date: '8 Oct', app: 'GPay', amount: 14200, matched: true },
          { label: 'Sep EMI', date: '9 Sep', app: 'PhonePe', amount: 14200, matched: false },
        ],
      },
      {
        id: 'loan-phone', type: 'loan', name: 'Bajaj Finserv · Phone', lender: 'Bajaj Finance',
        outstanding: 21300, total: 38250, emi: 4250, emiDay: 15, paidCount: 4, totalCount: 9,
        rate: '0% (No Cost EMI)', ends: 'Aug 2027', upiId: '', autoDebit: false,
        letter: 'B', color: '#f06ba8', bg: '#3a1730', lastPaidMonth: '2026-11', history: [],
      },
      {
        id: 'loan-personal', type: 'loan', name: 'Personal Loan · ICICI', lender: 'ICICI Bank',
        outstanding: 231000, total: 300000, emi: 13000, emiDay: 20, paidCount: 0, totalCount: 24,
        rate: '11.2% p.a.', ends: 'Nov 2028', upiId: '', autoDebit: true,
        letter: 'P', color: '#a48cf5', bg: '#241d3f', lastPaidMonth: '2026-11', history: [],
      },
      {
        id: 'cc-hdfc', type: 'card', name: 'HDFC ••4821', lender: 'HDFC Bank',
        outstanding: 18240, minDue: 912, dueDay: 8, limit: 100000,
        letter: 'H', color: '#6ea8fe', bg: '#15293f', history: [],
      },
    ];
    for (const l of loans) await DB.putLoan(l);
    await DB.kvSet('loans.v1', true);
  }

  window.DB = DB;
  window.K = { INR, INR2, sameDay, dayKey, monthKey, fmtTime, fmtDay, uid, CATS, catById, seedIfEmpty, seedLoans };
})();
