# SKIP — Stanford × Keio

慶應義塾大学 国際関係会（I.I.R.）SKIP のウェブサイトです。ビルド不要の静的サイト（HTML / CSS / JavaScript）。

## ローカルで見る

```bash
python3 -m http.server 4173
```

`http://localhost:4173/` を開きます。

## ページ

| ファイル | 内容 |
| --- | --- |
| `index.html` | トップ（理念 → SKIPとは → 昨年の様子 → 今年のテーマ・スケジュール・参加費 → 歴史 → 参加者の声 → メンバー → ホストファミリー） |
| `host.html` | ホストファミリー募集 |
| `team.html` | メンバー紹介 |
| `privacy.html` | プライバシーポリシー |

## 更新のしかた

- **メンバー**：`js/members.js` だけを編集します。写真は `assets/members/` に置き、`faculty`（学部）と `year`（学年）を入れるとカードに表示されます。
- **ナビ・メニュー・フッター**：`js/chrome.js`（全ページ共通）。
- **参加したスタンフォード生の累計**：`js/main.js` の `WELCOMED`。`total` に人数を入れるとトップに表示されます（`null` の間は出ません）。
- **フォームの質問を変えたとき**：`privacy.html` の「フォームでお預かりする情報」も合わせて直します。
- **スケジュール（14日間）**：`js/main.js` の `DAYS`。
- **年度の切り替え（例：2027）**：`index.html` と `host.html` の日付・テーマ・参加費・フォームのリンク、`js/main.js` の `DAYS` と `KANJI`（テーマの刺繍）を書き換えます。
- 文章は日本語（`class="ja"`）と英語（`class="en"`）を並べて書いています。

## デザイン（`design/patchwork` 案）

ロゴの刺繍に使われている色の布を縫い合わせた、パッチワークのデザインです。文章・写真・日程は `main` と同じで、並び順と見せ方だけが違います。

- **色の布**：`class="field f-red"` のように書くと、織り目のある布になります（`f-gold` `f-cream` `f-sky` `f-pink` `f-red` `f-green` `f-blue` `f-navy`）。
- **刺繍の模様**：`<span class="patch" data-patch="shippo" data-c="blue"></span>`。模様の種類と色は `js/patch.js` にあります。
- **トップの映像**：`js/film.js`。手紙、紙飛行機、重なる輪、富士山、家、ペン先の順に布が形を変え、最後に SKIP のロゴを縫います。場面は `SCENES` にあります。
- **縫い目の描画**：`js/stitch.js` が、文字や形をサテンステッチの列に変換して canvas に一針ずつ描きます。
