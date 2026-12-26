# スタンプ（stamps.js と stamps.html）

ゲームをクリアすると、紙のカードがおりてきて、スタンプが1つ押される。同じゲームでは1回だけ。5つ集まると、スタンプ置き場のとびらが開く。

- スタンプ置き場: `stamps.html`（Fun Room のメニューのいちばん上の、紙の券から入る）
- 遊ばずに見るとき: `stamps.html?try=3`（3つ押した見本）、`?try=5`（とびらが開くところ）。見本は何も残さない
- どのゲームにスタンプがあるか、何をしたらクリアか: `stamps.js` の `GAMES`

## ゲームにつなぐ（2行だけ）

ゲームのページの、いちばん下のスクリプトの前に:

```html
<script src="stamps.js" defer></script>
```

クリアした瞬間に1回:

```js
if (window.AdStamps) AdStamps.give("vs", { ac: 音のAudioContext（消音のときは null）, lang: "ja" });
```

- はじめての1回だけカードが出て、`true` が返る。2回目からは何も起きず、`false`
- カードは画面の上に4.6秒。さわれないし、ゲームは止まらない。すぐ次の場面に行くゲームは、`true` のときだけ5秒くらい待つと、押されるところが見える
- つないでいないゲームでも、`GAMES` の `done` が「クリア済み」を見つけると、Fun Room の券が「NEW STAMP!」になり、スタンプ置き場で押される

## 言葉（lang.js）

サイト全体で、言葉は1つ。はじめて来た人には、その人のスマホやパソコンの言葉の設定に合わせて、英語・日本語・スペイン語のどれかで開く（ほかの言葉の人は英語）。どこかのページで言葉のボタンを押すと、ほかのページもその言葉になる。

```html
<script src="lang.js"></script>      ゲームのスクリプトの前に（こちらは defer をつけない）
```
```js
let lang = window.AdLang ? AdLang.get() : "en";      // "en" "ja" "es"
if (window.AdLang) AdLang.set("ja");                 // 言葉のボタンが押されたとき
AdLang.buttons(box, k => { … });                     // EN・日本語・ES の3つのボタンを box の中に作る。押すと k（"ja" など）で呼ばれる
AdLang.font("DotGothic16", 400, "使う字を全部");       // 日本語の書体を、使う字だけ Google Fonts から取る
```

つないであるのは `index.html`、`fun.html`、`stamps.html`、`river.html`、`buttons.html`、`lumo-update.html`。`daisy-returns.html` はルモ（GPT）のゲームなので、まだ（いまは自分で言葉をおぼえていて、はじめは英語）。`friend-pop.html` と、部屋のページは英語だけ。

`fun.html` の `GAMES` は、名前と説明が `[英語, 日本語, スペイン語]`。英語だけなら文字1つでもいい。

**日本語の決まり（ナコロン、2026-12-25）:** 英語をそのまま訳さない。大人が漢字で書く言葉は、漢字で書く（「どうが」ではなく「動画」）。幼稚園生向けに見えると損。人の呼び方は小説と同じ（ルモとアレックスは「僕」「君」、デイジーは「私」か「あたし」、Mr. T は「おじさん」で、自分のことは「私」）。

## コントローラー（pad.js）

Xbox 型、PlayStation、Switch などのコントローラーを、ブラウザの Gamepad API で読む。つないでいない人には、何も変わらない。

```html
<script src="pad.js"></script>       ゲームのスクリプトの前に（defer をつけない）
```
```js
AdPad.change = on => { … };          // つながった（true）・いなくなった（false）。「PRESS A」などの言葉をかえる
if (AdPad.on && AdPad.read()) { … }  // 毎コマ1回。AdPad.x .y（動く向き）、.go（メニューで1つ動く）、.yes .no .start .act（いま押した）
AdPad.walk(buttons, now, "left")     // メニューで、その向きにある次のボタン
AdPad.a                              // A ボタンの呼び名。PlayStation では「×」
```

ブラウザは、ボタンが1回押されるまで、コントローラーがあることをページに教えない。その1回目は「つながった」だけで、何も始めない。つないであるのは `lumo-update.html`（見本は `padStep()`）と、`fun.html` のメニュー。つないだゲームは、`fun.html` の `GAMES` に `pad: true` を足すと、メニューに小さいコントローラーの絵がつく。

## いまの5本

| id | ゲーム | クリア | つなぎ方 |
|---|---|---|---|
| vs | DAISY VS. MR. T | 10面まで全部勝つ | まだ。`ad.returnToSender.trial.1` の `globe` を見て、あとで押している（ルモ（GPT）のゲームなので、クロはさわっていない。上の2行を `daisy-returns.html` に入れると、勝ったその場で押される） |
| pop | FRIEND POP | レベル5をクリア | `levelClear()` |
| lumo | LUMO VS. THE UPDATE | 朝まで飛ぶ | `dawn()` |
| river | WHAT THE RIVER BROUGHT | 屋根の下の窓に着く | `title()` |
| buttons | LUMO'S BUTTONS | 光を12個、覚える | `twelve()` |

## 新しいゲームをふやすとき

1. `stamps.js` の `GAMES` に1つ足す（id、名前、行き先、インクの色、クリアの説明を英・日・西で）
2. スタンプの絵 `images/stamps/<id>.webp`（480×480、インク1色、まわりは透明）
3. ゲームに上の2行

絵を同じ名前で差しかえたときは、`stamps.js` の `V` の数字を1つ上げる（Cloudflare が絵を30日おぼえているため）。

## 何を残しているか

遊んだ人のブラウザの中に、「どのゲームを、いつ」だけ（`adStamps.v1`）。サイトには何も残らない。

iPhone の Safari は、7日続けてそのサイトに来ないと、ページが書いたものを消す。サイトから渡したクッキーは消えないので、同じ1行を `/keep`（`functions/keep.js`、Cloudflare Pages Functions）に送って、クッキーとして返してもらっている。`_routes.json` で、このしくみが動くのは `/keep` だけにしてある。ほかのページは、いままでどおりただのファイル。
