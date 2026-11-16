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
| `index.html` | トップ（理念、SKIPとは、歴史、年度テーマ、スケジュール、参加費、昨年の様子） |
| `host.html` | ホストファミリー募集 |
| `team.html` | メンバー紹介 |

## 更新のしかた

- **メンバー**：`js/members.js` だけを編集します。写真は `assets/members/` に置き、`faculty`（学部）と `year`（学年）を入れるとカードに表示されます。
- **ナビ・メニュー・フッター**：`js/chrome.js`（全ページ共通）。
- **スケジュール（14日間）**：`js/main.js` の `DAYS`。
- **年度の切り替え（例：2027）**：`index.html` と `host.html` の日付・テーマ・参加費・フォームのリンク、`js/main.js` の `DAYS` と `KANJI`（テーマの刺繍）を書き換えます。
- 文章は日本語（`class="ja"`）と英語（`class="en"`）を並べて書いています。

## 刺繍の表現

`js/stitch.js` が、ロゴや文字の形をサテンステッチの列に変換して canvas に一針ずつ描いています。ロゴの形は `js/main.js` の `logoShapes()` にあります。
