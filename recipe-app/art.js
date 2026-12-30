// 按食材画一盘菜的俯视图。VIS: 食材 → [形状, 颜色, 权重]
const VIS = {};
for (const row of `
pork-belly cube #b4522f 3|pork-belly-slice slab #c46a45 3|pork-shred strip #cf9170 3|pork-mince crumb #9c5a3a 3|pork-loin slab #d08a45 3|pork-cutlet steak #d79a3c 3|pork-shoulder strip #a5512f 4|pork-neck slab #a8321f 3|ribs rib #9d3f22 3|ribs-stew rib #a9583a 3|pork-foot cube #a34a28 3
beef-brisket cube #7d3b24 3|beef-shank slab #84452e 3|beef-tendon cube #b07040 3|beef-cube cube #74351f 3|beef-slice slab #8a4a35 3|beef-fat slab #b9705c 3|beef-strip strip #7a3f2b 3|beef-mince crumb #6f3a22 3|steak steak #6b3220 3|oxtail round #7a3a22 3|lamb slab #84462f 3|lamb-stew cube #87482f 3|lamb-chop rib #7c3d26 3
chicken drum #cf8a3a 3|chicken-cut cube #c98744 3|chicken-thigh cube #c77f3b 3|chicken-leg drum #c98236 3|chicken-breast slab #e3b97c 3|chicken-wing drum #b9652a 3|chicken-feet drum #a8582c 3|duck cube #8d4526 3|bacon strip #b7473a 1|lap-cheong round #a02a22 2|sausage round #b8543a 2|chorizo round #b5301d 2|ham slab #e79a92 1|prosciutto slab #d9736a 2
shrimp shrimp #f08a5d 3|prawn shrimp #ec6a3d 3|clam shell #d8c3a0 3|mussel mussel #2c3040 3|scallop shell #f3dfc0 3|squid ring #f2e4e0 3|bass fish #9fb0b8 5|cod slab #f4ead6 3|fish-slice slab #f4ead6 3|hairtail slab #c9ced2 3|salmon steak #f2855a 3|crab crab #d9502c 2|seafood-mix shrimp #ee8258 3|tuna crumb #d9a88a 2
scallion ring #5d9a3c 1|chive ring #4c8f36 1|onion strip #ead9e6 1|potato round #e9c766 2|sweet-potato cube #dc7a2c 2|carrot round #ee7a2a 1|radish round #f3f1ea 2|napa leaf #cfdc8a 2|cabbage leaf #bcd58c 2|bokchoy leaf #4f9a48 2|spinach leaf #2f7a3a 1|romaine leaf #74b04a 2|morning-glory leaf #3c8a3c 3|bean-sprout strip #f4efd8 1|soy-sprout strip #efdf9c 1|leek-chive strip #2f8038 3|garlic-scape strip #6aa640 3
eggplant wedge #5b2a5e 3|cucumber round #9ccb6e 2|zucchini round #a9cc6a 2|tomato wedge #d9331f 2|cherry-tomato round #df3a24 2|bell-pepper strip #3f9440 2|paprika strip #e8a11f 1|chili-hot ring #3b8a34 1|chili-mild chili #4b9a3c 2|shishito chili #4d963a 4|chili-red ring #d32a1c 1|cilantro leaf #4e9a3e 1|celery strip #a8cf7a 1|crown-daisy leaf #3f8a3a 1|lotus lotus #f0e2c4 2|corn round #f6c838 2
shiitake round #7a4a2c 2|dried-shiitake round #5e3722 2|enoki strip #f6eeda 2|king-oyster slab #ecdcbc 1|oyster-mushroom slab #d9b98a 3|button-mushroom wedge #dcc09a 2|broccoli floret #3b8a3e 2|cauliflower floret #f2e8c8 3|green-bean strip #3e8b3a 4|asparagus strip #5a9a3f 1|pumpkin cube #ef9a22 2|mixed-veg crumb #5aa03c 1|salad-leaf leaf #6fb14b 1|rocket leaf #3f8a3a 3|basil leaf #2f8a3c 1|parsley leaf #3f9340 1
lemon round #f8dc3c 1|avocado wedge #a9c85a 2|apple cube #e9c57a 3|banana round #f4dd8a 2|pear wedge #eee3b4 1|seaweed leaf #22382c 1|kelp slab #2d4a2c 2|egg egg #f7b91e 2|tofu cube #f6ead0 3|tofu-soft cube #fbf3e0 3|silken slab #fdf8ec 4|dried-tofu slab #ead6a4 2|yuba strip #e2c47c 1|century-egg wedge #2e3a36 2
fresh-mozz round #fdfaf2 2|mozzarella blob #fbeec2 1|cheddar blob #f4a72a 1|feta cube #fbfaf4 1|ricotta blob #fdfaf2 1|wood-ear blob #33241f 1|white-fungus blob #f8efd6 3|jujube bean #8e1f1a 1|goji bean #e0391f 1|peanut bean #dba765 1|cashew bean #ecd2a0 2|walnut blob #a87442 1|lotus-seed bean #f5ead0 1|kidney-bean bean #7c1f22 2|lentil bean #8a6a34 4|chickpea bean #e6bf77 4|soybean bean #e8c97e 2|mung bean #6f8f3a 5|red-bean bean #7a1f1f 2|black-rice crumb #33202c 1
dried-chili chili #a81a12 1|olive ring #2a2430 1|bread cube #e2a955 1|pickle ring #7d9a3a 1|corn-can crumb #f7cd3f 1|suancai leaf #a8a13c 2|zhacai strip #b7a23c 1|glass-noodle noodle #f1ecdf 0|sweet-noodle noodle #c9b8a2 0|wide-noodle noodle #ddd0bd 0|noodle noodle #f3dda0 0|noodle-fresh noodle #f3d27c 0|rice-noodle noodle #f8f3e6 0|spaghetti noodle #f3d680 0|fettuccine noodle #f4dc92 0|penne tube #f2d27a 3|macaroni tube #f4d684 3|rice rice #fbf7ec 0|risotto-rice rice #f8e9bf 0|glutinous-rice rice #f7ecd8 0`.trim().split(/[|\n]/)) {
  const [id, s, c, w] = row.trim().split(' '); VIS[id] = [s, c, +w];
}
const SPECIAL = { pizza: 'pizza', burger: 'burger', 'pc-pulled-pork': 'burger', jiaozi: 'dumpling', 'hongyou-wonton': 'dumpling', 'scallion-pancake': 'flat', 'youtiao-jidan': 'flat', quesadilla: 'flat', 'chicken-taco': 'flat', 'tortilla-espanola': 'flat', pancakes: 'stack', 'french-toast': 'toast', 'avocado-toast': 'toast', 'tuna-sandwich': 'toast', basque: 'cake', brownie: 'brownie', tiramisu: 'brownie', 'banana-bread': 'toast', quiche: 'pizza', 'panna-cotta': 'cup', 'choc-mousse': 'cup', 'steamed-egg': 'custard' };
const GROUND = { 猪肉: '#f3a08a', 牛羊肉: '#8c2f23', 鸡鸭: '#ffc42e', 海鲜: '#1d6f8a', 豆腐蛋: '#e8432c', 蔬菜: '#2f7d46', 汤羹: '#f07f2d', 面饭: '#4a2350', 小吃早餐: '#ffd766', 甜点: '#f4b7c4' };

const shade = (hex, k) => { // k<0 变深, k>0 变亮
  const n = parseInt(hex.slice(1), 16);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k).toString(16).padStart(2, '0')).join('');
};
const rngOf = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ h >>> 15, 2246822507) ^ Math.imul(h ^ h >>> 13, 3266489909)) >>> 0) / 4294967296; };

function shape(s, c, r) {
  const d = shade(c, -.28), l = shade(c, .32);
  switch (s) {
    case 'cube': return `<path d="M-6-5h12v11h-12z" fill="${d}"/><path d="M-6-6h12v9h-12z" fill="${c}"/><path d="M-4.500-4.500h6" stroke="${l}" stroke-width="1.300" stroke-linecap="round"/>`;
    case 'slab': return `<path d="M-9-2C-8-7 5-8 9-3 11 2 5 7-2 6-8 6-10 2-9-2z" fill="${d}"/><path d="M-9-3C-8-8 5-9 9-4 10 0 5 4.500-2 4-8 4-10 1-9-3z" fill="${c}"/><path d="M-5-3C-1-5 3-5 6-3" fill="none" stroke="${l}" stroke-width="1.200" stroke-linecap="round"/>`;
    case 'strip': return `<path d="M-8 1Q0-3 8 1" fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round"/><path d="M-8 0Q0-4 8 0" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    case 'ring': return `<circle r="2.800" fill="none" stroke="${d}" stroke-width="2.200" cy=".5"/><circle r="2.800" fill="none" stroke="${c}" stroke-width="1.700"/>`;
    case 'round': return `<circle r="5.600" cy="1" fill="${d}"/><circle r="5.600" fill="${c}"/><circle r="3.200" fill="${l}" opacity=".55"/>`;
    case 'wedge': return `<path d="M-8-1C-6 7 6 7 8-1z" fill="${d}"/><path d="M-8-2C-5 4 5 4 8-2 4-5-4-5-8-2z" fill="${c}"/><path d="M-4-2Q0-3.500 4-2" fill="none" stroke="${l}" stroke-width="1.200"/>`;
    case 'leaf': return `<path d="M-8 0C-5-6 4-6 9 0 4 6-5 6-8 0z" fill="${c}"/><path d="M-9 0H6M-3 0l3-3M-1 0l3 3" stroke="${l}" stroke-width=".9" fill="none"/>`;
    case 'blob': return `<path d="M-7 1C-8-4-3-7 1-5 6-7 9-2 7 2 8 6 2 7-1 5-5 7-8 5-7 1z" fill="${d}"/><path d="M-7 0C-8-5-3-8 1-6 6-8 8-3 6.500 1 7 4 2 5-1 3.500-5 5-7.500 3.500-7 0z" fill="${c}"/>`;
    case 'egg': return `<path d="M-8 1C-9-5-3-8 1-6 7-8 10-2 8 3 8 7 2 8-1 6-6 8-9 5-8 1z" fill="#e79a10"/><path d="M-8 0C-9-6-3-9 1-7 7-9 9-3 7.500 1 8 5 2 6-1 4.500-6 6-8.500 4-8 0z" fill="${c}"/><path d="M-4-3Q0-5 3-3" stroke="#ffe58a" stroke-width="1.600" fill="none" stroke-linecap="round"/>`;
    case 'shrimp': return `<path d="M5-5C-2-9-8-2-5 4-3 7 1 7 3 5" fill="none" stroke="${d}" stroke-width="5.500" stroke-linecap="round"/><path d="M5-6C-2-10-8-3-5 3-3 6 1 6 3 4" fill="none" stroke="${c}" stroke-width="4.500" stroke-linecap="round"/><path d="M0-9L1-5M-6-4l4 1M-5 3l3-2" stroke="${l}" stroke-width="1"/><path d="M3 4l5-2-1 5z" fill="${d}"/>`;
    case 'shell': return `<path d="M0 6C-9 5-10-5 0-7 10-5 9 5 0 6z" fill="${c}" stroke="${d}" stroke-width="1"/><path d="M0 5L-5-4M0 5V-6M0 5L5-4" stroke="${d}" stroke-width=".8"/>`;
    case 'mussel': return `<path d="M-9 1C-6-6 5-7 9-1 6 6-5 7-9 1z" fill="${c}"/><path d="M-6 1C-4-3 4-4 6-1 4 3-3 4-6 1z" fill="#f08a3c"/>`;
    case 'drum': return `<path d="M4-1L11-4" stroke="#f7ecd6" stroke-width="3" stroke-linecap="round"/><path d="M-9 1C-9-6 0-8 6-3 5 4-1 8-6 6-8 5-9 3-9 1z" fill="${d}"/><path d="M-9 0C-9-7 0-9 6-4 4 2-1 5.500-6 4.500-8 4-9 2-9 0z" fill="${c}"/><path d="M-5-2Q-2-5 1-4" stroke="${l}" stroke-width="1.300" fill="none" stroke-linecap="round"/>`;
    case 'rib': return `<rect x="-10" y="-2" width="20" height="4" rx="2" fill="#f5ead2"/><path d="M-7-4C-3-6 4-6 7-4V4C3 6-4 6-7 4z" fill="${d}"/><path d="M-7-5C-3-7 4-7 7-5V2C3 4-4 4-7 2z" fill="${c}"/>`;
    case 'chili': return `<path d="M-8 2C-4-4 3-4 8-1 3 0-2 2-6 5z" fill="${c}"/><path d="M-8 2l-2 2" stroke="#4c8f36" stroke-width="1.600" stroke-linecap="round"/>`;
    case 'bean': return `<ellipse rx="4" ry="2.900" cy=".7" fill="${d}"/><ellipse rx="4" ry="2.800" fill="${c}"/>`;
    case 'crumb': return [0, 1, 2, 3, 4].map(() => `<circle cx="${(r() * 14 - 7).toFixed(1)}" cy="${(r() * 11 - 5.5).toFixed(1)}" r="${(1.4 + r() * 1.1).toFixed(1)}" fill="${r() > .5 ? c : d}"/>`).join('');
    case 'floret': return `<path d="M-1 2h3v6h-3z" fill="${l}"/><circle cx="-4" r="4.200" fill="${d}"/><circle cx="4" r="4.200" fill="${d}"/><circle cy="-3" r="4.800" fill="${c}"/><circle cx="-3" cy="-1" r="2.500" fill="${c}"/>`;
    case 'lotus': return `<circle r="7" cy="1" fill="${d}"/><circle r="7" fill="${c}"/>${[0, 1, 2, 3, 4, 5].map(k => `<circle cx="${(3.9 * Math.cos(k * 1.047)).toFixed(1)}" cy="${(3.9 * Math.sin(k * 1.047)).toFixed(1)}" r="1.300" fill="${d}"/>`).join('')}`;
    case 'tube': return `<path d="M-7 2L6-4" stroke="${d}" stroke-width="6" stroke-linecap="butt"/><path d="M-7 1L6-5" stroke="${c}" stroke-width="5"/>`;
    case 'crab': return `<path d="M-11-6q4 0 5 5M11-6q-4 0-5 5M-10 5l4-3M10 5L6 2" stroke="${d}" stroke-width="2.600" fill="none" stroke-linecap="round"/><ellipse rx="8" ry="6" fill="${c}"/><path d="M-4-2Q0-4 4-2" stroke="${l}" stroke-width="1.300" fill="none"/>`;
    default: return '';
  }
}

const ringPts = (n, R, r, jit = 2) => Array.from({ length: n }, (_, k) => { const a = k * 2.39996 + r() * .3, q = R * Math.sqrt((k + .5) / n); return [q * Math.cos(a) + (r() - .5) * jit, q * Math.sin(a) + (r() - .5) * jit]; });
const at = (x, y, rot, s, body) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot | 0}) scale(${s})">${body}</g>`;

function sauceOf(ids) {
  const h = (...a) => a.some(x => ids.includes(x));
  if (h('hotpot-base', 'doubanjiang', 'chili-oil')) return '#a92b17';
  if (h('cream') && h('tomato-sauce', 'tomato-can')) return '#ec8a62';
  if (h('cream', 'cheddar', 'mascarpone', 'gruyere')) return '#f6e6bf';
  if (h('tomato', 'tomato-can', 'tomato-sauce', 'ketchup')) return '#d8482a';
  if (h('dark-soy', 'sweet-bean', 'red-wine', 'cola', 'charsiu')) return '#6d2d15';
  if (h('milk')) return '#f7ebcf';
  if (h('oyster', 'soy')) return '#b4703a';
  return '#ecd9a4';
}

function special(k, c) {
  if (k === 'pizza') return `<circle r="37" fill="#d9953f"/><circle r="32" fill="#d5402a"/>${[[-14, -10], [12, -14], [16, 10], [-8, 15], [0, -1]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.500" fill="#fbf4e2"/>`).join('')}${[[-3, -18, 30], [18, -2, 100], [-20, 5, -20], [4, 14, 60]].map(([x, y, r]) => at(x, y, r, .9, shape('leaf', '#2f8a3c'))).join('')}<path d="M0 0V-37M0 0L32 18M0 0L-32 18" stroke="#a8301c" stroke-width="1"/>`;
  if (k === 'burger') return `<path d="M-32 14h64v6c0 8-6 11-13 11h-38c-7 0-13-3-13-11z" fill="#d88f3a"/><path d="M-36 8h72v8h-72z" fill="#6a321d"/><path d="M-37 6h74l-9 8-10-6-10 6-10-6-12 6z" fill="#f7b52a"/><path d="M-38-1q6 8 13 2 6 7 12 1 7 6 13 0 7 6 13-1 8 5 13-3v6h-64z" fill="#5fa845"/><path d="M-34-4C-34-26-18-34 0-34S34-26 34-4z" fill="#e6a448"/><path d="M-22-18C-17-26-8-28 0-28" stroke="#f7cf87" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#fff3d6"><ellipse cx="6" cy="-24" rx="2" ry="1.300"/><ellipse cx="16" cy="-17" rx="2" ry="1.300"/><ellipse cx="-4" cy="-16" rx="2" ry="1.300"/></g>`;
  if (k === 'dumpling') return `<circle r="40" fill="#fff"/><circle r="33" fill="#f3ece0"/>${[[-14, -13, -20], [13, -14, 25], [-17, 9, 10], [3, 2, -35], [18, 12, 60], [-1, 21, 5]].map(([x, y, r]) => at(x, y, r, 1.05, '<path d="M-13 3C-11-9 11-9 13 3 7 9-7 9-13 3z" fill="#d9c49a"/><path d="M-13 2C-11-10 11-10 13 2 7 6-7 6-13 2z" fill="#fbf1d8"/><path d="M-8-3l2 4M-3-6v5M3-6v5M8-3L6 1" stroke="#d9c49a" stroke-width="1.300" stroke-linecap="round"/>')).join('')}`;
  if (k === 'flat') return `<circle r="40" fill="#fff"/><circle r="33" fill="#c9812f"/><circle r="32" cy="-1.500" fill="#eab45a"/>${ringPts(16, 27, rngOf('flat'), 5).map(([x, y], i) => i % 3 ? `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4" ry="2.600" fill="#c97e2c" opacity=".75"/>` : at(x, y, 0, .9, shape('ring', '#4c8f36'))).join('')}<path d="M0-1.500L23-24M0-1.500L-32-4M0-1.500L10 30" stroke="#fff" stroke-width="2"/>`;
  if (k === 'stack') return `<ellipse rx="42" ry="14" cy="24" fill="#fff"/>${[18, 9, 0, -9].map(y => `<path d="M-30 ${y}c0 9 60 9 60 0v-5h-60z" fill="#c47a2c"/><ellipse cy="${y - 5}" rx="30" ry="8" fill="#edb860"/>`).join('')}<path d="M-14-16c8-4 22-4 28 1 3 8-1 22-3 24s-4-6-6-12c-3 6-4 14-7 14s-2-10-4-14c-4-2-10-8-8-13z" fill="#a54a12" opacity=".85"/><path d="M-6-22h12v6h-12z" fill="#ffe68a"/>`;
  if (k === 'toast') return `<circle r="41" fill="#fff"/>${at(-3, 2, -8, 1, '<path d="M-26-14c-6-12 8-16 14-14h26c8-2 18 4 12 14v32c0 4-3 6-6 6h-40c-4 0-6-2-6-6z" fill="#b3692a"/><path d="M-22-13c-4-8 6-11 11-10h24c6-1 13 3 9 10v29c0 2-1 4-4 4h-36c-3 0-4-2-4-4z" fill="#f2cc85"/>')}${c}`;
  if (k === 'cake') return `<circle r="41" fill="#fff"/><circle r="32" cy="2" fill="#d9a441"/><circle r="32" fill="#5b2a14"/><circle r="26" fill="#7a3a1a"/><path d="M0 0L30-14A33 33 0 0 1 32 10z" fill="#fff"/><path d="M0 0L30-14 32-6 2 6z" fill="#fbe8b0"/>`;
  if (k === 'brownie') return `<circle r="41" fill="#fff"/>${[[-15, -14, -6], [14, -12, 8], [0, 14, 3]].map(([x, y, r]) => at(x, y, r, 1.35, '<path d="M-10-9h20v18h-20z" fill="#2f1510"/><path d="M-10-10h20v14h-20z" fill="#5e2f1e"/><path d="M-7-7l5 2 4-3 5 4M-6 0l6-2 6 2" stroke="#8a5236" stroke-width="1.200" fill="none"/>')).join('')}`;
  if (k === 'cup') return `<path d="M-24-22h48l-7 50c-1 5-33 5-34 0z" fill="#fff"/><path d="M-22-12h44l-5 38c-1 3-33 3-34 0z" fill="${c}"/><ellipse cy="-22" rx="24" ry="6" fill="#f4eee2"/><ellipse cy="-20" rx="21" ry="4.500" fill="${shade(c, .2)}"/><circle cy="-23" r="5" fill="#d92f25"/><path d="M0-27q3-5 8-5" stroke="#3f8a3a" stroke-width="2" fill="none"/>`;
  return `<circle r="40" fill="#fff"/><circle r="32" fill="#f7cf4e"/><path d="M-20-12Q0-24 18-14" stroke="#ffe99a" stroke-width="4" fill="none" stroke-linecap="round"/>${[[-6, 4], [9, -2], [3, 12], [-14, -3], [14, 10]].map(([x, y]) => at(x, y, 0, 1, shape('ring', '#4c8f36'))).join('')}`;
}

const artCache = {};
function dishArt(rec) {
  if (artCache[rec.id]) return artCache[rec.id];
  const ids = rec.ing.map(x => x.id), r = rngOf(rec.id), sp = SPECIAL[rec.id];
  let body = '';
  if (sp) {
    const top = { 'avocado-toast': '<path d="M-20-6C-10-16 14-14 17-2 16 10-12 14-20 6z" fill="#9fc552"/><circle cx="-3" cy="0" r="9" fill="#fff"/><circle cx="-3" cy="0" r="4.800" fill="#ffb81f"/>', 'french-toast': '<path d="M-14-10c10-6 24-2 24 6s-4 18-7 15-1-9-6-9-5 12-9 10-8-16-2-22z" fill="#a54a12" opacity=".8"/>', 'tuna-sandwich': '<path d="M-24 6L20-20" stroke="#fff" stroke-width="3"/><path d="M-24 10q8 6 14-2 8 2 12-6 8 0 12-8" stroke="#5fa845" stroke-width="4" fill="none"/>', 'banana-bread': `${at(-8, -4, 0, 1, shape('round', '#f4dd8a'))}${at(8, 0, 0, 1, shape('round', '#f4dd8a'))}` }[rec.id];
    body = special(sp, sp === 'cup' ? (rec.id === 'choc-mousse' ? '#4a2216' : '#fbf1dc') : top || '');
  } else {
    const e = rec.e, bowl = /汤锅|免开火/.test(e) || rec.t === '汤羹', pot = e.startsWith('高压锅'), pan = /平底锅/.test(e), sauce = sauceOf(ids);
    if (pot) body += `<path d="M-49-6h12v12h-12zM37-6h12v12H37z" fill="#23262b"/><circle r="42" fill="#8f979e"/><circle r="42" cy="-1.500" fill="#d5dadd"/><circle r="36" fill="#6b7278"/><circle r="35" cy="1" fill="${sauce}"/>`;
    else if (pan) body += `<path d="M26 26L48 48" stroke="#1b1416" stroke-width="9" stroke-linecap="round"/><circle r="41" fill="#1b1416"/><circle r="37" fill="#3a2e30"/><circle r="33" cy="1" fill="${sauce}" opacity=".9"/>`;
    else body += `<ellipse rx="42" ry="42" cy="2.500" fill="#000" opacity=".14"/><circle r="42" fill="#fff"/><circle r="${bowl ? 37 : 34}" fill="${bowl ? '#dcd6cc' : '#eee8de'}"/><circle r="${bowl ? 35 : 30}" cy="1" fill="${sauce}" ${bowl ? '' : 'opacity=".8"'}/>`;
    const vis = ids.map(i => VIS[i]).filter(Boolean), R = pot || bowl ? 27 : 24;
    for (const [s, c] of vis) {
      if (s === 'noodle') { const d = shade(c, -.16); for (let k = 0; k < 9; k++) { const a = r() * 6.3, q = 6 + r() * 18; body += `<path d="M${(Math.cos(a) * 26).toFixed(0)} ${(Math.sin(a) * 26).toFixed(0)}C${(Math.cos(a + 1) * q).toFixed(0)} ${(Math.sin(a + 1) * q).toFixed(0)} ${(Math.cos(a + 3) * q).toFixed(0)} ${(Math.sin(a + 3) * q).toFixed(0)} ${(Math.cos(a + 4) * 25).toFixed(0)} ${(Math.sin(a + 4) * 25).toFixed(0)}" fill="none" stroke="${k % 2 ? c : d}" stroke-width="4" stroke-linecap="round"/>`; } }
      if (s === 'rice') { body += `<circle r="28" fill="${c}"/>` + ringPts(20, 26, r, 5).map(([x, y]) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.600" ry="1.300" fill="${shade(c, -.13)}" transform="rotate(${r() * 180 | 0} ${x.toFixed(1)} ${y.toFixed(1)})"/>`).join(''); }
    }
    const pool = [], solo = [];
    for (const v of vis) { if (v[0] === 'fish') solo.push(v); else if (v[0] === 'steak') solo.push(v); else for (let k = 0; k < v[2]; k++) pool.push(v); }
    for (const [s, c] of solo) {
      const d = shade(c, -.28), l = shade(c, .3);
      body += s === 'fish' ? `<g transform="rotate(-24)"><path d="M22 0l13-9-3 9 3 9z" fill="${d}"/><path d="M-31 1C-22-13 8-14 24 0 8 14-22 14-31 1z" fill="${d}"/><path d="M-31 0C-22-14 8-14 24-1 8 10-22 11-31 0z" fill="${c}"/><path d="M-6-7l6 6M3-7l6 6" stroke="${l}" stroke-width="2"/><circle cx="-22" cy="-2" r="2" fill="#1b1416"/></g>` : `<path d="M-24 2C-26-14-4-22 12-17 26-12 26 6 14 14 0 22-22 18-24 2z" fill="${d}"/><path d="M-24-1C-26-17-4-24 12-19 25-14 25 2 13 10 0 17-22 14-24-1z" fill="${c}"/><path d="M-14-10L4-16M-15 0L14-10M-8 7L17-2" stroke="${d}" stroke-width="2.600" stroke-linecap="round"/>`;
    }
    for (let k = pool.length - 1; k > 0; k--) { const j = r() * (k + 1) | 0; [pool[k], pool[j]] = [pool[j], pool[k]]; }
    const n = solo.length ? 9 : Math.max(13, Math.min(19, pool.length * 2)), pts = ringPts(n, R, r, 3);
    if (pool.length) pts.map((p, k) => [p, pool[k % pool.length]])
      .filter(([[x, y]]) => !solo.length || Math.hypot(x, y) > 17)
      .sort((a, b) => /ring|crumb|chili|bean|leaf/.test(a[1][0]) - /ring|crumb|chili|bean|leaf/.test(b[1][0]))
      .forEach(([[x, y], [s, c]]) => { body += at(x, y, r() * 360, (.92 + r() * .25).toFixed(2), shape(s, c, r)); });
  }
  return artCache[rec.id] = `<svg viewBox="-52 -50 104 100" aria-hidden="true">${body}</svg>`;
}
