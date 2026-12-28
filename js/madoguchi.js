/* 右下の「質問する」窓口。用意した答えの中から、押すか書くかで探す。書いた文字はどこにも送らない（「人に聞く」で送信を押したときだけ送る） */
(() => {
'use strict';

/* ========== 設定（答えを直す所は、ここだけ） ========== */
const SEND_URL = '';   // 「人に聞く」を受け取るスクリプトのアドレス（https://script.google.com/macros/s/…/exec）。空の間は、電話・メール・LINEだけを出す
const TEL = '090-5643-9120', MAIL = 'too96.design@gmail.com', LINE = 'https://lin.ee/VunbqTcX';

const TOPICS = [['use', 'アプリの使い方'], ['set', '設定のしかた'], ['fee', '料金'], ['trouble', '困ったとき'], ['work', 'リフォーム'], ['web', 'ホームページ制作']];

// t＝分類 q＝質問 k＝書いた文字と合わせる言葉（空白で区切る） a＝答え（\n で改行） l＝[文字, 行き先]
const FAQ = [
  { t: 'use', q: 'どんなアプリがありますか？', k: 'アプリ 種類 一覧 何ができる どんな なに できること', a: '建設現場の書類をスマホで作るアプリが6つあります。\n新規入場者調査票、KYK、安全日誌、絵工程、出退勤、写真台帳です。1つだけでも、つないでも使えます。', l: [['アプリの紹介を見る', 'app.html']] },
  { t: 'use', q: '登録やインストールは必要ですか？', k: '登録 ログイン インストール ダウンロード アカウント 会員 お試し 試し 体験 試す', a: 'お試し版は、登録もログインもインストールもいりません。ページを開けば、そのまま使えます。\n架空の現場の見本があるので、何も用意しなくても試せます。', l: [['お試し版を選ぶ', 'app.html']] },
  { t: 'use', q: '新規入場者調査票の使い方は？', k: '新規 入場 調査票 入場者 外国 外国人 英語 ベトナム 言語 健康', a: '1. 言葉を選ぶ（日本語、英語、ベトナム語、インドネシア語、中国語）\n2. 質問に、ボタンやカレンダーで答える\n3. 「調査票を作る」を押して、PDFで保存するか印刷する\n4. 紙に自分の名前を手書きする\nできあがる紙は日本語です。', l: [['調査票を開く', 'chosahyo.html'], ['紹介を見る', 'app.html#shinki']] },
  { t: 'use', q: 'KYKの使い方は？', k: 'kyk ky kyシート 危険予知 危険 安全ミーティング 職長 リスク', a: '1. 今日の作業を書く（スマホのマイクで話して入れても大丈夫です）\n2. 危険と対策が自動で並ぶので、読み合わせて直す\n3. A4で印刷して、全員がサインする\n「見本を入れてみる」を押すと、書かずに試せます。並んだ危険は目安なので、必ず現場で確かめてください。', l: [['KYKを開く', 'kyk.html#kyk'], ['紹介を見る', 'app.html#kyk']] },
  { t: 'use', q: 'AIの危険予知とは何ですか？', k: 'ai gemini 人工知能 エーアイ 自動', a: 'KYKと日誌で「AIで危険予知をする」を押すと、作業の内容から、起こりそうな危険と対策をAIが考えます。\n押したときだけ、作業の内容をGoogleのAI（Gemini）に送ります。会社名と職長の名前の欄は送りません。作業の内容には、人の名前、会社名、現場名、住所を書かないでください。', l: [['KYKを開く', 'kyk.html#kyk']] },
  { t: 'use', q: '安全日誌の使い方は？', k: '日誌 安全日誌 巡視 朝礼 元請 搬入', a: '元請の担当者さん1人で使えます。作業、人数、搬入出、巡視を入れると、A4横の1枚にまとまります。まだ入れていない所や、時間の重なりを知らせます。\n「見本を入れてみる」を押すと、すぐに試せます。', l: [['日誌を開く', 'kyk.html#nisshi'], ['紹介を見る', 'app.html#nisshi']] },
  { t: 'use', q: '絵工程の使い方は？', k: '絵工程 工程 配置図 クレーン 重機 搬出入 車 トラック 図面 昼礼 旋回', a: '開くと、架空の現場の見本が出ます。絵の中の車や重機は、指やマウスで動かせます。押すと、向きや時間を変えられます。\n「動かす」を押すと、朝から夕方までの動きが流れます。パソコンやタブレットの大きい画面がおすすめです。', l: [['絵工程を開く', 'ekoutei.html'], ['紹介を見る', 'app.html#ekoutei']] },
  { t: 'use', q: '出退勤の使い方は？', k: '出退勤 出勤 退勤 打刻 勤怠 タイムカード 直行 直帰 勤務', a: '現場に貼ったQRをスマホのカメラで読むと、その時の時刻と場所が残ります。\nお試し版は、QRがなくても「出勤用QRを読んだことにする」を押して試せます。月の記録は「CSVで書き出し」で、エクセルで開けます。', l: [['出退勤を開く', 'kintai.html'], ['紹介を見る', 'app.html#kintai']] },
  { t: 'use', q: '写真台帳の使い方は？', k: '写真 台帳 工事写真 黒板 小黒板 エクセル', a: '「自分の写真で始める」を押して始めます。\nAndroidは、写真のフォルダを1度決めると、押すたびに新しい写真だけを見に行きます。iPhoneは「写真を選ぶ」で1日分をまとめて渡します。\n黒板のある写真だけが台帳に並び、PDFとエクセルで出せます。最初の1回だけ約36MBを受け取るので、Wi-Fiで開いてください。', l: [['写真台帳を開く', 'shashin.html'], ['紹介を見る', 'app.html#shashin']] },
  { t: 'use', q: '入力した内容は、どこかに送られますか？', k: '個人情報 情報 送信 送られ 漏れ 安全性 セキュリティ サーバー プライバシー 外部', a: 'お試し版に入れた内容は、使っているスマホやパソコンの中だけに残ります。\n例外は、KYKと日誌の「AIで危険予知をする」を押したときだけです。作業の内容をGoogleのAI（Gemini）に送ります。\nこの窓口に書いた質問も、送信を押さない限り、どこにも送りません。' },
  { t: 'use', q: 'パソコンやタブレットでも使えますか？', k: 'パソコン pc タブレット ipad iphone アンドロイド android スマホ 機種 対応機種 windows mac', a: '使えます。スマホはiPhoneならSafari、AndroidならChromeで開いてください。\n絵工程は、パソコンやタブレットの大きい画面がおすすめです。写真台帳でフォルダから自動で取りこめるのは、Androidだけです。', l: [['アプリの紹介を見る', 'app.html']] },
  { t: 'use', q: '電波のない所でも使えますか？', k: '電波 オフライン 圏外 地下 通信 wifi ネット', a: 'ページを開くときは、電波が要ります。KYKと日誌のAIを使うときも要ります。\n電波のない現場では、先に開いて入力し、PDFにしておくのが確かです。' },
  { t: 'use', q: 'アプリどうしをつないで使えますか？', k: 'つなぐ つなげ 連携 連動 共有 複数 何台 まとめて', a: 'つなげます。職長さんが入れた予定を、KYK用紙、朝礼メモ、日誌に入れられます。搬出入の車は、絵工程にも読みこめます。\nお試し版は、1台の中で試せます。何台ものスマホをつなぐ仕組みは、会社の環境に合わせて作るので、ご相談ください。', l: [['つなぎ方を見る', 'app.html#rendou']] },

  { t: 'set', q: '自分の会社の様式に合わせられますか？', k: '様式 書式 カスタマイズ 自社 会社の 用紙 フォーマット オリジナル 変更 ロゴ', a: '調査票、KYK、日誌は、並び順や項目、確認欄を御社の用紙に合わせられます。オプションなので、今の用紙を見せていただいてから、別途お見積りします。', l: [['カスタマイズの例を試す', 'yoshiki.html']] },
  { t: 'set', q: '絵工程に、自分の現場の図面を入れるには？', k: '図面 縮尺 自分の図面 画像 現場の図面 絵工程', a: '1. 「自分の現場の図面で始める」を押す（見本は消えます）\n2. 図面の写真か画像を選ぶ\n3. 「図面の縮尺を合わせる」を押して、長さの分かる2か所を押し、何mかを入れる\n図面は端末の中だけに残り、どこにも送りません。', l: [['絵工程を開く', 'ekoutei.html']] },
  { t: 'set', q: '現場に貼るQRを作るには？', k: 'qr qrコード キューアール 貼る 作成 出退勤', a: '1. 出退勤で「現場のQRを作る」を押す\n2. 現場名を入れて「作成」を押す\n3. 「印刷する」で、出勤用と退勤用がA4の1枚に並んで出る\n詰所などに貼って使います。', l: [['出退勤を開く', 'kintai.html']] },
  { t: 'set', q: '位置情報を許可するには？', k: '位置 位置情報 gps 場所 許可 地図', a: 'iPhone：「設定」→「プライバシーとセキュリティ」→「位置情報サービス」をオンにします。同じ画面の「Safariのサイト」を「このアプリの使用中」にします。\nAndroid：Chromeの「設定」→「サイトの設定」→「位置情報」で許可します。', l: [['出退勤を開く', 'kintai.html']] },
  { t: 'set', q: '出退勤を本社で見るには？', k: '本社 リアルタイム スプレッドシート 締め日 残業 時間外 集計 休日', a: '打刻が会社のGoogleスプレッドシートに届く形を、オプションで用意しています。締め日、始業と終業、休日は会社に合わせられます。つなぐ設定が必要なので、別途お見積りします。', l: [['本社の画面の見本', 'kintai-honsha-mihon.html'], ['紹介を見る', 'app.html#kintai']] },
  { t: 'set', q: '写真台帳の枚数や形を変えるには？', k: '枚数 台帳の形 a3 a4 レイアウト 6枚 写真台帳', a: '「台帳を出す」の画面で選べます。A4縦の2・3・4・6・8・12枚と、A3横の見開き6枚の7種類です。あとから変えても、写真と文字はそのままです。', l: [['写真台帳を開く', 'shashin.html']] },

  { t: 'fee', q: 'お試し版は無料ですか？', k: '無料 タダ ただ お金 お試し 費用 料金 請求', a: '無料です。登録がないので、あとから請求が来ることもありません。通信料だけは、お使いの方の負担です。', l: [['お試し版を選ぶ', 'app.html']] },
  { t: 'fee', q: '会社で使うときの料金は？', k: '料金 値段 価格 いくら 費用 月額 金額 見積 見積り 契約 プラン 支払', a: '決まった料金表は、まだ出していません。使うアプリと、つなぐかどうかで変わるので、内容をお聞きしてからお見積りします。\n使いたいアプリ、現場の数、だいたいの人数が分かると、話が早く進みます。', h: 1 },
  { t: 'fee', q: '別料金になるものは？', k: '別料金 オプション 追加 別途 追加料金', a: '次の2つはオプションで、別途お見積りです。\n・調査票、KYK、日誌を、御社独自の様式に合わせる\n・出退勤を、本社のGoogleスプレッドシートで見る', h: 1 },
  { t: 'fee', q: 'リフォームの料金は？', k: 'リフォーム リフォームの値段 リフォーム代 リフォームの費用 工事 工事費 工事代 いくら 値段 料金 費用 見積 見積り', a: '工事の内容と、今の状態で変わるので、現地を見てからご提案します。写真を送っていただくと、目安をお伝えしやすくなります。', h: 1 },
  { t: 'fee', q: 'ホームページ制作の料金は？', k: 'ホームページ hp サイト web 制作 いくら 値段 料金 費用 見積', a: 'ページの数と内容で変わるので、作りたいものをお聞きしてからお見積りします。', h: 1 },
  { t: 'fee', q: '導入するには、どう進めますか？', k: '導入 流れ 始める 申込 申し込み 契約 手順 進め方 導入したい', a: '1. 今お使いの書類と、困っていることをお聞きします\n2. 使う書類を決めて、御社の決まりに合わせます\n3. 1現場で試して、気になる所を直します\n4. QRを現場に貼って、使ってもらいます', h: 1 },

  { t: 'trouble', q: 'PDFの保存や印刷ができません', k: 'pdf 印刷 保存 プリント 出ない できない ダウンロード 印刷できない 保存できない', a: 'LINEなどのアプリの中で開いていると、保存や印刷ができないことがあります。右上や右下のメニューから、SafariかChromeで開き直してください。\n保存したPDFは、スマホの「ファイル」や「ダウンロード」に入ります。', h: 1 },
  { t: 'trouble', q: '入力した内容が消えました', k: '消えた 消える なくなった 無くなった 残らない 途中保存 データ 復元 戻す', a: '次のときは消えます。申し訳ありませんが、消えた内容は、こちらからは戻せません。\n・調査票：48時間を過ぎたとき\n・KYKと日誌：7日を過ぎたとき\n・ブラウザの履歴やデータを消したとき\n・プライベートブラウズ（シークレット）で開いて、タブを閉じたとき\n・別のスマホや、別のブラウザで開いたとき\n写真台帳は、「台帳を出す」のZIPで控えを取っておくと、続きから開けます。', h: 1 },
  { t: 'trouble', q: '入力した内容を消したい', k: '消したい 削除 消去 消し方 消す', a: '調査票は「入力内容を消す」、KYKと日誌は「このスマホの内容を消す」、出退勤は「この月を全削除」で消せます。\n保存したPDFや画像は消えないので、渡したあとに自分で消してください。' },
  { t: 'trouble', q: 'AIの答えが出ません', k: 'ai 遅い 答えが出ない 混み合 エラー 待つ 止まる 危険予知', a: '混み合っていると、1分以上かかることや、出ないことがあります。少し待って、もう一度押してください。1日に使える回数にも限りがあります。\nAIを使わなくても、アプリが並べた危険のままで用紙は出せます。', h: 1 },
  { t: 'trouble', q: '黒板の字が正しく読めていません', k: '黒板 読めない 読み間違い 読みまちがい 文字 字 認識 誤字 手書き', a: 'その写真を押すと大きく開くので、黒板を見ながら直せます。読みに自信のない写真は、番号で知らせます。\n手書きの黒板は、字によって読みまちがえることがあります。', h: 1 },
  { t: 'trouble', q: '写真が見つからない、入りません', k: '写真 入らない 見つからない heic フォルダ 取りこめない 読みこめない 開けない', a: 'Android：保存先のフォルダが違うことがあります。「フォルダを足す」から、写真の入っているフォルダを選んでください。\niPhoneの写真をパソコンで開くとき：HEICという形式は開けないことがあります。JPEGに変えて入れてください。\n黒板のない写真は、台帳には入りません。', h: 1 },
  { t: 'trouble', q: '出勤や退勤が記録されません', k: '打刻できない 記録されない 記録 打刻忘れ 忘れ 忘れた 打刻を忘れ 出勤 退勤 位置情報が出ない', a: 'プライベートブラウズ（シークレット）で開いていると、記録が残りません。ふつうのタブで、もう一度QRを読んでください。\n続けて2回読んだときは、二重の打刻になるので記録しません。\n打刻を忘れた日には、記録に印が付きます。', h: 1 },
  { t: 'trouble', q: '画面が開かない、動きが変です', k: '開かない 動かない 真っ白 表示されない 変 おかしい 不具合 バグ 固まる 重い 開けない', a: '1. ページを読みこみ直す\n2. SafariかChromeで開く\n3. ブラウザを新しくする\nそれでも直らないときは、スマホの機種と、どのアプリのどの画面かを教えてください。', h: 1 },

  { t: 'work', q: 'どんな工事を頼めますか？', k: 'リフォーム 工事 内容 キッチン 風呂 浴室 トイレ 洗面 クロス 壁紙 床 外壁 外構 塀 漆喰 間取り 収納 修理 修繕 水まわり', a: '水まわり、内装、間取りの変更、外装と外構、店舗や医院の改修を承っています。小さな修繕から、ご相談いただけます。', l: [['工事の内容を見る', 'reform.html']], h: 1 },
  { t: 'work', q: '対応している地域は？', k: '地域 エリア 場所 どこ 対応 堺 大阪 和泉 高石 松原 市', a: '堺市の全区、和泉市、高石市、大阪狭山市、河内長野市、松原市、羽曳野市、富田林市のほか、大阪全域です。' },
  { t: 'work', q: '店を開けたまま工事できますか？', k: '店舗 医院 営業 営業しながら 診療 クリニック 店 休まず', a: '営業や診療を続けながらの工事も、工程を組んでご相談に応じます。', l: [['工事の内容を見る', 'reform.html']], h: 1 },

  { t: 'web', q: 'どんなホームページを作れますか？', k: 'ホームページ hp サイト web 制作 作って 職人 実績 作れる', a: '職人さんのためのホームページを作っています。設計、文章、デザイン、公開まで行います。左官工事の中元工房さんのサイトが、作ったものの例です。', l: [['作ったサイトを見る', 'web.html']], h: 1 },

  { t: '', q: '電話番号やメールは？', k: '電話 番号 メール 連絡 連絡先 問い合わせ 問合せ 住所 担当 人 話したい 相談 line らいんで', a: '下のどれでも大丈夫です。LINEの友だち追加は、しなくてもかまいません。', h: 1 }
];
/* ========== 設定はここまで ========== */

const CSS = `
.md,.md *{box-sizing:border-box}
.md{--paper:#fbfaf6;--ink:#24201b;--mute:#6f665b;--line:#ddd6ca;--oak:#8a5c30;--dark:#2b2a28;font-family:'Noto Sans JP','Hiragino Sans',sans-serif;font-weight:400;color:var(--ink);letter-spacing:.02em}
.md button,.md input,.md textarea{font:inherit;color:inherit;letter-spacing:inherit}
.md button{cursor:pointer}
.md :focus-visible{outline:2px solid var(--oak);outline-offset:2px}
.md [hidden]{display:none!important}
.md-fab{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:20px;z-index:50;display:flex;align-items:center;gap:9px;border:1px solid rgba(255,255,255,.28);border-radius:999px;background:var(--dark);padding:13px 20px 13px 17px;font-size:14px;box-shadow:0 10px 26px -10px rgba(0,0,0,.6)}
.md .md-fab{color:#fff}
.md-fab:hover{background:#111}
.md-p{position:fixed;right:20px;bottom:20px;z-index:51;width:384px;height:min(620px,calc(100dvh - 40px));display:flex;flex-direction:column;background:var(--paper);border:1px solid var(--line);border-radius:14px;overflow:hidden;box-shadow:0 24px 60px -18px rgba(0,0,0,.5)}
.md-h{display:flex;align-items:center;justify-content:space-between;background:var(--dark);color:#fff;padding:12px 8px 12px 18px}
.md-h b{display:block;font-weight:500;font-size:15px}
.md-h small{display:block;font-size:12px;color:#cfc8bc;margin-top:2px}
.md .md-x{flex:none;width:44px;height:44px;border:0;background:none;color:#fff;font-size:24px;line-height:1}
.md-l{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:18px 16px;display:flex;flex-direction:column;gap:12px}
.md-l>*{flex:none}
.md-m{align-self:flex-start;max-width:94%;background:#fff;border:1px solid var(--line);border-radius:4px 12px 12px 12px;padding:12px 14px;font-size:14px;line-height:1.8;overflow-wrap:anywhere}
.md-m p{margin:0;white-space:pre-line}
.md-m b{font-weight:500}
.md-me{align-self:flex-end;max-width:86%;background:#ece4d6;border-radius:12px 4px 12px 12px;padding:9px 14px;font-size:14px;line-height:1.7;overflow-wrap:anywhere}
.md-c{display:flex;flex-wrap:wrap;gap:8px}
.md-c button{min-height:44px;border:1px solid #bda98f;border-radius:999px;background:#fff;padding:8px 16px;font-size:14px;line-height:1.5;text-align:left}
.md-c.col{flex-direction:column;align-items:stretch}
.md-c.col button{border-radius:10px}
.md-c button:hover{background:#f3ecdf}
.md-c .sub{border-color:transparent;background:none;color:var(--oak);text-decoration:underline;text-underline-offset:3px;padding:8px 10px}
.md-k{display:flex;flex-direction:column;margin-top:8px}
.md-k a{display:flex;align-items:center;min-height:44px;border-top:1px solid var(--line);color:var(--oak);font-weight:500}
.md-k a:hover{text-decoration:underline}
.md-f{display:flex;gap:8px;border-top:1px solid var(--line);background:#fff;padding:10px 12px calc(10px + env(safe-area-inset-bottom))}
.md-f input{flex:1;min-width:0;height:44px;border:1px solid #bda98f;border-radius:10px;background:#fff;padding:0 12px;font-size:16px}
.md .md-go{flex:none;min-height:44px;border:0;border-radius:10px;background:var(--dark);color:#fff;padding:0 18px;font-size:14px}
.md .md-go:disabled{opacity:.5}
.md-w{display:grid;gap:12px;align-self:stretch;max-width:none}
.md-w label{display:grid;gap:4px;font-size:13px}
.md-w input,.md-w textarea{width:100%;border:1px solid #bda98f;border-radius:8px;background:#fff;padding:10px 12px;font-size:16px;line-height:1.6}
.md-w .hp{position:absolute;left:-9999px}
.md-w small{font-size:12px;line-height:1.7;color:var(--mute)}
.md-w .er{color:#a3271b;font-size:13px}
@media (max-width:560px){.md-p{left:0;right:0;bottom:0;width:auto;height:min(88dvh,680px);border-radius:16px 16px 0 0;border-width:1px 0 0}.md-fab{font-size:13px;padding:11px 16px 11px 14px}}
@media print{.md{display:none}}`;

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const btn = (text, fn, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };

/* ---------- 書いた文字から、近い質問をさがす ---------- */
const norm = s => s.normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/[\s、。，．・！？!?「」『』（）()〜~]/g, '');
const IDX = FAQ.map(f => ({ f, q: norm(f.q), k: [...new Set(f.k.split(' ').map(norm))] }));
const uses = {}; for (const x of IDX) for (const w of x.k) uses[w] = (uses[w] || 0) + 1;
function find(text) {
  const s = norm(text); if (!s) return [];
  return IDX.map(x => {
    let p = x.q === s ? 99 : s.length > 5 && x.q.includes(s) ? 20 : 0;
    // 長い言葉と、ほかの質問に出てこない言葉ほど重く見る。長い言葉に含まれる短い言葉は数えない
    const hit = x.k.filter(w => /^[a-z0-9]+$/.test(w) ? new RegExp('(^|[^a-z0-9])' + w + '([^a-z0-9]|$)').test(s) : s.includes(w));
    for (const w of hit) if (!hit.some(v => v !== w && v.includes(w))) p += Math.min(w.length, 5) / Math.sqrt(uses[w]) + 1;
    return { f: x.f, p };
  }).filter(x => x.p >= 2).sort((a, b) => b.p - a.p);
}

/* ---------- 画面 ---------- */
let root, fab, panel, log, input, began = false;
const reduce = matchMedia('(prefers-reduced-motion:reduce)');
function put(node, head) {
  log.append(node);
  const t = head || node; log.scrollTo({ top: t.offsetTop - log.offsetTop - 12, behavior: reduce.matches ? 'auto' : 'smooth' });
  return node;
}
const me = text => put(el('div', 'md-me', text));
const say = (text, head) => { const m = el('div', 'md-m'); m.append(el('p', '', text)); return put(m, head); };
const chips = (list, head, col) => { const c = el('div', 'md-c' + (col ? ' col' : '')); c.append(...list); return put(c, head); };
const links = list => {
  const k = el('div', 'md-k');
  for (const [text, href] of list) { const a = el('a', '', text); a.href = href; if (/^https/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } k.append(a); }
  return k;
};
const topicBtns = () => TOPICS.map(([t, name]) => btn(name, () => topic(t, name)));
const back = () => btn('ほかの質問', () => { const h = me('ほかの質問'); say('どのことですか？', h); chips(topicBtns(), h); }, 'sub');
const human = () => btn('人に聞く', () => person(me('人に聞く')), 'sub');

function topic(t, name) {
  const h = me(name); say('知りたいことを押してください。', h);
  chips([...FAQ.filter(f => f.t === t).map(f => btn(f.q, () => answer(f, me(f.q)))), human()], h, true);
}
function answer(f, head) {
  const m = say(f.a, head); if (f.l) m.append(links(f.l));
  if (!f.t) return person(head, true);
  chips(f.h ? [human(), back()] : [back(), human()], head);
}
function person(head, quiet) {
  if (!quiet) say(SEND_URL ? '担当者がお答えします。下に書いて送るか、電話・メール・LINEでどうぞ。' : '担当者がお答えします。電話かメールなら、LINEの友だち追加はいりません。', head);
  if (SEND_URL) form(head);
  const m = el('div', 'md-m'); m.append(links([['電話　' + TEL, 'tel:' + TEL.replace(/-/g, '')], ['メール　' + MAIL, 'mailto:' + MAIL + '?subject=' + encodeURIComponent('ホームページからの質問')], ['LINEで聞く（友だち追加）', LINE]]));
  m.firstChild.style.marginTop = '0'; m.firstChild.firstChild.style.borderTop = '0'; put(m, head);
  chips([back()], head);
}
function form(head) {
  const w = el('form', 'md-m md-w'), row = (name, tag, max, auto) => {
    const l = el('label', '', name), i = el(tag); i.maxLength = max; if (auto) i.autocomplete = auto; l.append(i); w.append(l); return i;
  };
  const body = row('聞きたいこと', 'textarea', 1000), to = row('返事の送り先（メールか電話番号）', 'input', 100), name = row('お名前（なくても送れます）', 'input', 40, 'name');
  body.rows = 4;
  const hp = el('input', 'hp'); hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true');
  const er = el('div', 'er'); er.setAttribute('role', 'alert');
  const go = el('button', 'md-go', '送る'); go.type = 'submit';
  w.append(hp, er, go, el('small', '', '書いた内容は29/6_DESIGNにメールで届き、お返事のためだけに使います。')); w.noValidate = true;
  w.onsubmit = async e => {
    e.preventDefault(); er.textContent = '';
    const v = to.value.trim().normalize('NFKC');
    if (!body.value.trim()) { er.textContent = '聞きたいことを書いてください。'; return body.focus(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && !/^[\d+\-() ]{10,18}$/.test(v)) { er.textContent = 'お返事できるように、メールか電話番号を書いてください。'; return to.focus(); }
    go.disabled = true; go.textContent = '送っています';
    try {
      const r = await fetch(SEND_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', signal: AbortSignal.timeout(30000), body: JSON.stringify({ body: body.value.trim(), to: v, name: name.value.trim(), page: location.pathname, hp: hp.value }) });
      if (!(await r.json()).ok) throw 0;
      w.replaceWith(el('div', 'md-m', '送りました。書いていただいた連絡先に、担当者からお返事します。'));
    } catch { er.textContent = '送れたか確かめられませんでした。お急ぎのときは、下の電話かメールでお願いします。'; go.disabled = false; go.textContent = 'もう一度送る'; }
  };
  put(w, head);
}
function ask(text) {
  const h = me(text), r = find(text);
  if (!r.length) {
    say('すみません、その質問の答えは用意していません。言い方を変えるか、下から選んでください。担当者に聞くこともできます。', h);
    return chips([human(), ...topicBtns()], h);
  }
  // 1つにしぼれるときだけすぐ答え、迷うときは選んでもらう
  if (r.length === 1 || r[0].p >= r[1].p * 1.35) {
    say('「' + r[0].f.q + '」の答えです。', h); return answer(r[0].f, h);
  }
  say('近いものを押してください。', h);
  chips([...r.slice(0, 4).map(x => btn(x.f.q, () => answer(x.f, me(x.f.q)))), human()], h, true);
}
function open() {
  panel.hidden = false; fab.hidden = true; fab.setAttribute('aria-expanded', 'true');
  if (!began) { began = true; say('こんにちは。使い方や料金など、知りたいことを押すか、下に書いてください。用意した答えの中から、自動でお答えします。'); chips(topicBtns(), log.firstChild); }
  if (matchMedia('(hover:hover)').matches) input.focus(); else panel.focus();   // スマホでは、いきなりキーボードを出さない
}
function close() { panel.hidden = true; fab.hidden = false; fab.setAttribute('aria-expanded', 'false'); place(); fab.focus({ preventScroll: true }); }

// ボタンが、ページの下の文字にかからないようにする
function place() {
  if (fab.hidden) return;
  const vh = document.documentElement.clientHeight, left = innerWidth - fab.offsetWidth - 24; let up = 20;
  const foot = document.querySelector('footer'), lead = document.querySelector('.hero .lead');
  if (foot) { const r = foot.getBoundingClientRect(); if (r.top < vh) up = Math.max(up, vh - r.top + 14); }
  if (lead) { const g = document.createRange(); g.selectNodeContents(lead); const r = g.getBoundingClientRect(); if (r.right > left && r.top < vh) up = Math.max(up, vh - r.top + 12); }
  fab.style.bottom = Math.min(up, vh - 120) + 'px';
}
function start() {
  document.head.append(el('style', '', CSS));
  root = el('div', 'md');
  fab = btn('', open, 'md-fab'); fab.setAttribute('aria-haspopup', 'dialog'); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 5h16v11H11l-4.5 4v-4H4z"/><path d="M8 9h8M8 12h5"/></svg><span>質問する</span>';
  panel = el('section', 'md-p'); panel.hidden = true; panel.tabIndex = -1; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', '質問の窓口');
  const h = el('div', 'md-h'), t = el('div'), x = btn('×', close, 'md-x'); x.setAttribute('aria-label', '閉じる');
  t.append(el('b', '', '質問の窓口'), el('small', '', '登録なしで、すぐ答えが出ます')); h.append(t, x);
  log = el('div', 'md-l'); log.setAttribute('role', 'log');
  const f = el('form', 'md-f'), go = el('button', 'md-go', '聞く'); go.type = 'submit';
  input = el('input'); input.placeholder = '例：PDFが保存できない'; input.maxLength = 200; input.setAttribute('aria-label', '質問を書く'); input.enterKeyHint = 'send'; input.autocomplete = 'off';
  f.onsubmit = e => { e.preventDefault(); if (e.isComposing) return; const v = input.value.trim(); if (!v) return; input.value = ''; ask(v); };
  f.append(input, go); panel.append(h, log, f);
  panel.onkeydown = e => { if (e.key === 'Escape' && !e.isComposing) close(); };
  root.append(fab, panel); document.body.append(root);
  place(); addEventListener('scroll', place, { passive: true }); addEventListener('resize', place); addEventListener('load', place); document.fonts?.ready.then(place);
}
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
window.__madoguchi = { find };   // 確かめる用
})();
