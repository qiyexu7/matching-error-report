{
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAYS = ['还没定', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const KEEP = 'njxb'; // 这些分类打勾后长期记住「家里有」
const ICON = {
  heart: '<svg class="ic" viewBox="0 0 24 24"><path d="M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 11.500 19 15 12 20z"/></svg>',
  plus: '<svg class="ic" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg class="ic" viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>',
  clock: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2M9 2h6"/></svg>',
  copy: '<svg class="ic" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
};

/* ---------- 数据整理 ---------- */
for (const r of RECIPES) r.ing = r.i.split(',').map(x => {
  const m = x.trim().match(/^(\S+)\s+([\d.]+)?\s*(.+?)(\?)?$/);
  const kg = m[3] === 'kg'; return { id: m[1], q: m[2] ? +m[2] * (kg ? 1000 : 1) : null, u: kg ? 'g' : m[3], opt: !!m[4] };
});
const BY = Object.fromEntries(RECIPES.map(r => [r.id, r]));
// 推荐顺序：中西交替、类型错开
const ORDER = (() => { const key = r => { let h = 7; for (const c of r.id) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; }; return [...RECIPES].sort((a, b) => key(a) - key(b)); })();
const TYPES = ['猪肉', '牛羊肉', '鸡鸭', '海鲜', '豆腐蛋', '蔬菜', '汤羹', '面饭', '小吃早餐', '甜点'];
const KINDS = [['all', '全部', () => true], ['cn', '中餐', r => r.c === 'cn'], ['west', '西餐', r => r.c === 'west'], ['pc', '高压锅', r => !!r.p]];
const FLAGS = [['fast', '20 分钟内', r => r.m <= 20], ['mild', '不辣', r => !r.h], ['spicy', '要够辣', r => r.h >= 2], ['easy', '新手也行', r => r.d === 1], ['air', '空气炸锅', r => /空气炸锅/.test(r.e)], ['oven', '烤箱', r => /烤箱/.test(r.e)], ['mart', '不用中国调料', r => !r.ing.some(x => ING[x.id].cn && !x.opt)], ['fav', '我收藏的', r => !!D.favs[r.id]]];
const usedIn = {}; for (const r of RECIPES) for (const x of r.ing) (usedIn[x.id] ??= new Set).add(r.id);
const gmk = k => 'https://www.gmarket.co.kr/n/search?keyword=' + encodeURIComponent(k);
const cpg = k => 'https://www.coupang.com/np/search?q=' + encodeURIComponent(k);

function amount(x, k) {
  if (x.q == null) return x.u;
  let q = x.q * k;
  if (/^(g|ml)$/.test(x.u)) { q = q < 30 ? Math.round(q) : Math.round(q / 5) * 5; return q >= 1000 ? +(q / 1000).toFixed(2) + (x.u === 'g' ? ' kg' : ' L') : q + ' ' + x.u; }
  const whole = Math.floor(q + .06), f = q - whole, fr = f < .1 ? '' : f < .2 ? '⅛' : f < .3 ? '¼' : f < .42 ? '⅓' : f < .6 ? '½' : f < .7 ? '⅔' : '¾';
  return (whole || !fr ? Math.max(whole, fr ? 0 : 1) || '' : '') + fr + ' ' + x.u;
}

/* ---------- 存储：有共享库就同步，没有就存本机 ---------- */
const COLS = ['menu', 'have', 'favs', 'extra'], D = {};
for (const c of COLS) { try { D[c] = JSON.parse(localStorage.getItem('ckb-' + c)) || {}; } catch { D[c] = {}; } }
let db = null, dbTried = false, queue = [], syncErr = false; const chain = {}, fly = {};
const cache = c => { try { localStorage.setItem('ckb-' + c, JSON.stringify(D[c])); } catch {} };
function put(c, id, v) {
  if (v === null) delete D[c][id]; else D[c][id] = v;
  cache(c); badges();
  if (db) send(c, id, v); else if (!dbTried) queue.push([c, id, v]);
}
function send(c, id, v) {
  const k = c + '/' + id, tok = {}; fly[k] = { v, tok };
  chain[k] = (chain[k] || Promise.resolve())
    .then(() => v === null ? db.doc(k).delete() : db.doc(k).set(v))
    .then(() => { if (syncErr) { syncErr = false; } }, () => { if (!syncErr) toast('没能同步，已先存在这台设备上'); syncErr = true; })
    .finally(() => { if (fly[k]?.tok === tok) delete fly[k]; });
}
async function connect() {
  try { db = await window.claude?.use?.('db') || null; } catch { db = null; }
  dbTried = true;
  if (!db) { queue = []; return; }
  for (const a of queue) send(...a); queue = [];
  for (const c of COLS) db.collection(c).onSnapshot(s => {
    if (s.metadata.fromCache && s.empty) return;
    const next = Object.fromEntries(s.docs.map(d => [d.id, { ...d.data() }]));
    for (const k in fly) { const [cc, id] = k.split('/'); if (cc === c) { if (fly[k].v === null) delete next[id]; else next[id] = fly[k].v; } }
    if (JSON.stringify(next) === JSON.stringify(D[c])) return;
    D[c] = next; cache(c); badges(); refresh();
  }, () => { db = null; });
}

/* ---------- 小工具 ---------- */
let tt; function toast(m) { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 2600); }
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); }
  catch { const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); if (!ok) return toast('复制被浏览器拦下了，请长按文字复制'); }
  toast(msg || '已复制 ' + text);
}
const F = { kind: 'all', type: '', flags: [], q: '', sort: '', pot: 'f', icat: '', iq: '', serv: {} };
try { F.pot = localStorage.getItem('ckb-pot') || 'f'; } catch {}

/* ---------- 菜谱列表 ---------- */
const hotTxt = h => ['', '微辣', '中辣', '很辣'][h];
const matchQ = (r, q) => q.split(/\s+/).every(w => (r.n + r.b + r.t + r.e).toLowerCase().includes(w) || r.ing.some(x => (ING[x.id].zh + ING[x.id].ko).toLowerCase().includes(w)));
function found() {
  const kind = KINDS.find(k => k[0] === F.kind)[2], fl = FLAGS.filter(f => F.flags.includes(f[0])), q = F.q.trim().toLowerCase();
  let a = ORDER.filter(r => kind(r) && (!F.type || r.t === F.type) && fl.every(f => f[2](r)) && (!q || matchQ(r, q)));
  if (q) a = a.map(r => [r, r.n.includes(q) ? 0 : 1]).sort((x, y) => x[1] - y[1]).map(x => x[0]);
  if (F.sort) a = [...a].sort((x, y) => F.sort === 'i' ? x.ing.length - y.ing.length : x[F.sort] - y[F.sort] || x.m - y.m);
  return a;
}
const card = r => `<article class="card"><span class="pic" style="background:${GROUND[r.t]}">${dishArt(r)}</span>
<h3><a href="#${r.id}">${r.n}</a></h3><div class="meta"><span>${r.m} 分钟</span><span>${['', '简单', '一般', '有点难'][r.d]}</span>${r.h ? `<span class="hot">${hotTxt(r.h)}</span>` : ''}</div><p>${r.b}</p>
<button class="add" data-add="${r.id}" aria-pressed="${!!D.menu[r.id]}" aria-label="把${r.n}加进菜单" title="加进菜单">${D.menu[r.id] ? ICON.check : ICON.plus}</button>
<button class="fav" data-fav="${r.id}" aria-pressed="${!!D.favs[r.id]}" aria-label="收藏${r.n}" title="收藏">${ICON.heart}</button></article>`;
function drawList() {
  $('kinds').innerHTML = KINDS.map(([k, n, f]) => `<button data-kind="${k}" aria-pressed="${F.kind === k}">${n}<small>${RECIPES.filter(f).length} 道</small></button>`).join('');
  $('types').innerHTML = TYPES.map(t => `<button class="chip" data-type="${t}" aria-pressed="${F.type === t}">${t}</button>`).join('');
  $('flags').innerHTML = FLAGS.map(([k, n]) => `<button class="chip" data-flag="${k}" aria-pressed="${F.flags.includes(k)}">${n}</button>`).join('');
  $('pcbox').hidden = F.kind !== 'pc';
  if (F.kind === 'pc') { const open = $('pcbox').querySelector('details')?.open; $('pcbox').innerHTML = `<div class="row"><b>你家的高压锅是</b>${potSeg()}</div><details${open ? ' open' : ''}><summary>安全要点和时间速查表</summary><ul class="rules">${PC_RULES.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul><table><thead><tr><th>食材</th><th>明火</th><th>电</th><th>备注</th></tr></thead><tbody>${PC_TABLE.map(t => `<tr><td>${t[0]}</td><td class="n">${t[1]}</td><td class="n">${t[2]}</td><td>${t[3]}</td></tr>`).join('')}</tbody></table><p style="margin-top:12px">单位是分钟。明火从上汽、转小火后开始算；电压力锅用高压档。韩国的 <span class="ko">압력밥솥</span>（压力电饭煲）选 <span class="ko">만능찜</span>（万能蒸炖）档，按“电”那列。以你家锅的说明书为准。</p></details>`; }
  drawGrid();
}
function drawGrid() {
  const a = found(); const any = F.type || F.flags.length || F.q.trim();
  $('count').textContent = `${a.length} 道菜`; $('clear').hidden = !any;
  $('grid').innerHTML = a.length ? a.map(card).join('') : `<div class="empty" style="grid-column:1/-1"><h2>没有同时符合这些条件的菜</h2><p>少选一个条件，或者换个食材名试试，比如“五花肉”“番茄”“虾”。</p><button class="btn" data-clear>清除筛选</button></div>`;
}
const potSeg = () => `<span class="seg"><button data-pot="f" aria-pressed="${F.pot === 'f'}">明火高压锅</button><button data-pot="e" aria-pressed="${F.pot === 'e'}">电压力锅</button></span>`;

/* ---------- 菜谱详情 ---------- */
const pText = r => F.pot === 'e' ? `选高压（肉类）档压 ${r.p.e} 分钟` : `大火煮到上汽，转小火压 ${r.p.f} 分钟`;
const stepHTML = (r, w) => (r.p ? w.replace('{P}', pText(r)) : w).replace(/(\d+(?:\.\d+)?)(?:[–-](\d+))?\s*(分钟|小时)/g, (m, a, b, u) => { const s = Math.round(+a * (u === '小时' ? 3600 : 60)); return `<button class="t" data-timer="${s}" data-name="${r.n}" aria-label="计时 ${m}">${ICON.clock}${m}</button>`; });
function buyRow(id, amt, o = {}) {
  const g = ING[id];
  return `<li class="${o.cls || ''}">${o.pre || ''}<div class="nm">${g.zh}<span>${amt}</span>${g.cn && !o.nocn ? '<i class="tag" style="font-style:normal">中国食品店</i>' : ''}${o.tag || ''}</div>
<button class="ko" data-copy="${g.ko}" title="点一下复制">${g.ko}</button>
<div class="go">${o.act || ''}<a href="${cpg(g.ko)}" target="_blank" rel="noopener" aria-label="在 Coupang 搜${g.zh}">Coupang</a><a href="${gmk(g.ko)}" target="_blank" rel="noopener" aria-label="在 Gmarket 搜${g.zh}">Gmarket</a></div>
${o.brief ? '' : `<small>${g.note ? g.note + '。' : ''}${g.alt.length ? '也可以搜 ' + g.alt.map(a => `<button class="ko" data-copy="${a.ko}">${a.ko}</button>（${a.zh}）`).join('、') : ''}</small>`}</li>`;
}
let cur = null;
function drawDish(r) {
  cur = r; const s = F.serv[r.id] || D.menu[r.id]?.s || r.s, k = s / r.s, lt = /^#(f|e8b)/.test(GROUND[r.t]);
  const fresh = r.ing.filter(x => !'jx'.includes(ING[x.id].cat)), sea = r.ing.filter(x => 'jx'.includes(ING[x.id].cat));
  const row = (x, brief) => buyRow(x.id, amount(x, k), { brief, tag: (x.opt ? '<i class="tag" style="font-style:normal">可不放</i>' : '') + (D.have[x.id] ? '<i class="tag" style="font-style:normal">家里有</i>' : ''), cls: D.have[x.id] ? 'have' : '' });
  $('v-dish').innerHTML = `<div class="hero ${lt ? 'lt' : ''}" style="background:${GROUND[r.t]}"><div class="wrap"><div><a class="back" href="#recipes">← 所有菜谱</a><h1 class="dish">${r.n}</h1><p>${r.b}</p>
<div class="meta"><span>${r.m} 分钟</span><span>${['', '简单', '一般', '有点难'][r.d]}</span><span>${r.h ? hotTxt(r.h) : '不辣'}</span><span>${r.e}</span></div></div>${dishArt(r)}
<div class="row act"><button class="btn red" data-cook style="background:#2a1220">开始做</button><button class="btn" style="background:#fff" data-add="${r.id}">${D.menu[r.id] ? ICON.check + '已在菜单里' : ICON.plus + '加进菜单'}</button><button class="btn" style="background:#fff" data-fav="${r.id}">${D.favs[r.id] ? '已收藏' : '收藏'}</button><button class="btn jump" data-jump style="background:#fff">看做法</button></div></div></div>
<div class="wrap cols"><div><div class="head"><h2>要买的食材</h2><span class="step"><button data-serv="-1" aria-label="减一人份">−</button><output>${s} 人份</output><button data-serv="1" aria-label="加一人份">＋</button></span></div>
<ul class="buy">${fresh.map(x => row(x)).join('')}</ul><p class="sub">调料</p><ul class="buy">${sea.map(x => row(x, true)).join('')}</ul></div>
<div class="how" id="how"><div class="head"><h2>做法</h2></div>${r.p ? `<div class="press">${potSeg()}<div class="big">${F.pot === 'e' ? `高压档 ${r.p.e} 分钟` : `上汽后小火 ${r.p.f} 分钟`}</div><div>泄压：${r.p.r}。浮子阀落下、不出汽了才能开盖。液体至少 200 ml，肉菜不超过锅的三分之二，豆类和粥不超过一半。</div></div>` : ''}
<ol class="steps">${r.w.map(w => `<li><div>${stepHTML(r, w)}</div></li>`).join('')}</ol><div class="note"><b>诀窍</b>${r.tip}</div>${s !== r.s ? `<p class="sub" style="font-weight:400">步骤里写的用量是 ${r.s} 人份，食材表已按 ${s} 人份换算。${s > r.s ? '量变多时，炒菜分两锅，炖煮时间不变。' : ''}</p>` : ''}</div></div>`;
}

/* ---------- 菜单 ---------- */
function drawMenu() {
  const a = Object.entries(D.menu).filter(([id]) => BY[id]).sort((x, y) => (x[1].d || 9) - (y[1].d || 9) || (x[1].at || 0) - (y[1].at || 0));
  $('v-menu').innerHTML = `<div class="head"><h2>${a.length ? `菜单里有 ${a.length} 道菜` : '菜单还是空的'}</h2><div class="row"><button class="btn line" data-combo>帮我配一荤一素一汤</button>${a.length ? '<a class="btn" href="#shopping">去看购物清单</a>' : ''}</div></div>
${a.length ? `<ul class="menu">${a.map(([id, v]) => { const r = BY[id]; return `<li><a class="pic" href="#${id}" style="background:${GROUND[r.t]}" tabindex="-1">${dishArt(r)}</a><div><h3><a href="#${id}">${r.n}</a></h3><div class="meta"><span>${r.m} 分钟</span><span>${r.e}</span></div></div>
<div class="ctl"><select data-day="${id}" aria-label="${r.n}安排在哪天">${DAYS.map((d, i) => `<option value="${i}"${(+v.d || 0) === i ? ' selected' : ''}>${d}</option>`).join('')}</select><span class="step"><button data-ms="${id}" data-n="-1" aria-label="减一人份">−</button><output>${+v.s || r.s} 人份</output><button data-ms="${id}" data-n="1" aria-label="加一人份">＋</button></span><button class="btn line" data-cooked="${id}">做完了</button></div></li>`; }).join('')}</ul>` : `<div class="empty"><p>在菜谱上点加号，菜就会放进来，所有食材自动合并成一张韩语购物清单。拿不定主意就让它帮你配。</p><a class="btn" href="#recipes">去挑菜</a></div>`}`;
}
function combo() {
  const pick = f => { const a = RECIPES.filter(r => f(r) && !D.menu[r.id]); return a[Math.random() * a.length | 0]; };
  const c = Math.random() < .7 ? 'cn' : 'west';
  const got = [pick(r => r.c === c && ['猪肉', '牛羊肉', '鸡鸭', '海鲜'].includes(r.t) && r.m <= 60), pick(r => r.c === c && ['蔬菜', '豆腐蛋'].includes(r.t) && r.m <= 40), pick(r => r.c === c && r.t === '汤羹')].filter(Boolean);
  got.forEach((r, i) => put('menu', r.id, { s: 2, d: 0, at: Date.now() + i }));
  toast('加了 ' + got.map(r => r.n).join('、')); drawMenu();
}

/* ---------- 购物清单 ---------- */
function shopItems() {
  const m = {};
  for (const [id, v] of Object.entries(D.menu)) { const r = BY[id]; if (!r) continue; const k = (+v.s || r.s) / r.s;
    for (const x of r.ing) { const e = m[x.id] ??= { id: x.id, sum: {}, from: [], opt: true }; if (!x.opt) e.opt = false; if (!e.from.includes(r.n)) e.from.push(r.n); if (x.q != null) e.sum[x.u] = (e.sum[x.u] || 0) + x.q * k; } }
  for (const [id, v] of Object.entries(D.extra)) if (v.ing && ING[v.ing] && !m[v.ing]) m[v.ing] = { id: v.ing, sum: {}, from: [], extra: id };
  return Object.values(m).map(e => ({ ...e, amt: Object.entries(e.sum).map(([u, q]) => amount({ q, u }, 1)).join(' + ') || (e.extra ? '' : '适量') }));
}
const custom = () => Object.entries(D.extra).filter(([, v]) => !v.ing && v.name);
function drawShop() {
  const items = shopItems(), cus = custom();
  $('copyall').hidden = !items.length && !cus.length;
  const groups = [...Object.entries(CATS).map(([c, n]) => [n, items.filter(e => ING[e.id].cat === c && !ING[e.id].cn)]), ['中国食品店，凑一单省运费', items.filter(e => ING[e.id].cn)]].filter(g => g[1].length);
  const row = e => buyRow(e.id, e.amt, { nocn: true, cls: D.have[e.id] ? 'done' : '', tag: e.opt ? '<i class="tag" style="font-style:normal">可不放</i>' : '', act: e.extra ? `<button data-xdel="${esc(e.extra)}" aria-label="删掉${ING[e.id].zh}">删</button>` : '',
    pre: `<label class="ck"><input type="checkbox" data-have="${e.id}"${D.have[e.id] ? ' checked' : ''} aria-label="${ING[e.id].zh}有了"></label>` });
  $('shoplist').innerHTML = (items.length || cus.length ? '' : `<div class="empty"><h3>清单是空的</h3><p>先在菜单里加几道菜，这里会列出要买什么、买多少、韩语怎么搜。</p><a class="btn" href="#recipes">去挑菜</a></div>`)
    + (cus.length ? `<h3>自己加的</h3><ul class="buy">${cus.map(([id, v]) => `<li class="${v.done ? 'done' : ''}"><label class="ck"><input type="checkbox" data-xdone="${esc(id)}"${v.done ? ' checked' : ''} aria-label="买好了"></label><div class="nm">${esc(v.name)}</div><div class="go"><button data-xdel="${esc(id)}">删</button></div></li>`).join('')}</ul>` : '')
    + groups.map(([n, a]) => `<h3><span>${n}</span><span>${a.filter(e => !D.have[e.id]).length} 样没买</span></h3><ul class="buy two">${a.sort((x, y) => !!D.have[x.id] - !!D.have[y.id]).map(row).join('')}</ul>`).join('')
    + (items.length ? `<p class="sync" style="margin-top:20px">来自：${[...new Set(items.flatMap(e => e.from))].join('、')}</p>` : '');
}
function badges() {
  const n = Object.keys(D.menu).filter(id => BY[id]).length; $('nmenu').textContent = n || '';
  $('nshop').textContent = (shopItems().filter(e => !D.have[e.id]).length + custom().filter(([, v]) => !v.done).length) || '';
}
function cooked(id) { // 做完：移出菜单，并清掉只有它用到的生鲜勾选
  put('menu', id, null);
  const left = new Set(Object.keys(D.menu).flatMap(m => BY[m]?.ing.map(x => x.id) || []));
  for (const x of BY[id].ing) if (D.have[x.id] && !KEEP.includes(ING[x.id].cat) && !left.has(x.id)) put('have', x.id, null);
}

/* ---------- 食材词典 ---------- */
function drawIng() {
  $('icats').innerHTML = [['', '全部'], ...Object.entries(CATS), ['cn', '中国食品店']].map(([c, n]) => `<button class="chip" data-icat="${c}" aria-pressed="${F.icat === c}">${n}</button>`).join('');
  const q = F.iq.trim().toLowerCase();
  const a = Object.values(ING).filter(g => (!F.icat || (F.icat === 'cn' ? g.cn : g.cat === F.icat)) && (!q || (g.zh + g.ko + g.note + g.alt.map(x => x.ko + x.zh).join('')).toLowerCase().includes(q)));
  $('ilist').innerHTML = a.length ? `<ul class="buy two">${a.map(g => buyRow(g.id, '', { tag: `<button class="tag" data-uses="${g.id}">${usedIn[g.id]?.size || 0} 道菜用到</button>`, act: `<button data-want="${g.id}" aria-label="把${g.zh}加进购物清单" title="加进购物清单">${ICON.plus}</button>` })).join('')}</ul>` : `<div class="empty"><p>没找到“${esc(F.iq)}”。换个说法试试，比如搜“猪”“葱”“酱”。</p></div>`;
}
$('gloss').innerHTML = `냉장 冷藏|냉동 冷冻|생 生的|자숙 已煮熟|훈제 烟熏|손질 已处理好|절단 已切块|다짐육 绞肉|구이용 煎烤用|국거리 煲汤用|찜용 炖煮用|수육용 白煮用|볶음용 炒菜用|덩어리 整块|국내산 韩国产|수입산 进口|무료배송 免运费|합배송 合并发货|오늘출발 今天发货|품절 卖完了|소비기한 可食用期限|개 个|봉 袋|단 捆|무가당 无糖|무염 无盐`.split('|').map(x => { const [k, ...z] = x.split(' '); return `<div><span class="ko">${k}</span>${z.join(' ')}</div>`; }).join('');

/* ---------- 计时器 ---------- */
let timers = [], tick, ac;
function addTimer(sec, name) { try { ac ??= new AudioContext(); ac.resume(); } catch {} timers.push({ id: Date.now() + Math.random(), end: Date.now() + sec * 1000, name }); drawTimers(); tick ??= setInterval(drawTimers, 500); }
function beep() { try { for (let i = 0; i < 4; i++) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = i % 2 ? 1175 : 880; g.gain.value = .25; o.connect(g).connect(ac.destination); o.start(ac.currentTime + i * .28); o.stop(ac.currentTime + i * .28 + .18); } } catch {} }
function drawTimers() {
  const box = $('timers'); const host = $('cook').open ? $('slot') : document.body; if (box.parentNode !== host) host.append(box);
  for (const t of timers) { t.left = Math.max(0, Math.ceil((t.end - Date.now()) / 1000)); if (!t.left && (!t.rang || Date.now() - t.rang > 8000 && Date.now() - t.end < 60000)) { t.rang = Date.now(); beep(); } }
  const sig = timers.map(t => t.id).join(); if (box.dataset.sig !== sig) { box.dataset.sig = sig; box.innerHTML = timers.map(t => `<div data-tid="${t.id}"><span>${esc(t.name)}</span><b></b><button data-stop="${t.id}">停</button></div>`).join(''); }
  timers.forEach((t, i) => { const e = box.children[i], h = t.left / 3600 | 0; e.className = t.left ? '' : 'ring'; e.querySelector('b').textContent = t.left ? (h ? h + ':' : '') + String((t.left % 3600) / 60 | 0).padStart(2, '0') + ':' + String(t.left % 60).padStart(2, '0') : '时间到'; });
  if (!timers.length) { clearInterval(tick); tick = null; }
}

/* ---------- 分步模式 ---------- */
let ci = 0, lock;
function drawCook() { const n = cur.w.length; $('cookname').textContent = cur.n; $('cookstep').innerHTML = stepHTML(cur, cur.w[ci]); $('dots').innerHTML = cur.w.map((_, i) => `<i class="${i <= ci ? 'on' : ''}"></i>`).join(''); $('prev').disabled = !ci; $('prev').style.opacity = ci ? 1 : .4; $('next').textContent = ci === n - 1 ? '做好了' : '下一步'; }
async function openCook() { ci = 0; drawCook(); $('cook').showModal(); drawTimers(); try { lock = await navigator.wakeLock?.request('screen'); } catch {} }
function closeCook() { $('cook').close(); }
$('cook').addEventListener('close', () => { try { lock?.release(); } catch {} lock = null; drawTimers(); });
const go = d => { const n = ci + d; if (n < 0) return; if (n >= cur.w.length) { closeCook(); if (D.menu[cur.id]) { cooked(cur.id); drawDish(cur); toast('做好了，已从菜单里移走'); } return; } ci = n; drawCook(); };
$('prev').onclick = () => go(-1); $('next').onclick = () => go(1); $('cookx').onclick = closeCook;
addEventListener('keydown', e => { if (!$('cook').open) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });

/* ---------- 路由 ---------- */
let view = '', listY = 0;
function route() {
  const h = decodeURIComponent(location.hash.slice(1)), r = BY[h], v = r ? 'dish' : ['menu', 'shopping', 'ingredients'].includes(h) ? h : 'recipes';
  if (view === 'recipes' && v !== 'recipes') listY = scrollY;
  const back = view && view !== 'recipes' && v === 'recipes';
  for (const s of ['recipes', 'dish', 'menu', 'shopping', 'ingredients']) $('v-' + s).hidden = s !== v;
  for (const a of document.querySelectorAll('nav a')) a.hash === '#' + (v === 'dish' ? 'recipes' : v) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  view = v; if (r) cur = r; refresh();
  scrollTo({ top: back ? listY : 0, behavior: 'instant' });
}
function refresh() { ({ recipes: drawList, dish: () => drawDish(cur), menu: drawMenu, shopping: drawShop, ingredients: drawIng })[view]?.(); }

/* ---------- 事件 ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-clear]'); if (!b) return; const d = b.dataset;
  if (d.kind) { F.kind = d.kind; drawList(); }
  else if (d.type) { F.type = F.type === d.type ? '' : d.type; drawList(); }
  else if (d.flag) { F.flags = F.flags.includes(d.flag) ? F.flags.filter(x => x !== d.flag) : [...F.flags, d.flag]; drawList(); }
  else if ('clear' in d || b.id === 'clear') { F.type = ''; F.flags = []; F.q = ''; $('q').value = ''; drawList(); }
  else if (b.id === 'lucky') { const a = found(); if (a.length) location.hash = a[Math.random() * a.length | 0].id; }
  else if (d.pot) { F.pot = d.pot; try { localStorage.setItem('ckb-pot', d.pot); } catch {} refresh(); }
  else if (d.copy) copy(d.copy);
  else if (d.add) { const r = BY[d.add], on = D.menu[r.id]; put('menu', r.id, on ? null : { s: F.serv[r.id] || r.s, d: 0, at: Date.now() }); toast(on ? `${r.n}已移出菜单` : `${r.n}已加进菜单，食材在购物清单里`); mark(b, r); }
  else if (d.fav) { const r = BY[d.fav], on = D.favs[r.id]; put('favs', r.id, on ? null : { at: Date.now() }); mark(b, r); }
  else if (d.serv) { const n = Math.min(12, Math.max(1, (F.serv[cur.id] || D.menu[cur.id]?.s || cur.s) + +d.serv)); F.serv[cur.id] = n; if (D.menu[cur.id]) put('menu', cur.id, { ...D.menu[cur.id], s: n }); keep(() => drawDish(cur), `[data-serv="${d.serv}"]`); }
  else if (d.ms) { const v = D.menu[d.ms]; put('menu', d.ms, { ...v, s: Math.min(12, Math.max(1, (+v.s || 2) + +d.n)) }); delete F.serv[d.ms]; keep(drawMenu, `[data-ms="${d.ms}"][data-n="${d.n}"]`); }
  else if (d.cooked) { cooked(d.cooked); toast(`${BY[d.cooked].n}做完了，生鲜的勾也清掉了`); drawMenu(); }
  else if ('combo' in d) combo();
  else if ('jump' in d) $('how').scrollIntoView({ block: 'start' });
  else if (d.xdel) { put('extra', d.xdel, null); drawShop(); }
  else if (b.id === 'copyall') { const it = shopItems().filter(x => !D.have[x.id]); copy([...it.map(x => `${ING[x.id].ko}（${ING[x.id].zh}）${x.amt}`), ...custom().filter(([, v]) => !v.done).map(([, v]) => v.name)].join('\n'), '清单已复制，可以发给家人'); }
  else if (d.want) { put('extra', 'ing-' + d.want, { ing: d.want, at: Date.now() }); if (D.have[d.want]) put('have', d.want, null); toast(`${ING[d.want].zh}已加进购物清单`); }
  else if (d.uses) { Object.assign(F, { kind: 'all', type: '', flags: [], q: ING[d.uses].zh }); $('q').value = F.q; listY = 0; location.hash = 'recipes'; }
  else if ('icat' in d) { F.icat = d.icat; drawIng(); }
  else if (d.timer) { addTimer(+d.timer, d.name); }
  else if (d.stop) { timers = timers.filter(t => t.id !== +d.stop); drawTimers(); }
  else if ('cook' in d) openCook();
});
function keep(draw, sel) { draw(); document.querySelector(sel)?.focus({ preventScroll: true }); }
function mark(b, r) {
  if (view === 'dish') return keep(() => drawDish(r), b.dataset.add ? '#v-dish [data-add]' : '#v-dish [data-fav]');
  const on = b.dataset.add ? D.menu[r.id] : D.favs[r.id]; b.setAttribute('aria-pressed', !!on); if (b.dataset.add) b.innerHTML = on ? ICON.check : ICON.plus;
}
document.addEventListener('change', e => {
  const d = e.target.dataset;
  if (d.have) { put('have', d.have, e.target.checked ? { at: Date.now() } : null); keep(drawShop, `[data-have="${d.have}"]`); }
  else if (d.xdone) { put('extra', d.xdone, { ...D.extra[d.xdone], done: e.target.checked }); drawShop(); }
  else if (d.day) { put('menu', d.day, { ...D.menu[d.day], d: +e.target.value }); keep(drawMenu, `[data-day="${d.day}"]`); }
  else if (e.target.id === 'sort') { F.sort = e.target.value; drawGrid(); }
});
$('q').addEventListener('input', e => { F.q = e.target.value; drawGrid(); });
$('iq').addEventListener('input', e => { F.iq = e.target.value; drawIng(); });
$('sform').addEventListener('submit', e => { e.preventDefault(); $('q').blur(); $('grid').scrollIntoView({ block: 'start' }); });
$('addform').addEventListener('submit', e => {
  e.preventDefault(); const n = $('extra').value.trim(); if (!n) return $('extra').focus();
  const g = Object.values(ING).find(x => x.zh === n || x.zh.split('（')[0] === n);
  if (g) { put('extra', 'ing-' + g.id, { ing: g.id, at: Date.now() }); if (D.have[g.id]) put('have', g.id, null); } else put('extra', 'x' + Date.now().toString(36), { name: n.slice(0, 60), at: Date.now() });
  $('extra').value = ''; drawShop();
});
addEventListener('hashchange', route);

/* ---------- 开头的番茄炒蛋锅 ---------- */
{
  const r = rngOf('tomato-egg-pan'), P = ringPts(46, 128, r, 14);
  const pick = k => k % 11 === 4 ? ['ring', '#4f9a3a', 1.5] : k % 5 === 1 || k % 5 === 3 ? ['wedge', '#e2351f', 2.7] : ['egg', '#ffc42e', 3];
  const it = P.map((p, k) => [p, pick(k)]).sort((a, b) => (a[1][0] === 'ring') - (b[1][0] === 'ring'));
  $('pan').innerHTML = `<g transform="translate(330 210)"><path d="M-132 92L-262 168" stroke="#160a11" stroke-width="40" stroke-linecap="round"/><path d="M-150 98L-254 159" stroke="#4a2a38" stroke-width="10" stroke-linecap="round"/><circle r="196" cy="10" fill="#a8210f"/><circle r="194" fill="#160a11"/><circle r="182" fill="#3b2130"/><circle r="166" fill="#23121b"/><path d="M-150 10C-160-90-60-160 30-148 120-140 160-60 148 20 140 110 60 156-20 148-100 146-146 90-150 10z" fill="#f0703a"/><path d="M-136 8C-144-80-56-144 28-134 108-126 146-54 134 18 126 98 54 142-18 134-90 132-132 80-136 8z" fill="#f58a45"/>${it.map(([[x, y], [s, c, z]]) => at(x, y, r() * 360, (z * (.85 + r() * .35)).toFixed(2), shape(s, c, r))).join('')}<path d="M-168-70A182 182 0 0 1-60-172" stroke="#7a5264" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
}

/* ---------- 启动 ---------- */
$('total').textContent = RECIPES.length;
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ F, timers, y: scrollY, extra: $('extra').value }));
const boot = d => {
  if (d?.F) Object.assign(F, d.F);
  $('q').value = F.q; $('iq').value = F.iq; $('sort').value = F.sort; if (d?.extra) $('extra').value = d.extra;
  route(); badges();
  if (d?.timers?.length) { timers = d.timers; drawTimers(); tick ??= setInterval(drawTimers, 500); }
  if (d?.y) scrollTo(0, d.y);
};
if (hot?.ready) hot.ready(boot); else boot(hot?.data ?? {});
connect();
}
