/* 右上のメニュー（アプリの紹介 app.html）
   ・ページのどこにいても右上に出て、TOPと各アプリの所へ移れる
   ・中身はページの「アプリ一覧」（.apps）から作るので、アプリを足したり並べ替えたりしても、ここは直さなくてよい
   ・言葉も一覧の文字をそのまま使うので、選んだ言葉（js/app-lang.js）に合う */
(() => {
const apps = [...document.querySelectorAll('.apps a[href^="#"]')];
if (!apps.length) return;

const CSS = `
header{padding-right:calc(clamp(18px,4vw,48px) + 64px)}
.mn{position:fixed;z-index:49;top:max(14px,env(safe-area-inset-top));right:max(clamp(14px,3vw,36px),env(safe-area-inset-right));font-family:var(--jp);font-weight:400}
.mn.op{z-index:52}
.mn-b{display:block;position:relative;width:48px;height:48px;margin:0 0 0 auto;padding:0;border:1px solid rgba(255,255,255,.28);border-radius:50%;background:#2b2a28;cursor:pointer;box-shadow:0 10px 22px -10px rgba(0,0,0,.5);-webkit-tap-highlight-color:transparent}
.mn-b:focus-visible{outline:2px solid var(--oak);outline-offset:3px}
.mn-b i{position:absolute;left:14px;top:22px;width:18px;height:1.5px;background:#fff;transition:transform .6s cubic-bezier(.4,.1,.15,1),opacity .4s ease}
.mn-b i:nth-child(1){transform:translateY(-6px)}
.mn-b i:nth-child(3){transform:translateY(6px)}
.op .mn-b i:nth-child(1){transform:rotate(45deg)}
.op .mn-b i:nth-child(2){opacity:0}
.op .mn-b i:nth-child(3){transform:rotate(-45deg)}
.mn-l{position:absolute;right:0;top:58px;width:max-content;min-width:184px;max-width:min(300px,calc(100vw - 28px));max-height:calc(100vh - 86px);max-height:calc(100dvh - 86px);overflow-y:auto;overscroll-behavior:contain;padding:6px 0;background:var(--paper);border:1px solid var(--line);border-radius:12px;box-shadow:0 24px 50px -18px rgba(36,32,27,.45);visibility:hidden;clip-path:inset(0 -60px 100% -60px);transition:clip-path .7s cubic-bezier(.65,0,.7,.8),visibility 0s .7s}
.op .mn-l{visibility:visible;clip-path:inset(0 -60px -80px -60px);transition:clip-path 1.1s cubic-bezier(.4,.1,.15,1),visibility 0s}
.mn-l a{display:block;padding:11px 22px;font-size:15px;line-height:1.5;letter-spacing:.06em}
.mn-l a+a{border-top:1px solid var(--line)}
.mn-l a[aria-current]{color:var(--oak);font-weight:500;box-shadow:inset 3px 0 0 var(--oak)}
.mn-l a:focus-visible{outline-offset:-3px}
@media (hover:hover){.mn-l a:hover{background:var(--wall)}}
@media (max-width:560px){header{padding-right:clamp(18px,4vw,48px);row-gap:12px}.mn{top:max(10px,env(safe-area-inset-top))}.mn-b{width:44px;height:44px}.mn-b i{left:12px;top:20px}.mn-l{top:54px}}
@media (max-height:600px){.mn-l a{padding-block:7px;font-size:14px}}
@media (prefers-reduced-motion:reduce){.mn-l,.op .mn-l,.mn-b i{transition:none}}
.mn-to:focus{outline:none}
/* 用紙の画像は近づいてから読みこむ。先に場所を空けておかないと、移る途中でページがのびて、行き先がずれる */
.stage a{width:min(100%,calc(640px*var(--r)))}
.stage .pp{width:100%}
@media (max-width:820px){.stage a{width:min(100%,460px)}}
`;

const el = (tag, cls) => Object.assign(document.createElement(tag), { className: cls });
const style = el('style', ''); style.textContent = CSS; document.head.append(style);

for (const img of document.querySelectorAll('.stage img')) img.parentNode.style.setProperty('--r', img.getAttribute('width') / img.getAttribute('height'));

const root = el('div', 'mn'), btn = el('button', 'mn-b'), list = el('div', 'mn-l');
root.setAttribute('role', 'navigation');
btn.type = 'button'; btn.innerHTML = '<i></i><i></i><i></i>';
btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', list.id = 'mn-l');

const items = [null, ...apps].map(app => {
  const a = el('a', '');
  a.href = app ? app.getAttribute('href') : '#';
  list.append(a);
  return { a, label: app?.querySelector('b'), to: app && document.getElementById(app.hash.slice(1)) };
});

// 文字は、開くたびに今の言葉でそろえる
function refresh() {
  for (const { a, label } of items) a.textContent = label ? label.textContent : 'TOP';
  const name = document.documentElement.lang === 'ja' ? 'ページの中を移動するメニュー' : 'Menu';
  btn.setAttribute('aria-label', name); root.setAttribute('aria-label', name);
}
// 今見ている所に印を付ける。アプリの紹介より下（料金など）では、どれにも付けない
function mark() {
  const y = innerHeight * .4;
  let now = items.find(({ to }) => { if (!to) return false; const r = to.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  if (!now && items[1].to?.getBoundingClientRect().top > y) now = items[0];
  for (const it of items) if (it === now) it.a.setAttribute('aria-current', 'true'); else it.a.removeAttribute('aria-current');
}
function toggle(open) {
  if (open) { refresh(); mark(); }
  root.classList.toggle('op', open);
  btn.setAttribute('aria-expanded', String(open));
}
const isOpen = () => root.classList.contains('op');

btn.onclick = () => toggle(!isOpen());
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
document.addEventListener('pointerdown', e => { if (isOpen() && !root.contains(e.target)) toggle(false); });
root.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { toggle(false); btn.focus(); } });
root.addEventListener('focusout', e => { if (isOpen() && e.relatedTarget && !root.contains(e.relatedTarget)) toggle(false); });

refresh();
root.append(btn, list);
document.body.append(root);
new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
