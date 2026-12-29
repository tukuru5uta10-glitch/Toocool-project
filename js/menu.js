/* 右上のメニュー（アプリの紹介 app.html）
   ・ページのどこにいても右上に出て、TOPと各アプリ、料金の所へ移れる
   ・押すと、線の絵だけが右に縦に並んで、上からゆっくり下りてくる。字と下地は付けない（2026-12-28 の決定）。
     「質問する」と同じ動き方で、もっとゆっくり（開く3.6秒、閉じる2.4秒）
   ・マウスは、合わせるだけで出て、離れると仕舞う。押すと出たままになる。スマホは、押して出す
   ・並びはページの「アプリ一覧」（.apps）から作るので、並べ替えても、ここは直さなくてよい。足したときは ICON に絵を足す
   ・いちばん下に、インスタとLINE（SNS）。ふだんは同じ線の絵で、触るとそれぞれの色に変わる（2026-12-29 の決定）
   ・字は見せないが、読み上げと、マウスをのせたときの名前には、一覧の文字（選んだ言葉）を使う */
(() => {
const apps = [...document.querySelectorAll('.apps a[href^="#"]')];
if (!apps.length) return;

const CSS = `
header{padding-right:calc(clamp(18px,4vw,48px) + 56px)}
.mn{position:fixed;z-index:49;top:0;right:calc(clamp(18px,4vw,48px) - 12px);width:44px;color:var(--oak)}
.mn button,.mn a{-webkit-tap-highlight-color:transparent}
.mn-b{display:block;position:relative;width:44px;height:44px;margin-top:16px;padding:0;border:0;background:none;color:var(--ink);cursor:pointer}
.mn-b i{position:absolute;left:12px;top:21px;width:20px;height:1.5px;background:currentColor;box-shadow:0 0 3px 1px rgba(245,242,236,.8);transition:transform 1.4s cubic-bezier(.4,.1,.15,1),opacity .9s ease}
.mn-b i:nth-child(1){transform:translateY(-6px)}
.mn-b i:nth-child(3){transform:translateY(6px)}
.op .mn-b i:nth-child(1){transform:rotate(45deg)}
.op .mn-b i:nth-child(2){opacity:0}
.op .mn-b i:nth-child(3){transform:rotate(-45deg)}
.mn :focus-visible{outline:1px solid var(--oak);outline-offset:-3px}
/* 絵はボタンの下から出てくる。それより上は切り取って見せない */
.mn-w{position:absolute;top:60px;left:0;right:0;overflow:hidden;pointer-events:none}
.mn-l{visibility:hidden;transform:translateY(-102%);transition:transform 2.4s cubic-bezier(.6,0,.6,.9),visibility 0s 2.4s}
.op .mn-w{pointer-events:auto}
.op .mn-l{visibility:visible;pointer-events:auto;transform:none;transition:transform 3.6s cubic-bezier(.4,.1,.2,1),visibility 0s}
.mn-l a{display:grid;place-items:center;height:clamp(28px,calc((100vh - 150px)/13.4),44px)}
.mn-l svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linejoin:round;stroke-linecap:round;transition:transform .35s cubic-bezier(.2,.7,.2,1);filter:drop-shadow(0 0 1.5px var(--wall)) drop-shadow(0 0 1.5px var(--wall))}
.mn-l [aria-current]{color:var(--ink)}
.mn-l [aria-current] svg{stroke-width:2.2}
/* インスタとLINE：線の絵の上に、色の付いた絵を重ねておいて、触ると入れ替わる */
.mn-l .sn{position:relative}
.mn-l .sn-1{margin-top:clamp(6px,1.6vh,14px)}
.mn-l .sn svg{grid-area:1/1;transition:transform .35s cubic-bezier(.2,.7,.2,1),opacity .45s ease}
.mn-l .sn .cl{opacity:0;stroke:#fff}
.mn-l .sn:focus-visible .cl,.mn-l .sn.hit .cl{opacity:1}
.mn-l .sn:focus-visible .ln,.mn-l .sn.hit .ln{opacity:0}
.mn-l .sn.hit svg{transform:scale(1.22)}
@media (hover:hover){.mn-l .sn:hover .cl{opacity:1}.mn-l .sn:hover .ln{opacity:0}}
@media (hover:hover){.mn-l a:hover svg{transform:scale(1.22)}}
.mn-to:focus{outline:none}
@media (max-width:560px){header{padding-right:clamp(18px,4vw,48px);row-gap:12px}.mn-b{margin-top:10px}.mn-w{top:54px}}
/* 絵が本文に重なる幅では、開いている間だけ本文をうすくする */
main,header nav{transition:opacity 2.4s ease}
@media (max-width:1199px){.mn-on main,.mn-on header nav{opacity:.3}}
@media (prefers-reduced-motion:reduce){.mn *,.mn .mn-l,main,header nav{transition:none!important}}

/* 用紙の画像は近づいてから読みこむ。先に場所を空けておかないと、移る途中でページがのびて、行き先がずれる */
.stage a{width:min(100%,calc(640px*var(--r)))}
.stage .pp{width:100%}
@media (max-width:820px){.stage a{width:min(100%,460px)}}
`;

// アプリの線の絵。アプリを足したら、ここにも足す（ない間は、丸だけが出る）
const ICON = {
  top:'<path d="M5 5h22M16 27V11M9.5 17.5 16 11l6.5 6.5"/>',
  shinki:'<circle cx="12" cy="9" r="4"/><path d="M4.5 25c0-5 3-8 7.5-8 2 0 3.7.6 5 1.7M22 14v10M17 19h10"/>',
  kyk:'<path d="M16 5 28 26H4z"/><path d="M16 13v6M16 22.3v.4"/>',
  nisshi:'<path d="M8 4h17v24H8zM8 10H5M8 16H5M8 22H5M13 11h8M13 16h8M13 21h5"/>',
  kintai:'<circle cx="16" cy="16" r="11.5"/><path d="M16 9v7l5 3"/>',
  shashin:'<path d="M4 10h6l2-3.5h8l2 3.5h6v15H4z"/><circle cx="16" cy="17" r="4.5"/>',
  teirei:'<path d="M4 6h17v12H11l-4 4v-4H4z"/><path d="M25 11h3v12h-3v4l-4-4h-6"/>',
  koutei:'<path d="M4 5v23h24M8 10h9M13 16h9M18 22h9"/>',
  ekoutei:'<path d="M3 20h12v5H3zM9 20v-6h5l1 6M10 14 24 4v9M21.5 13h5v4h-5z"/><circle cx="6" cy="27" r="1.5"/><circle cx="12" cy="27" r="1.5"/>',
  ar:'<path d="M4 9V4h5M23 4h5v5M28 23v5h-5M9 28H4v-5M16 9l6.5 3.5v7L16 23l-6.5-3.5v-7zM9.5 12.5 16 16l6.5-3.5M16 16v7"/>',
  ryokin:'<circle cx="16" cy="16" r="11.5"/><path d="m11.5 9.5 4.5 6 4.5-6M16 15.5v8M12 16.5h8M12 19.8h8"/>',
};

// インスタとLINE。ln＝ふだんの線の絵、cl＝触ったときの色の付いた絵
const CAM = '<circle cx="16" cy="16" r="5"/><path d="M22 10v.1"/>', FUKI = 'M16 5C9.4 5 4 9.3 4 14.7c0 4.8 4.3 8.8 10.1 9.6 1 .2 1 .7.8 1.9-.2 1.3-.1 1.8 1.2 1.2 1.4-.6 7-4.1 9.6-7.1 1.6-1.7 2.3-3.5 2.3-5.6C28 9.3 22.6 5 16 5z';
const MOJI = '<path d="M9.5 12v5h2.4M14 12v5M16.3 17v-5l3 5v-5M24 12h-2.4v5H24M21.6 14.5h2.1"/>';
const SNS = [
  { name: 'Instagram', url: 'https://www.instagram.com/296_design/', ln: `<rect x="5" y="5" width="22" height="22" rx="6.5"/>${CAM}`,
    cl: `<defs><radialGradient id="mn-ig" cx=".28" cy="1.05" r="1.15"><stop offset="0" stop-color="#ffd35c"/><stop offset=".28" stop-color="#f9793a"/><stop offset=".55" stop-color="#e1306c"/><stop offset=".8" stop-color="#a134b4"/><stop offset="1" stop-color="#5b51d8"/></radialGradient></defs><rect x="4.3" y="4.3" width="23.4" height="23.4" rx="7" fill="url(#mn-ig)" stroke="none"/>${CAM}` },
  { name: 'LINE', url: 'https://lin.ee/VunbqTcX', ln: `<path d="${FUKI}"/>${MOJI}`, cl: `<path d="${FUKI}" fill="#06C755" stroke="#06C755"/>${MOJI}` },
];

const el = (tag, cls) => Object.assign(document.createElement(tag), { className: cls });
const style = el('style', ''); style.textContent = CSS; document.head.append(style);

for (const img of document.querySelectorAll('.stage img')) img.parentNode.style.setProperty('--r', img.getAttribute('width') / img.getAttribute('height'));

const root = el('div', 'mn'), btn = el('button', 'mn-b'), wrap = el('div', 'mn-w'), list = el('div', 'mn-l');
root.setAttribute('role', 'navigation');
btn.type = 'button'; btn.innerHTML = '<i></i><i></i><i></i>';
btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', list.id = 'mn-l');
wrap.append(list);

// TOP、アプリ、料金の順。label は、ページの中の文字の場所
const price = document.getElementById('ryokin');
const items = [
  { id: 'top' },
  ...apps.map(app => ({ id: app.hash.slice(1), to: document.getElementById(app.hash.slice(1)), label: app.querySelector('b') })),
  ...(price ? [{ id: 'ryokin', to: price, label: price.querySelector('h2') }] : []),
].map(it => {
  const a = el('a', '');
  a.href = it.to ? '#' + it.id : '#';
  a.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${ICON[it.id] || '<circle cx="16" cy="16" r="9"/>'}</svg>`;
  list.append(a);
  return { ...it, a };
});

SNS.forEach(({ name, url, ln, cl }, i) => {
  const a = el('a', `sn sn-${i + 1}`), svg = (cls, d) => `<svg class="${cls}" viewBox="0 0 32 32" aria-hidden="true">${d}</svg>`;
  a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.title = name; a.setAttribute('aria-label', name);
  a.innerHTML = svg('ln', ln) + svg('cl', cl);
  // スマホは「合わせる」がないので、指がふれたら色を出し、少し残す
  let t; a.addEventListener('pointerdown', () => { clearTimeout(t); a.classList.add('hit'); t = setTimeout(() => a.classList.remove('hit'), 1500); });
  list.append(a);
});

// 名前は、開くたびに今の言葉でそろえる
function refresh() {
  for (const { a, label } of items) { a.title = label ? label.textContent : 'TOP'; a.setAttribute('aria-label', a.title); }
  const name = document.documentElement.lang === 'ja' ? 'ページの中を移動するメニュー' : 'Menu';
  btn.setAttribute('aria-label', name); root.setAttribute('aria-label', name);
}
// 今見ている所に印を付ける。どの所でもない（導入の流れなど）ときは、付けない
function mark() {
  const y = innerHeight * .4;
  let now = items.find(({ to }) => { if (!to) return false; const r = to.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  if (!now && items[1].to?.getBoundingClientRect().top > y) now = items[0];
  for (const it of items) if (it === now) it.a.setAttribute('aria-current', 'true'); else it.a.removeAttribute('aria-current');
}
let peek = false, timer = 0;   // peek＝マウスを合わせて出したところ（離れたら仕舞う）
function toggle(open, byHover = false) {
  clearTimeout(timer); peek = open && byHover;
  if (open) { refresh(); mark(); }
  root.classList.toggle('op', open);
  document.documentElement.classList.toggle('mn-on', open);
  btn.setAttribute('aria-expanded', String(open));
}
const isOpen = () => root.classList.contains('op');

// 合わせて出たところを押したら、閉じずに、出たままにする
btn.onclick = () => { if (peek) { clearTimeout(timer); peek = false; } else toggle(!isOpen()); };
// 通りすがりでは出ないように、少しとどまってから出す。離れても、すぐ戻れば仕舞わない
btn.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !isOpen()) { clearTimeout(timer); timer = setTimeout(toggle, 200, true, true); } });
root.addEventListener('pointerenter', () => { if (peek) clearTimeout(timer); });
root.addEventListener('pointerleave', () => { clearTimeout(timer); if (peek) timer = setTimeout(toggle, 700, false); });
list.onclick = e => {
  const it = items.find(({ a }) => a === e.target.closest('a'));
  if (!it || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  toggle(false);
  const behavior = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
  history.replaceState(null, '', location.pathname + location.search + (it.to ? '#' + it.to.id : ''));
  if (it.to) {
    it.to.tabIndex = -1; it.to.classList.add('mn-to'); it.to.focus({ preventScroll: true });
    it.to.scrollIntoView({ behavior });
  } else { btn.focus({ preventScroll: true }); scrollTo({ top: 0, behavior }); }
};
document.addEventListener('pointerup', e => { if (isOpen() && !root.contains(e.target)) toggle(false); });
addEventListener('scroll', () => { if (isOpen()) mark(); }, { passive: true });
root.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { toggle(false); btn.focus(); } });
root.addEventListener('focusout', e => { if (isOpen() && e.relatedTarget && !root.contains(e.relatedTarget)) toggle(false); });

refresh();
root.append(btn, wrap);
document.body.append(root);
new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
