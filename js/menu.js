/* 右上のメニュー（アプリの紹介 app.html）
   ・ページのどこにいても右上に出て、TOPと各アプリ、料金の所へ移れる
   ・田の字のマス。スマホは上から下りる白い板、パソコンは写真を敷いた全画面
   ・中身はページの「アプリ一覧」（.apps）から作るので、アプリを並べ替えても、ここは直さなくてよい。足したときは ICON に絵を足す
   ・言葉も一覧の文字をそのまま使うので、選んだ言葉（js/app-lang.js）に合う */
(() => {
const apps = [...document.querySelectorAll('.apps a[href^="#"]')];
if (!apps.length) return;

const CSS = `
header{padding-right:calc(clamp(18px,4vw,48px) + 64px)}
.mn{position:fixed;inset:0;z-index:49;pointer-events:none;color:var(--ink);--e:cubic-bezier(.3,.1,.15,1)}
.mn.op{z-index:60}
.mn-b{position:absolute;z-index:2;top:14px;right:calc(clamp(18px,4vw,48px) - 12px);width:48px;height:48px;padding:0;border:0;background:none;color:inherit;pointer-events:auto;cursor:pointer;transition:background .4s ease,color .4s ease;-webkit-tap-highlight-color:transparent}
.mn.sc:not(.op) .mn-b{background:rgba(245,242,236,.92)}
.mn.op .mn-b{color:#f7f6f2}
.mn-b:focus-visible{outline:2px solid var(--oak);outline-offset:0}
.mn-b i{position:absolute;left:12px;top:22.5px;width:24px;height:3px;background:currentColor;transition:transform .5s var(--e),opacity .3s ease}
.mn-b i:nth-child(1){transform:translateY(-8px)}
.mn-b i:nth-child(3){transform:translateY(8px)}
.op .mn-b i:nth-child(1){transform:rotate(45deg)}
.op .mn-b i:nth-child(2){opacity:0}
.op .mn-b i:nth-child(3){transform:rotate(-45deg)}
.mn-s{position:absolute;inset:0;background:rgba(0,0,0,.84);opacity:0;visibility:hidden;transition:opacity .6s ease,visibility 0s .6s}
.op .mn-s{pointer-events:auto;opacity:1;visibility:visible;transition:opacity .6s ease,visibility 0s}
.mn-p{position:absolute;z-index:1;top:0;bottom:0;pointer-events:auto;overflow-y:auto;overscroll-behavior:contain;visibility:hidden;font-family:'Jost',var(--jp);font-weight:700}
.op .mn-p{visibility:visible}
.mn-h{font-weight:500;font-size:17px;letter-spacing:.22em}
.mn-p a{display:block;position:relative}
.mn-p a:focus-visible{outline:2px solid var(--oak);outline-offset:-2px}
.mn-p b{font-weight:700}
.mn-to:focus{outline:none}

/* 田の字：TOP、3×3のアプリ、料金 */
.mn-l{display:grid;grid-template-columns:repeat(3,1fr)}
.mn-p a{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.35;letter-spacing:.05em}
.mn-p a.w{grid-column:1/-1}
.mn-p svg{display:block;fill:none;stroke:currentColor;stroke-linejoin:round;stroke-linecap:round}
.mn-p em{display:none}

/* スマホ：上から下りる白い板 */
@media (max-width:899px){
.mn-p{left:0;right:0;bottom:auto;max-height:100%;background:#fff;transform:translateY(-101%);transition:transform .8s var(--e),visibility 0s .8s}
.op .mn-p{transform:none;transition:transform 1s var(--e),visibility 0s}
.mn.op .mn-b{color:var(--ink)}
.mn-h{padding:0 clamp(18px,4vw,48px);line-height:68px}
.mn-l{gap:1px;padding:1px 0 0;background:#dcdcdc}
.mn-p a{min-height:clamp(84px,14.5vh,118px);padding:10px 6px;background:#fff;font-size:14.5px}
.mn-p a.w{min-height:56px}
.mn-p svg{width:34px;height:34px;margin-bottom:9px;stroke-width:1.7}
.mn-p [aria-current]{background:var(--ink);color:#fff}
}
@media (max-width:899px) and (max-height:600px){.mn-h{line-height:60px}.mn-p a.w{min-height:46px}.mn-p svg{width:28px;height:28px;margin-bottom:6px}}

/* パソコン：窓の写真を暗く敷いて、まん中に大きな田の字 */
@media (min-width:900px){
.mn.im .mn-s{background:#1c1814 url(${new URL('../img/hero.jpg', document.currentScript.src).href}) 50% 55%/cover;filter:grayscale(.55) brightness(.42)}
.mn-p{left:0;right:0;padding:26px clamp(18px,4vw,48px);display:flex;flex-direction:column;color:#f7f6f2;opacity:0;transition:opacity .6s ease,visibility 0s .6s}
.op .mn-p{opacity:1;transition:opacity .6s ease .15s,visibility 0s}
.mn-h{line-height:24px}
.mn-l{width:min(780px,100%);margin:auto;border:2px solid #f7f6f2}
.mn-p a{min-height:clamp(104px,18vh,164px);padding:10px;font-size:19px;border:solid #f7f6f2;border-width:0 2px 2px 0;transition:background .4s ease,color .4s ease}
.mn-p a.w{min-height:clamp(48px,7.5vh,66px)}
.mn-p a.w,.mn-p a:nth-child(3n+1){border-right:0}
.mn-p a:last-child{border-bottom:0}
.mn-p svg{width:clamp(34px,5.6vh,46px);height:clamp(34px,5.6vh,46px);margin-bottom:clamp(8px,1.5vh,14px);stroke-width:1.5}
.mn-p em{display:block;margin-top:5px;font-style:normal;font-family:var(--jp);font-weight:500;font-size:12px;letter-spacing:.04em;opacity:.8}
.mn-p em:empty{display:none}
.mn-p a:hover{background:rgba(247,246,242,.16)}
.mn-p [aria-current],.mn-p [aria-current]:hover{background:#f7f6f2;color:var(--ink)}
}
/* 上の段に、ボタンの場所を空ける */
@media (max-width:560px){header{padding-right:clamp(18px,4vw,48px);row-gap:14px}.mn-b{top:10px}}
@media (prefers-reduced-motion:reduce){.mn *,.op .mn-p{transition:none!important}}

/* 用紙の画像は近づいてから読みこむ。先に場所を空けておかないと、移る途中でページがのびて、行き先がずれる */
.stage a{width:min(100%,calc(640px*var(--r)))}
.stage .pp{width:100%}
@media (max-width:820px){.stage a{width:min(100%,460px)}}
`;

// アプリの線の絵。ここにないアプリは、字だけのマスになる
const ICON = {
  shinki:'<circle cx="12" cy="9" r="4"/><path d="M4.5 25c0-5 3-8 7.5-8 2 0 3.7.6 5 1.7M22 14v10M17 19h10"/>',
  kyk:'<path d="M16 5 28 26H4z"/><path d="M16 13v6M16 22.3v.4"/>',
  nisshi:'<path d="M8 4h17v24H8zM8 10H5M8 16H5M8 22H5M13 11h8M13 16h8M13 21h5"/>',
  kintai:'<circle cx="16" cy="16" r="11.5"/><path d="M16 9v7l5 3"/>',
  shashin:'<path d="M4 10h6l2-3.5h8l2 3.5h6v15H4z"/><circle cx="16" cy="17" r="4.5"/>',
  teirei:'<path d="M4 6h17v12H11l-4 4v-4H4z"/><path d="M25 11h3v12h-3v4l-4-4h-6"/>',
  koutei:'<path d="M4 5v23h24M8 10h9M13 16h9M18 22h9"/>',
  ekoutei:'<path d="M3 20h12v5H3zM9 20v-6h5l1 6M10 14 24 4v9M21.5 13h5v4h-5z"/><circle cx="6" cy="27" r="1.5"/><circle cx="12" cy="27" r="1.5"/>',
  ar:'<path d="M4 9V4h5M23 4h5v5M28 23v5h-5M9 28H4v-5M16 9l6.5 3.5v7L16 23l-6.5-3.5v-7zM9.5 12.5 16 16l6.5-3.5M16 16v7"/>',
};

const el = (tag, cls) => Object.assign(document.createElement(tag), { className: cls });
const style = el('style', ''); style.textContent = CSS;
const font = el('link', ''); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Jost:wght@500;700&family=Noto+Sans+JP:wght@700&display=swap';
document.head.append(font, style);

for (const img of document.querySelectorAll('.stage img')) img.parentNode.style.setProperty('--r', img.getAttribute('width') / img.getAttribute('height'));

const root = el('div', 'mn'), btn = el('button', 'mn-b'), shade = el('div', 'mn-s'), list = el('div', 'mn-p'), head = el('div', 'mn-h'), rows = el('div', 'mn-l');
root.setAttribute('role', 'navigation');
btn.type = 'button'; btn.innerHTML = '<i></i><i></i><i></i>';
btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', list.id = 'mn-p');
head.textContent = '29/6_DESIGN';
list.append(head, rows);

// TOP、アプリ、料金の順。label と sub は、ページの中の文字の場所
const price = document.getElementById('ryokin');
const items = [
  { href: '#' },
  ...apps.map(app => ({ href: app.hash, to: document.getElementById(app.hash.slice(1)), label: app.querySelector('b'), sub: app.querySelector('em') })),
  ...(price ? [{ href: '#ryokin', to: price, label: price.querySelector('h2') }] : []),
].map(it => {
  const a = el('a', ''), b = el('b', ''), em = el('em', '');
  const icon = ICON[it.href.slice(1)];
  a.href = it.href; if (!it.sub) a.className = 'w';
  if (icon) a.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${icon}</svg>`;
  a.append(b, em); rows.append(a);
  return { ...it, a, b, em };
});

// 文字は、開くたびに今の言葉でそろえる
function refresh() {
  const ja = document.documentElement.lang === 'ja';
  for (const { to, label, sub, b, em } of items) {
    b.textContent = !label ? 'TOP' : ja && to === price ? '料金' : label.textContent;
    em.textContent = sub ? sub.textContent : '';
  }
  const name = ja ? 'ページの中を移動するメニュー' : 'Menu';
  btn.setAttribute('aria-label', name); root.setAttribute('aria-label', name);
}
// 今見ている所に印を付ける。どの所でもない（導入の流れなど）ときは、付けない
function mark() {
  const y = innerHeight * .4;
  let now = items.find(({ to }) => { if (!to) return false; const r = to.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  if (!now && items[1].to?.getBoundingClientRect().top > y) now = items[0];
  for (const it of items) if (it === now) it.a.setAttribute('aria-current', 'true'); else it.a.removeAttribute('aria-current');
}
function toggle(open) {
  if (open) { photo(); refresh(); mark(); }
  root.classList.toggle('op', open);
  document.documentElement.style.overflow = open ? 'hidden' : '';
  document.documentElement.style.scrollbarGutter = open && innerWidth > document.body.clientWidth ? 'stable' : '';
  btn.setAttribute('aria-expanded', String(open));
}
function photo() { root.classList.add('im'); }   // 写真は、開きそうになってから読みこむ
const isOpen = () => root.classList.contains('op');

btn.onclick = () => toggle(!isOpen());
btn.onpointerenter = btn.onfocus = photo;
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
shade.onclick = () => toggle(false);
const onScroll = () => root.classList.toggle('sc', scrollY > 20);
addEventListener('scroll', onScroll, { passive: true });
root.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { toggle(false); btn.focus(); } });
root.addEventListener('focusout', e => { if (isOpen() && e.relatedTarget && !root.contains(e.relatedTarget)) toggle(false); });

refresh(); onScroll();
root.append(btn, shade, list);
document.body.append(root);
new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
