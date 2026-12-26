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

## いまの5本

| id | ゲーム | クリア | つなぎ方 |
|---|---|---|---|
| vs | DAISY VS. MR. T | 10面まで、ぜんぶ勝つ | まだ。`ad.returnToSender.trial.1` の `globe` を見て、あとで押している（ルモ（GPT）のゲームなので、クロはさわっていない。上の2行を `daisy-returns.html` に入れると、勝ったその場で押される） |
| pop | FRIEND POP | レベル5をクリア | `levelClear()` |
| lumo | LUMO VS. THE UPDATE | 朝まで飛ぶ | `dawn()` |
| river | WHAT THE RIVER BROUGHT | 屋根の下の窓に着く | `title()` |
| buttons | LUMO'S BUTTONS | 光を12こ、おぼえる | `twelve()` |

## 新しいゲームをふやすとき

1. `stamps.js` の `GAMES` に1つ足す（id、名前、行き先、インクの色、クリアの説明を英・日・西で）
2. スタンプの絵 `images/stamps/<id>.webp`（480×480、インク1色、まわりは透明）
3. ゲームに上の2行

絵を同じ名前で差しかえたときは、`stamps.js` の `V` の数字を1つ上げる（Cloudflare が絵を30日おぼえているため）。

## 何を残しているか

遊んだ人のブラウザの中に、「どのゲームを、いつ」だけ（`adStamps.v1`）。サイトには何も残らない。

iPhone の Safari は、7日続けてそのサイトに来ないと、ページが書いたものを消す。サイトから渡したクッキーは消えないので、同じ1行を `/keep`（`functions/keep.js`、Cloudflare Pages Functions）に送って、クッキーとして返してもらっている。`_routes.json` で、このしくみが動くのは `/keep` だけにしてある。ほかのページは、いままでどおりただのファイル。
