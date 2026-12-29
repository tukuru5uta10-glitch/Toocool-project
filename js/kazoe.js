/* 反応を数える（Googleアナリティクス）。gtag を読みこむ全ページの、gtag より上に置く
   ・自分の分は数えない：jibun.html を開いた端末（ブラウザ）は、何も送らない。戻すのも jibun.html
   ・押した数：「試用する」「お試し版を開く」は、行き先のアドレスでアプリを見分けて、「試用する_KYK」のような名前で送る
     「質問する」は madoguchi.js が kazoe('質問する') を呼ぶ。押した回数だけで、書いた内容は送らない
   ・インスタとLINEへのリンクは、「インスタ」「LINE」という名前で送る
   ・名前に使えるのは、文字・数字・_ だけ（空白や・は不可）。アプリを足したら、下の表に1行足す */
(() => {
'use strict';
let off = false;
try { off = localStorage.getItem('kazoenai') === '1'; } catch { }
if (off) window['ga-disable-G-5V5TP67MFL'] = true;

const SHIYOU = { chosahyo: '新規', kyk: 'KYK', nisshi: '日誌', kintai: '出退勤', shashin: '写真台帳', teirei: '会議資料' };   // otameshi.html?p=…
const OTAMESHI = { 'chosahyo.html': '新規', 'kyk.html': 'KYK', 'kyk.html#kyk': 'KYK', 'kyk.html#diary': '日誌', 'kyk.html#nisshi': '日誌', 'kyk.html#all': 'つないだ形', 'kintai.html': '出退勤', 'kintai-honsha-mihon.html': '出退勤の本社', 'shashin.html': '写真台帳', 'teirei.html': '会議資料', 'koutei.html': '全体工程', 'ekoutei.html': '絵工程', 'ar/': '図面AR', 'yoshiki.html': '会社ごとの様式' };

window.kazoe = name => { try { if (!off) window.gtag?.('event', name); } catch { } };

function name(a) {
  const u = new URL(a.href, location.href); if (u.hostname === 'www.instagram.com') return 'インスタ'; if (u.hostname === 'lin.ee') return 'LINE';
  if (u.origin !== location.origin) return '';
  const page = u.pathname.replace(/index\.html$/, '').replace(/^\//, '');
  if (page === 'otameshi.html') return '試用する_' + (SHIYOU[u.searchParams.get('p')] || 'そのほか');
  const app = OTAMESHI[page + u.hash] || OTAMESHI[page]; return app ? 'お試し版_' + app : '';
}
const push = e => {
  if (e.type === 'auxclick' && e.button !== 1) return;   // 右クリックは数えない。まん中のボタン（新しいタブで開く）は数える
  const a = e.target.closest?.('a[href]'), n = a && name(a); if (n) kazoe(n);
};
addEventListener('click', push, true); addEventListener('auxclick', push, true);
})();
