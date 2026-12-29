/* 右下の「質問する」窓口。用意した答えの中から、押すか書くかで探す。
   答えがない質問は担当者に送り、返事をこの窓口の中に出す（連絡先は聞かない）。受け取りと返事は、Google Apps Script と henji.html。
   言葉は、アプリの紹介（app.html）で選んだ言葉に合わせる。訳は madoguchi-lang.js。ここの文や答えを直したら、訳も直す */
(() => {
'use strict';
const SRC = document.currentScript.src;

/* ========== 設定（答えを直す所は、ここだけ） ========== */
const SEND_URL = 'https://script.google.com/macros/s/AKfycbzjsuaLwBth72Q4AEPeU5mzUJhANJQaJ8SIJZ3LoLVpV7n7FPoW8aadTqrIJ_kfQSauEA/exec';   // 質問を受け取るスクリプトのアドレス（https://script.google.com/macros/s/…/exec）。henji.html にも同じものを入れる。空の間は、電話・メール・LINEを出す
const KEEP_DAYS = 14;  // 返事を見られる日数（スクリプトの KEEP_DAYS と同じにする）
const TEL = '090-5643-9120', MAIL = 'too96.design@gmail.com', LINE = 'https://lin.ee/VunbqTcX';

const TOPICS = [['use', 'アプリの使い方'], ['set', '設定のしかた'], ['fee', '料金'], ['trouble', '困ったとき'], ['work', 'リフォーム'], ['web', 'ホームページ制作']];

// t＝分類 q＝質問 k＝書いた文字と合わせる言葉（空白で区切る） a＝答え（\n で改行） l＝[文字, 行き先]
const FAQ = [
  { t: 'use', q: 'どんなアプリがありますか？', k: 'アプリ 種類 一覧 何ができる どんな なに できること', a: '建設現場の書類をスマホで作るアプリが8つあります。\n新規入場者調査票、KYK、安全日誌、出退勤、写真台帳、会議資料、全体工程、絵工程です。1つだけでも、つないでも使えます。\n図面を現場で実物大に重ねて見る「図面AR」もあります。', l: [['アプリの紹介を見る', 'app.html']] },
  { t: 'use', q: '登録やインストールは必要ですか？', k: '登録 ログイン インストール ダウンロード アカウント 会員 お試し 試し 体験 試す', a: 'お試し版は、登録もログインもインストールもいりません。ページを開けば、そのまま使えます。\n架空の現場の見本があるので、何も用意しなくても試せます。', l: [['お試し版を選ぶ', 'app.html']] },
  { t: 'use', q: '新規入場者調査票の使い方は？', k: '新規 入場 調査票 入場者 外国 外国人 英語 ベトナム 言語 健康', a: '1. 言葉を選ぶ（日本語、英語、ベトナム語、インドネシア語）\n2. 質問に、ボタンやカレンダーで答える\n3. 「調査票を作る」を押して、PDFで保存するか印刷する\n4. 紙に自分の名前を手書きする\nできあがる紙は日本語です。', l: [['調査票を開く', 'chosahyo.html'], ['紹介を見る', 'app.html#shinki']] },
  { t: 'use', q: 'KYKの使い方は？', k: 'kyk ky kyシート 危険予知 危険 安全ミーティング 職長 リスク', a: '1. 今日の作業を書く（スマホのマイクで話して入れても大丈夫です）\n2. 危険と対策が自動で並ぶので、読み合わせて直す\n3. A4で印刷して、全員がサインする\n「見本を入れてみる」を押すと、書かずに試せます。並んだ危険は目安なので、必ず現場で確かめてください。', l: [['KYKを開く', 'kyk.html#kyk'], ['紹介を見る', 'app.html#kyk']] },
  { t: 'use', q: 'AIの危険予知とは何ですか？', k: 'ai gemini 人工知能 エーアイ 自動', a: 'KYKと日誌で「AIで危険予知をする」を押すと、作業の内容から、起こりそうな危険と対策をAIが考えます。\n押したときだけ、作業の内容をGoogleのAI（Gemini）に送ります。会社名と職長の名前の欄は送りません。作業の内容には、人の名前、会社名、現場名、住所を書かないでください。', l: [['KYKを開く', 'kyk.html#kyk']] },
  { t: 'use', q: '安全日誌の使い方は？', k: '日誌 安全日誌 巡視 朝礼 元請 搬入', a: '元請の担当者さん1人で使えます。作業、人数、搬入出、巡視を入れると、A4横の1枚にまとまります。まだ入れていない所や、時間の重なりを知らせます。\n「見本を入れてみる」を押すと、すぐに試せます。', l: [['日誌を開く', 'kyk.html#nisshi'], ['紹介を見る', 'app.html#nisshi']] },
  { t: 'use', q: '絵工程の使い方は？', k: '絵工程 工程 配置図 クレーン 重機 搬出入 車 トラック 図面 昼礼 旋回', a: '開くと、架空の現場の見本が出ます。絵の中の車や重機は、指やマウスで動かせます。押すと、向きや時間を変えられます。\n「動かす」を押すと、朝から夕方までの動きが流れます。パソコンやタブレットの大きい画面がおすすめです。', l: [['絵工程を開く', 'ekoutei.html'], ['紹介を見る', 'app.html#ekoutei']] },
  { t: 'use', q: '全体工程表の使い方は？', k: '全体工程 全体工程表 工程表 ネットワーク 工期 遅れ 遅延 前倒し バーチャート 引渡し 線', a: '1. 線の端の黄色い○をつまんで引っ張ると、日数がのび縮みする\n2. 線のまん中をつまむと、前倒し・後ろ倒しになる\n3. 上の日付を押すと、その日が雨で中止になる\n4. 「★を付けて残す」で、変更した版を残す\n線をつまむ操作は、パソコンの大きい画面が向いています。スマホは、説明や閲覧に使えます。\n「印刷・PDF」で、A3かA4の横に出せます。間違えたら「1つ前に戻す」を押してください。\n見本は架空のマンションです。自分の現場の工程表のことは、このままここで聞いてください。', l: [['全体工程を開く', 'koutei.html'], ['紹介を見る', 'app.html#koutei']] },
  { t: 'use', q: '出退勤の使い方は？', k: '出退勤 出勤 退勤 打刻 勤怠 タイムカード 直行 直帰 勤務', a: '現場に貼ったQRをスマホのカメラで読むと、その時の時刻と場所が残ります。\nお試し版は、QRがなくても「出勤用QRを読んだことにする」を押して試せます。月の記録は「CSVで書き出し」で、エクセルで開けます。', l: [['出退勤を開く', 'kintai.html'], ['紹介を見る', 'app.html#kintai']] },
  { t: 'use', q: '写真台帳の使い方は？', k: '写真 台帳 工事写真 黒板 小黒板 エクセル 枚数制限 何枚まで 透かし', a: '「自分の写真で始める」を押して始めます。\nAndroidは、写真のフォルダを1度決めると、押すたびに新しい写真だけを見に行きます。iPhoneは「写真を選ぶ」で1日分をまとめて渡します。\n黒板のある写真だけが台帳に並び、PDFとエクセルで出せます。\nお試し版は、自分の写真が6枚までです。写真に「お試し版」の文字が入り、現場名は架空の名前で出ます。制限のない版のことは、このままここで聞いてください。\n最初の1回だけ約36MBを受け取るので、Wi-Fiで開いてください。', l: [['写真台帳を開く', 'shashin.html'], ['紹介を見る', 'app.html#shashin']] },
  { t: 'use', q: '定例会議資料の使い方は？', k: '定例 会議 会議資料 議事録 打合せ 打ち合わせ 議題 保留 次第', a: '1. 会議のあとに、決まったこと、宿題、次回の日を書く\n2. 「次の回の資料を作る」を押す\n3. 黄色の枠だけ確かめて、PDFで保存する\n前の回の保留事項、質疑、出席者は引き継ぎます。工程表を入れておくと、進捗の文も下書きします。\nお試し版は、現場名が架空の名前で出ます。制限のない版のことは、このままここで聞いてください。', l: [['会議資料を開く', 'teirei.html'], ['紹介を見る', 'app.html#teirei']] },
  { t: 'use', q: '図面ARの使い方は？', k: 'ar 未来 ごっこ エーアール 図面ar 浮く 浮いて 浮き 拡張現実 カメラ 重ねる 実物大 原寸', a: '1. AndroidはChrome、iPhoneはSafariで開く\n2. 「カメラで見る」を押して、床をゆっくり写す\n3. Androidは部屋の角と壁ぎわの2か所に輪を合わせる。iPhoneは形や大きさを見られる（部屋に合わせて歩いて見る形は試し中）\niPhoneで図面が浮くときは、机などの面に置かれています。図面を指で押さえたまま床の方へ動かすか、一度閉じて、床だけを写して開き直してください。\nお試し版は、架空の洗面・トイレの図面です。位置は数cmずれることがあるので、墨出しには使わず、図面と巻尺で確かめてください。\n自分の図面で見たいときは、このままここで聞いてください。', l: [['図面ARを開く', 'ar/'], ['紹介を見る', 'app.html#ar']] },
  { t: 'use', q: '入力した内容は、どこかに送られますか？', k: '個人情報 情報 送信 送られ 漏れ 安全性 セキュリティ サーバー プライバシー 外部', a: 'お試し版に入れた内容は、使っているスマホやパソコンの中だけに残ります。\n例外は、KYKと日誌の「AIで危険予知をする」を押したときだけです。作業の内容をGoogleのAI（Gemini）に送ります。\nこの窓口に書いた質問は、用意した答えがないときと、「担当者に聞く」を押したときに、担当者に届きます。' },
  { t: 'use', q: 'パソコンやタブレットでも使えますか？', k: 'パソコン pc タブレット ipad iphone アンドロイド android スマホ 機種 対応機種 windows mac', a: '使えます。スマホはiPhoneならSafari、AndroidならChromeで開いてください。\n絵工程と全体工程は、パソコンやタブレットの大きい画面がおすすめです。写真台帳でフォルダから自動で取りこめるのは、Androidだけです。', l: [['アプリの紹介を見る', 'app.html']] },
  { t: 'use', q: '電波のない所でも使えますか？', k: '電波 オフライン 圏外 地下 通信 wifi ネット', a: 'ページを開くときは、電波が要ります。KYKと日誌のAIを使うときも要ります。\n電波のない現場では、先に開いて入力し、PDFにしておくのが確かです。' },
  { t: 'use', q: 'アプリどうしをつないで使えますか？', k: 'つなぐ つなげ 連携 連動 共有 複数 何台 まとめて', a: 'つなげます。職長さんが入れた予定を、KYK用紙、朝礼メモ、日誌に入れられます。搬出入の車は、絵工程にも読みこめます。\nお試し版は、1台の中で試せます。何台ものスマホをつなぐ仕組みは、会社の環境に合わせて作ります。', l: [['つなぎ方を見る', 'app.html#rendou']] },

  { t: 'set', q: '自分の会社の様式に合わせられますか？', k: '様式 書式 カスタマイズ 自社 会社の 用紙 フォーマット オリジナル 変更 ロゴ', a: '調査票、KYK、日誌は、並び順や項目、確認欄を御社の用紙に合わせられます。オプションなので、今の用紙を見せていただいてから、別途お見積りします。', l: [['カスタマイズの例を試す', 'yoshiki.html']] },
  { t: 'set', q: '絵工程に、自分の現場の図面を入れるには？', k: '図面 縮尺 自分の図面 画像 現場の図面 絵工程', a: '1. 「自分の現場の図面で始める」を押す（見本は消えます）\n2. 図面の写真か画像を選ぶ\n3. 「図面の縮尺を合わせる」を押して、長さの分かる2か所を押し、何mかを入れる\n図面は端末の中だけに残り、どこにも送りません。', l: [['絵工程を開く', 'ekoutei.html']] },
  { t: 'set', q: '現場に貼るQRを作るには？', k: 'qr qrコード キューアール 貼る 作成 出退勤 現場名', a: '1. 出退勤で「現場のQRを作る」を押す\n2. 「作成」を押す\n3. 「印刷する」で、出勤用と退勤用がA4の1枚に並んで出る\nお試し版の現場名は、架空の名前に固定しています。御社の現場名で作れる版のことは、このままここで聞いてください。', l: [['出退勤を開く', 'kintai.html']] },
  { t: 'set', q: '位置情報を許可するには？', k: '位置 位置情報 gps 場所 許可 地図', a: 'iPhone：「設定」→「プライバシーとセキュリティ」→「位置情報サービス」をオンにします。同じ画面の「Safariのサイト」を「このアプリの使用中」にします。\nAndroid：Chromeの「設定」→「サイトの設定」→「位置情報」で許可します。', l: [['出退勤を開く', 'kintai.html']] },
  { t: 'set', q: '出退勤を本社で見るには？', k: '本社 リアルタイム スプレッドシート 締め日 残業 時間外 集計 休日', a: '打刻が会社のGoogleスプレッドシートに届く形を、オプションで用意しています。締め日、始業と終業、休日は会社に合わせられます。つなぐ設定が必要なので、別途お見積りします。', l: [['本社の画面の見本', 'kintai-honsha-mihon.html'], ['紹介を見る', 'app.html#kintai']] },
  { t: 'set', q: '写真台帳の枚数や形を変えるには？', k: '枚数 台帳の形 a3 a4 レイアウト 6枚 写真台帳', a: '「台帳を出す」の画面で選べます。A4縦の2・3・4・6・8・12枚と、A3横の見開き6枚の7種類です。あとから変えても、写真と文字はそのままです。', l: [['写真台帳を開く', 'shashin.html']] },

  { t: 'fee', q: 'お試し版は無料ですか？', k: '無料 タダ ただ お金 お試し 試用 費用 料金 請求', a: 'はい、0円です。登録がないので、あとから請求が来ることもありません。通信料だけは、お使いの方の負担です。\n御社の現場名で全部記入して、実際の仕事で使える「試用」も、60日間無料です（何現場でもOK、標準の形）。アプリ紹介の「試用する」から、会社名、お名前、連絡先を入れると、その場で始められます。不具合や使いにくい所を送っていただくと、1回につき10日、最大60日までのばします。全体工程・絵工程・図面ARは、図面などの資料を元に土台を作ってから使うので、この試用には入れていません。資料を送っていただければ、試用の間は土台づくりも0円でいたします。使ってみたいときは、このままここで聞いてください。', l: [['お試し版を選ぶ', 'app.html']] },
  { t: 'fee', q: '図面などの資料は、どう送ればいいですか？', k: '資料 図面を送る 図面はどう 送り方 送る 送れば 送りたい 送付 渡す 預ける 内訳 内訳書 ギガファイル ギガファイル便 パスワード アップロード', a: '全体工程・絵工程・図面ARの土台づくりに使う資料は、こう送ってください。\n1. 使いたいアプリを、このままここで知らせる（要る資料をお伝えします）\n2. ギガファイル便に上げる（登録なし、無料）。保持期限は7日、ダウンロードパスワードを必ず付ける\n3. リンクはここに、パスワードは電話かLINEで、分けて送る\n会社の決まりで使えないときは、いつもお使いの方法に合わせます。\nお預かりした資料は、試用の土台づくりにだけ使い、ほかの人には見せません。試用が終わったら消します。土台づくりには、AIのサービスも使います。', l: [['ギガファイル便を開く', 'https://gigafile.nu/'], ['パスワードを電話で伝える', 'tel:09056439120'], ['パスワードをLINEで送る', 'https://lin.ee/VunbqTcX']] },
  { t: 'fee', q: '会社で使うときの料金は？', k: '料金 値段 価格 いくら 費用 月額 金額 見積 見積り 契約 プラン 支払', a: 'ひとつずつの値段で、使うものだけを足す形です（税別の目安）。\n・新規：1現場 月980円（31〜99人の現場は月1,480円）\n・KYK、日誌、アプリどうしをつなぐ：それぞれ1現場 月1,980円（31〜99人の現場は月2,980円）\n・写真台帳、会議資料：それぞれ1現場 月980円\n・全体工程：1現場 月1,980円\n・絵工程：1現場 月2,980円\n・出退勤を本社で見る：1社10人ごとに 月1,980円\n・はじめの設定：1社 4,980円（最初だけ）\n人数は1日の平均です。100人以上の現場は、別にお見積りします。どの金額も、使い方をお聞きして、お見積りしてから決まります。', l: [['料金の目安を見る', 'app.html#ryokin']], h: 1 },
  { t: 'fee', q: '別料金になるものは？', k: '別料金 オプション 追加 別途 追加料金', a: 'アプリの月額とは別に、必要なときだけかかるものです（税別の目安）。\n・はじめの設定：1社 4,980円（最初だけ）\n・図面AR：1件ずつお見積り\n・絵工程の図面づくり：1現場 15,000円〜\n・御社独自の様式：1書類 19,800円〜\n・言葉の追加：1言語 10,000円〜\n・設定の変更をまかせる：1回 3,000円〜', h: 1 },
  { t: 'fee', q: 'リフォームの料金は？', k: 'リフォーム リフォームの値段 リフォーム代 リフォームの費用 工事 工事費 工事代 いくら 値段 料金 費用 見積 見積り', a: '工事の内容と、今の状態で変わるので、現地を見てからご提案します。写真を送っていただくと、目安をお伝えしやすくなります。', h: 1 },
  { t: 'fee', q: 'ホームページ制作の料金は？', k: 'ホームページ hp サイト web 制作 いくら 値段 料金 費用 見積', a: 'ページの数と内容で変わるので、作りたいものをお聞きしてからお見積りします。', h: 1 },
  { t: 'fee', q: '導入するには、どう進めますか？', k: '導入 流れ 始める 申込 申し込み 契約 手順 進め方 導入したい', a: '1. 今お使いの書類と、困っていることをお聞きします\n2. アプリ紹介の「試用する」から、実際の現場で60日間無料で試せます（何現場でもOK、標準の形）\n3. 気に入ったら、そのままか、御社の決まりに合わせて導入します\n4. QRを現場に貼って、使ってもらいます', h: 1 },

  { t: 'trouble', q: 'PDFの保存や印刷ができません', k: 'pdf 印刷 保存 プリント 出ない できない ダウンロード 印刷できない 保存できない', a: 'LINEなどのアプリの中で開いていると、保存や印刷ができないことがあります。右上や右下のメニューから、SafariかChromeで開き直してください。\n保存したPDFは、スマホの「ファイル」や「ダウンロード」に入ります。', h: 1 },
  { t: 'trouble', q: '入力した内容が消えました', k: '消えた 消える なくなった 無くなった 残らない 途中保存 データ 復元 戻す', a: '次のときは消えます。申し訳ありませんが、消えた内容は、こちらからは戻せません。\n・調査票：48時間を過ぎたとき\n・KYKと日誌：7日を過ぎたとき\n・ブラウザの履歴やデータを消したとき\n・プライベートブラウズ（シークレット）で開いて、タブを閉じたとき\n・別のスマホや、別のブラウザで開いたとき\n写真台帳は「台帳を出す」のZIP、会議資料は「現場の情報」の「控えを保存」で控えを取っておくと、続きから開けます。', h: 1 },
  { t: 'trouble', q: '入力した内容を消したい', k: '消したい 削除 消去 消し方 消す', a: '調査票は「入力内容を消す」、KYKと日誌は「このスマホの内容を消す」、出退勤は「この月を全削除」で消せます。\n保存したPDFや画像は消えないので、渡したあとに自分で消してください。' },
  { t: 'trouble', q: 'AIの答えが出ません', k: 'ai 遅い 答えが出ない 混み合 エラー 待つ 止まる 危険予知', a: '混み合っていると、1分以上かかることや、出ないことがあります。少し待って、もう一度押してください。1日に使える回数にも限りがあります。\nAIを使わなくても、アプリが並べた危険のままで用紙は出せます。', h: 1 },
  { t: 'trouble', q: '黒板の字が正しく読めていません', k: '黒板 読めない 読み間違い 読みまちがい 文字 字 認識 誤字 手書き', a: 'その写真を押すと大きく開くので、黒板を見ながら直せます。読みに自信のない写真は、番号で知らせます。\n手書きの黒板は、字によって読みまちがえることがあります。', h: 1 },
  { t: 'trouble', q: '写真が見つからない、入りません', k: '写真 入らない 見つからない heic フォルダ 取りこめない 読みこめない 開けない', a: 'Android：保存先のフォルダが違うことがあります。「フォルダを足す」から、写真の入っているフォルダを選んでください。\niPhoneの写真をパソコンで開くとき：HEICという形式は開けないことがあります。JPEGに変えて入れてください。\n黒板のない写真は、台帳には入りません。', h: 1 },
  { t: 'trouble', q: '出勤や退勤が記録されません', k: '打刻できない 記録されない 記録 打刻忘れ 忘れ 忘れた 打刻を忘れ 出勤 退勤 位置情報が出ない', a: 'プライベートブラウズ（シークレット）で開いていると、記録が残りません。ふつうのタブで、もう一度QRを読んでください。\n続けて2回読んだときは、二重の打刻になるので記録しません。\n打刻を忘れた日には、記録に印が付きます。', h: 1 },
  { t: 'trouble', q: '画面が開かない、動きが変です', k: '開かない 動かない 真っ白 表示されない 変 おかしい 不具合 バグ 固まる 重い 開けない', a: '1. ページを読みこみ直す\n2. SafariかChromeで開く\n3. ブラウザを新しくする\nそれでも直らないときは、スマホの機種と、どのアプリのどの画面かを教えてください。', h: 1 },

  { t: 'work', q: 'どんな工事を頼めますか？', k: 'リフォーム 工事 内容 キッチン 風呂 浴室 トイレ 洗面 クロス 壁紙 床 外壁 外構 塀 漆喰 間取り 収納 修理 修繕 水まわり', a: '水まわり、内装、間取りの変更、外装と外構、店舗や医院の改修を承っています。小さな修繕から、ご相談いただけます。', l: [['工事の内容を見る', 'reform.html']], h: 1 },
  { t: 'work', q: '対応している地域は？', k: '地域 エリア 場所 どこ 対応 堺 大阪 和泉 高石 松原 市 全国 県外 他県 遠方 遠い 東京', a: 'アプリとホームページ制作のご相談は、どちらさまでも承ります。お気軽にお声がけください。\n工事は現地にうかがうため、堺市の全区、和泉市、高石市、大阪狭山市、河内長野市、松原市、羽曳野市、富田林市のほか、大阪全域が目安です。', h: 1 },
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
.md-note{border-top:1px solid var(--line);background:#fff;padding:8px 14px 0;font-size:12px;line-height:1.6;color:var(--mute)}
.md-note+.md-f{border-top:0}
.md-a{border-color:var(--oak)}
.md-a b{display:block;font-size:12px;color:var(--oak);margin-bottom:2px}
.md-dot{position:absolute;top:-4px;right:2px;width:16px;height:16px;border-radius:50%;background:#d23b2a;border:2px solid #fff}
.md:not(:lang(ja)){font-family:'Helvetica Neue',Arial,sans-serif;letter-spacing:0}
.md:not(:lang(ja)) :is(.md-m,.md-me){line-height:1.6}
@media (max-width:560px){.md-p{left:0;right:0;bottom:0;width:auto;height:min(88dvh,680px);border-radius:16px 16px 0 0;border-width:1px 0 0}.md-fab{font-size:13px;padding:11px 16px 11px 14px}}
@media print{.md{display:none}}`;

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const btn = (text, fn, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };

/* ---------- 言葉 ---------- */
let LANG = 'ja', PACK = null, li = -1;   // PACK＝madoguchi-lang.js の訳、li＝訳の並びの番号
const T = s => (li >= 0 && PACK.ui[s]?.[li]) || s;
// 用意した答えを、今の言葉にする。日本語を直して訳を直し忘れた物は、日本語のまま出す
const loc = f => {
  const x = li >= 0 && PACK.faq.find(x => x.q === f.q && x.ja === f.a)?.[LANG];
  return x ? { ...f, q: x.q, a: x.a, k: x.k, l: f.l?.map(([, href], i) => [x.l[i], href]), tr: true } : f;
};
const pack = () => PACK ? Promise.resolve() : new Promise((ok, ng) => {
  const e = el('script'); e.src = new URL('madoguchi-lang.js', SRC).href + new URL(SRC).search;
  e.onload = () => { PACK = window.MADOGUCHI_LANG; ok(); }; e.onerror = ng; document.head.append(e);
});
const LKEY = 'madoguchi_lang';
// アプリの紹介では、そのページの言葉。ほかのページ（日本語だけ）では、紹介で最後に選んだ言葉
function want() {
  let l = 'ja';
  try { if (document.querySelector('.langs')) localStorage.setItem(LKEY, l = document.documentElement.lang); else l = localStorage.getItem(LKEY) || 'ja'; } catch { l = document.documentElement.lang; }
  return l;
}
async function setLang(l) {
  if (l !== 'ja') try { await pack(); } catch { l = 'ja'; }
  if (l !== 'ja' && !PACK.langs.includes(l)) l = 'ja';
  if (l === LANG) return;
  LANG = l; li = l === 'ja' ? -1 : PACK.langs.indexOf(l); LIDX = li < 0 ? null : index2();
  // 開いている窓口も作り直す。担当者とのやりとりは、読みこみ直して出す
  began = talk = sentHere = false; shown = 0; log.replaceChildren(); words();
  if (!panel.hidden) fill();
}

/* ---------- 書いた文字から、近い質問をさがす ---------- */
const norm = s => s.normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/[\s、。，．・！？!?「」『』（）()〜~]/g, '');
const IDX = FAQ.map(f => ({ f, q: norm(f.q), k: [...new Set(f.k.split(' ').map(norm))] }));
const uses = {}; for (const x of IDX) for (const w of x.k) uses[w] = (uses[w] || 0) + 1;
// 日本語のほか：言葉は空きで分かれているので、言葉ごとに合わせる。記号なしで打ったベトナム語も探せる
const flat = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim();
const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
let LIDX = null;
function index2() {
  const list = FAQ.map(f => { const x = loc(f); return { f, q: flat(x.q), k: x.tr ? x.k.split(',').map(w => ({ w: flat(w), pre: w.trim().endsWith('*') })) : [] }; }), n = {};
  for (const x of list) for (const { w } of x.k) n[w] = (n[w] || 0) + 1;
  for (const x of list) for (const k of x.k) k.p = (Math.min(k.w.replace(/ /g, '').length, 5) + (k.w.split(' ').length - 1) * 2) / Math.sqrt(n[k.w]) + 1;
  return list;
}
function find2(text) {
  const s = flat(text), bare = plain(s) === s, c = bare ? plain : x => x; if (!s) return [];
  return LIDX.map(x => {
    let p = c(x.q) === s ? 99 : s.length > 7 && c(x.q).includes(s) ? 20 : 0;
    const hit = x.k.filter(({ w, pre }) => !(bare && plain(w) !== w && w.length < 4) && (' ' + s + ' ').includes(' ' + c(w) + (pre ? '' : ' ')));
    for (const k of hit) if (!hit.some(v => v !== k && v.w !== k.w && v.w.includes(k.w))) p += k.p;
    return { f: x.f, p };
  }).filter(x => x.p >= 2).sort((a, b) => b.p - a.p);
}
function find(text) {
  if (LIDX && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(text)) return find2(text);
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
  for (const [text, href] of list) { const a = el('a', '', text); a.href = li >= 0 ? href.replace(/^app\.html/, 'app.html?lang=' + LANG) : href; if (/^https/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } k.append(a); }
  return k;
};
const topicBtns = () => TOPICS.map(([t, name]) => btn(T(name), () => topic(t, T(name))));
const back = () => btn(T('ほかの質問'), () => { talk = false; const h = me(T('ほかの質問')); say(T('どのことですか？'), h); chips(topicBtns(), h); }, 'sub');
const human = q => btn(T('担当者に聞く'), () => person(me(T('担当者に聞く')), q), 'sub');

function topic(t, name) {
  const h = me(name); say(T('知りたいことを押してください。'), h);
  chips([...FAQ.filter(f => f.t === t).map(f => btn(loc(f).q, () => answer(f, me(loc(f).q)))), human()], h, true);
}
function answer(f, head, q) {
  const x = loc(f), m = say(x.a, head); if (x.l) m.append(links(x.l));
  if (!f.t) contacts(head);
  chips(f.h ? [human(q), back()] : [back(), human(q)], head);
}
const contacts = head => {
  const m = el('div', 'md-m'); m.append(links([[T('電話') + '　' + TEL, 'tel:' + TEL.replace(/-/g, '')], [T('メール') + '　' + MAIL, 'mailto:' + MAIL + '?subject=' + encodeURIComponent('ホームページからの質問')], [T('LINEで聞く（友だち追加）'), LINE]]));
  m.firstChild.style.marginTop = '0'; m.firstChild.firstChild.style.borderTop = '0'; put(m, head);
};
// q＝もう書いてある質問。あれば、書き直さずにそのまま送る
function person(head, q) {
  if (!SEND_URL) { say(T('担当者がお答えします。電話かメールなら、LINEの友だち追加はいりません。'), head); contacts(head); return chips([back()], head); }
  if (q) return send(q, head);
  talk = true; say(T('下の欄に、聞きたいことを書いてください。担当者に届き、お返事はこの窓口の中に出ます。連絡先はいりません。'), head);
  chips([back()], head); if (matchMedia('(hover:hover)').matches) input.focus();
}

/* ---------- 担当者とのやりとり ---------- */
const KEY = 'madoguchi1';
let talk = false, conv = null, timer = 0, since = 0;   // talk＝書いた文字を、そのまま担当者に送る状態。conv＝{id, seen, t, wait}
const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(conv)); } catch { } };
const load = () => { try { const c = JSON.parse(localStorage.getItem(KEY)); if (c && /^[0-9a-f]{32}$/.test(c.id) && Date.now() - c.t < KEEP_DAYS * 864e5) conv = c; else localStorage.removeItem(KEY); } catch { } };
const call = async o => {
  const r = await fetch(SEND_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(30000), body: JSON.stringify(o) });
  const a = await r.json(); if (!a.ok) throw a; return a;
};
async function send(text, head, mid = hex(8)) {
  if (!conv) conv = { id: hex(16), seen: 0, t: Date.now(), wait: false };
  const m = say(T('担当者に送っています。'), head), p = m.firstChild;
  try {
    await call({ act: 'ask', id: conv.id, q: text, mid, page: location.pathname + ({ vi: '（ベトナム語）', id: '（インドネシア語）', en: '（英語）' }[LANG] || '') });
    const first = !conv.wait; conv.wait = true; conv.t = Date.now(); talk = true; save();
    p.textContent = T(first ? 'ご質問、おおきにありがとうございます。担当者が確かめまして、きちんとお答えさせてもらいます。お返事に少しお時間を頂戴しますが、どうぞよろしゅうお願いいたします。\nこの画面は、閉じていただいてもかまいません。同じスマホやパソコンでこのホームページを開き直していただくと、ここにお返事が出ます。' : '担当者に届けました。');
    if (first) chips([back()], head);
    since = Date.now(); watch();
  } catch {
    p.textContent = T('送れたか確かめられませんでした。もう一度送るか、電話かメールでお願いします。');
    contacts(head); const c = chips([btn(T('もう一度送る'), () => { c.remove(); send(text, head, mid); }), back()], head);
  }
}
// 返事を見に行く。はじめは10秒おき、だんだん間をあける。画面が隠れている間は休む
function watch() {
  clearTimeout(timer); if (!conv?.wait || document.hidden) return;
  const d = Date.now() - since; timer = setTimeout(look, d < 18e4 ? 1e4 : d < 18e5 ? 3e4 : 12e4);
}
async function look() {
  clearTimeout(timer); if (!conv || document.hidden) return;
  try {
    const a = await call({ act: 'poll', id: conv.id });
    if (!panel.hidden) show(a.m);
    else if (a.m.some(x => x.w === 'a' && x.s > conv.seen)) { conv.wait = false; save(); fab.querySelector('.md-dot').hidden = false; label(T('返事が届きました')); }
  } catch (e) { if (e?.error === 'gone') { conv = null; try { localStorage.removeItem(KEY); } catch { } return; } }
  watch();
}
const label = t => { fab.querySelector('span').textContent = t; };
function show(all) {
  // 開き直したときは、前のやりとりを全部出す。そのあとは、新しい返事だけを足す
  const list = all.filter(x => x.s > shown && (x.w === 'a' || !sentHere)); if (!list.some(x => x.w === 'a')) { if (sentHere || !list.length) return; }
  let head;
  for (const x of list) {
    let m; if (x.w === 'q') m = me(x.x); else { m = el('div', 'md-m md-a'); m.append(el('b', '', T('担当者からの返事')), el('p', '', x.x)); put(m, head); }
    if (x.w === 'a' ? !(head && head.matches('.md-a')) : !list.some(y => y.s > x.s && y.w === 'q')) head = m;
  }
  shown = Math.max(...all.map(x => x.s)); talk = true; sentHere = true;
  const last = all[all.length - 1].w === 'a';
  if (last) { conv.wait = false; conv.seen = shown; } save();
  say(T(last ? '続けて聞きたいときは、そのまま下に書いてください。' : '担当者が確認しています。お返事はここに出ます。'), head); chips([back()], head);
}
let shown = 0;          // この画面に出した、いちばん新しい番号
let sentHere = false;   // この画面で質問を送ったか
function ask(text) {
  const h = me(text), n = norm(text), e = plain(flat(text));
  if (/^(こんにちは|こんばんは|おはよう(ございます)?|はじめまして|もしもし|てすと|test)$/.test(n) || li >= 0 && PACK.hello.test(e)) return say(T('こんにちは。知りたいことを、そのまま書いてください。'), h);
  if (!talk && (/^(どうも)?(ありがとう(ございます|ございました)?|わかりました|了解(です|しました)?|ok(です)?)$/.test(n) || li >= 0 && PACK.thanks.test(e))) return say(T('お役に立ててよかったです。ほかにもあれば、いつでも書いてください。'), h);
  if (talk && SEND_URL) { sentHere = true; return send(text, h); }
  const r = find(text);
  if (!r.length) {
    if (SEND_URL && n.length > 2) { sentHere = true; return send(text, h); }
    say(T('すみません、用意した答えの中に見つかりませんでした。もう少しくわしく書くか、下から選んでください。'), h);
    return chips([human(), ...topicBtns()], h);
  }
  // 1つにしぼれるときだけすぐ答え、迷うときは選んでもらう
  if (r.length === 1 || r[0].p >= r[1].p * 1.35) {
    say(T('「{q}」の答えです。').replace('{q}', () => loc(r[0].f).q), h); return answer(r[0].f, h, text);
  }
  say(T('近いものを押してください。'), h);
  chips([...r.slice(0, 4).map(x => btn(loc(x.f).q, () => answer(x.f, me(loc(x.f).q), text))), human(text)], h, true);
}
// 窓口は、画面の下から伸びて出て、下へしまう。動きを減らす設定の端末では、すぐに切りかえる
let slide;
function move(show) {
  const down = 'translateY(calc(100% + 40px))', from = panel.hidden ? down : getComputedStyle(panel).transform;   // 閉じている途中で押されたら、その場所から戻る
  slide?.cancel(); slide = null; panel.hidden = false; panel.inert = !show;
  if (reduce.matches || !panel.animate) { panel.hidden = !show; return; }
  const a = slide = panel.animate([{ transform: from }, { transform: show ? 'none' : down }], { duration: show ? 1900 : 1200, easing: show ? 'cubic-bezier(.4,.1,.15,1)' : 'cubic-bezier(.65,0,.7,.8)', fill: 'both' });
  a.onfinish = () => { if (slide !== a) return; panel.hidden = !show; a.cancel(); slide = null; if (show) fab.hidden = true; };
}
// マウスは、合わせるだけで出る（peek）。離れたら仕舞うが、中を押したり書いたりしたら、×を押すまで閉じない
let peek = false, peekT = 0, quiet = 0;
function hover() {
  const stay = () => { clearTimeout(peekT); peekT = 0; }, leave = () => { if (peek && !peekT) peekT = setTimeout(close, 900); };
  // 通りすがりでは出ないように、少しとどまってから出す
  fab.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && Date.now() > quiet && (peek || fab.getAttribute('aria-expanded') === 'false')) { stay(); peekT = setTimeout(open, 200, true); } });
  fab.addEventListener('pointerleave', () => { if (!peek) stay(); });
  // 出てくる途中でも閉じないように、出きったときの場所で、中か外かを見る
  document.addEventListener('pointermove', e => {
    if (!peek) return;
    const x = e.clientX - panel.offsetLeft, y = e.clientY - panel.offsetTop, m = 24;
    if (x > -m && y > -m && x < panel.offsetWidth + m && y < panel.offsetHeight + m) stay(); else leave();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  for (const t of ['pointerdown', 'focusin', 'keydown']) panel.addEventListener(t, e => { if (peek) { stay(); peek = false; if (!e.target.closest('.md-x') && e.key !== 'Escape') used(); } });
}
// 「質問する」を使った回数（js/kazoe.js）。合わせて出ただけでは数えず、押すか、中を触ったときに、閉じるまでに1回だけ数える
let counted = false;
function used() { if (!counted) { counted = true; window.kazoe?.('質問する'); } }
function open(byHover) {
  const rising = peek; clearTimeout(peekT); peekT = 0; peek = byHover === true;
  if (!rising) move(true);   // 合わせて出てくる途中で押したときは、そのまま出しきる
  fab.hidden = !peek;        // 合わせただけのときは、出きるまでボタンを残す（すぐ押しても、下のページを押さないように）
  fab.setAttribute('aria-expanded', 'true'); if (!rising) fill();
  if (!peek) used();
  if (peek) return;   // 合わせただけのときは、書いている所を動かさない
  if (matchMedia('(hover:hover)').matches) input.focus({ preventScroll: true }); else panel.focus({ preventScroll: true });   // スマホでは、いきなりキーボードを出さない
}
function fill() {
  if (!began) { began = true; say(T('こんにちは。使い方や料金など、知りたいことを押すか、下に書いてください。') + T(SEND_URL ? '用意した答えがないときは、担当者がこの中でお答えします。' : '用意した答えの中から、自動でお答えします。')); chips(topicBtns(), log.firstChild); }
  fab.querySelector('.md-dot').hidden = true; label(T('質問する'));
  if (conv && SEND_URL) { since = Date.now(); if (shown || sentHere) look(); else { const m = say(T('前のやりとりを読みこんでいます。'), log.firstChild); look().finally(() => m.remove()); } }
}
function close() {
  const was = peek; clearTimeout(peekT); peekT = 0; peek = false;
  move(false); fab.hidden = false; fab.setAttribute('aria-expanded', 'false'); place();
  if (was) return;
  counted = false;
  quiet = Date.now() + 500;   // 閉じたとき、マウスの下にボタンが戻っても、また開かない
  fab.focus({ preventScroll: true });
}

// ボタンが、ページの下の文字にかからないようにする
function place() {
  if (fab.hidden) return;
  const vh = document.documentElement.clientHeight, left = innerWidth - fab.offsetWidth - 24; let up = 20;
  const foot = document.querySelector('footer'), lead = document.querySelector('.hero .lead');
  if (foot) { const r = foot.getBoundingClientRect(); if (r.top < vh) up = Math.max(up, vh - r.top + 14); }
  if (lead) { const g = document.createRange(); g.selectNodeContents(lead); const r = g.getBoundingClientRect(); if (r.right > left && r.top < vh) up = Math.max(up, vh - r.top + 12); }
  fab.style.bottom = Math.min(up, vh - 120) + 'px';
}
// 動かない所（見出し、入力の欄、ボタン）の言葉を入れる
function words() {
  const set = (q, t) => { const e = panel.querySelector(q); if (e) e.textContent = T(t); };
  root.lang = LANG; panel.setAttribute('aria-label', T('質問の窓口'));
  set('.md-h b', '質問の窓口'); set('.md-h small', '登録なし、連絡先なしで聞けます'); set('.md-f .md-go', '聞く');
  set('.md-note', '答えがない質問は、担当者に届きます。名前や住所は書かなくて大丈夫です。');
  panel.querySelector('.md-x').setAttribute('aria-label', T('閉じる'));
  input.placeholder = T('例：PDFが保存できない'); input.setAttribute('aria-label', T('質問を書く'));
  label(T(fab.querySelector('.md-dot').hidden ? '質問する' : '返事が届きました')); place();
}
function start() {
  document.head.append(el('style', '', CSS));
  root = el('div', 'md');
  fab = btn('', open, 'md-fab'); fab.setAttribute('aria-haspopup', 'dialog'); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 5h16v11H11l-4.5 4v-4H4z"/><path d="M8 9h8M8 12h5"/></svg><span>質問する</span><i class="md-dot" hidden></i>';
  panel = el('section', 'md-p'); panel.hidden = true; panel.tabIndex = -1; panel.setAttribute('role', 'dialog'); 
  const h = el('div', 'md-h'), t = el('div'), x = btn('×', close, 'md-x'); 
  t.append(el('b'), el('small')); h.append(t, x);
  log = el('div', 'md-l'); log.setAttribute('role', 'log');
  const f = el('form', 'md-f'), go = el('button', 'md-go'); go.type = 'submit';
  input = el('input'); input.maxLength = 500; input.enterKeyHint = 'send'; input.autocomplete = 'off';
  f.onsubmit = e => { e.preventDefault(); if (e.isComposing) return; const v = input.value.trim(); if (!v) return; input.value = ''; ask(v); };
  f.append(input, go); panel.append(h, log); if (SEND_URL) panel.append(el('div', 'md-note')); panel.append(f);
  panel.onkeydown = e => { if (e.key === 'Escape' && !e.isComposing) close(); };
  hover();
  root.append(fab, panel); document.body.append(root); words();
  setLang(want()); if (document.querySelector('.langs')) new MutationObserver(() => setLang(want())).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  place(); addEventListener('scroll', place, { passive: true }); addEventListener('resize', place); addEventListener('load', place); document.fonts?.ready.then(place);
  if (SEND_URL) { load(); if (conv?.wait) { since = Date.now(); look(); } document.addEventListener('visibilitychange', () => { if (!document.hidden && conv?.wait) { since = Date.now(); look(); } }); }
}
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
window.__madoguchi = { find, loc, T };   // 確かめる用
})();
