# 洋菓子店見本サイト（第8弾）

発酵バター香るクッキーシューに注文ごとにクリームを詰める架空のシュークリーム専門店「焼きたてシュー菓子 麦と月（MUGI TO TSUKI）」の1ページ構成見本サイトです（Studio AKASHI ポートフォリオ用・格上げ見本版）。

- `index.html` 1ページ完結構成（4種の定番シュークリーム・スワイプ対応フレーバースライダー／中身の断面アニメーション＋原材料レシート詳細モーダル／お店のこだわり3点／アクセス地図と焼き上がり時間）
- CSS は 4層設計（`css/tokens.css` / `base.css` / `components.css` / `pages.css`）＋共通格上げレイヤー（`../assets/remodel.css`）、JavaScript は `js/main.js`＋`../assets/remodel.js`（Vanilla ES6+）
- ビジュアルは `assets/img/`（シュークリーム4種・サムネイル）および自作 SVG（`assets/svg/` ロゴ・アクセス地図）
- 掲載の店舗名・住所・電話番号・料金・地図はすべてポートフォリオ用の架空情報です
