# claude-prototypes

Claudeと一緒に作った試作（プロトタイプ）をまとめて置くリポジトリです。
1つの試作につき、`prototypes/` の下に1つのフォルダを作ります。

## 試作の一覧

| フォルダ | 内容 | 作成日 |
|---|---|---|
| [flowx-report](prototypes/flowx-report/) | FLOWX 経営レポートの試作（ダミーデータ） | 2026-12-03 |

## 見方

各フォルダの `index.html` をダウンロードして、ブラウザで開くだけで動きます（サーバーは不要です）。
書体はGoogle Fontsから読み込むため、オフラインでは別の書体で表示されます。

## フォルダの決まり

```
prototypes/<試作の名前>/
  index.html        ブラウザで開くファイル（tools/dc2html.py で自動生成。手で編集しない）
  README.md         何の試作か、画面の説明、前提
  source/Main.dc.html  Claudeのデザインキャンバスの元ファイル（直すときはこちら）
tools/
  dc2html.py        キャンバスの元ファイルを、単体で動くHTMLに変換するツール
```

## 新しい試作を追加する手順

1. Claudeのデザインキャンバスで試作を作る
2. `prototypes/<名前>/source/Main.dc.html` に元ファイルを置く
3. 変換する
   ```
   python3 tools/dc2html.py prototypes/<名前>/source/Main.dc.html prototypes/<名前>/index.html
   ```
4. `prototypes/<名前>/README.md` を書き、上の一覧に1行足す

Claudeに「この試作をclaude-prototypesに追加して」と頼めば、2〜4をまとめて行えます（GitHubを連携している場合）。

## 変換ツールで対応していないもの

- `<dc-import>`（キャンバスの子コンポーネント）
- デザインシステムの部品、アップロードした画像・フォント

これらを使った試作は、変換後に表示を確認してください。
