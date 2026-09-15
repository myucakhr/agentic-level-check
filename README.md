# agentic-level-check

自分の AI 開発環境を「Agentic Engineering 8段階」のどこにいるか、いつも使っている AI に実測させて判定するプロンプトです。質問にポチポチ答える形式ではなく、AI が `CLAUDE.md` / スキル / MCP 設定 / hook / cron・launchd / セッション履歴を実際に読んで採点し、スクリーンショット用のカード付き HTML を1枚書き出します。

## 使い方（1コマンド）

Claude Code:

```bash
claude "$(curl -sL https://raw.githubusercontent.com/myucakhr/agentic-level-check/main/PROMPT.md)"
```

Codex CLI:

```bash
codex "$(curl -sL https://raw.githubusercontent.com/myucakhr/agentic-level-check/main/PROMPT.md)"
```

Cursor / Gemini CLI / Copilot CLI: `PROMPT.md` の中身をそのまま貼り付けてください。

ブラウザ版の ChatGPT / Claude など、ファイルを読めない AI に貼った場合は、8つの質問に答える形で判定します（精度は落ちます）。

判定したいプロジェクトのディレクトリで実行してください。カレントディレクトリに `agentic-level-result.html` が保存されます。

## 何を読むか

- ルールファイル（CLAUDE.md / AGENTS.md / .cursorrules / GEMINI.md）の有無・更新日・プロジェクト固有の記述
- スキル・カスタムコマンドの件数
- MCP サーバーの設定と、実際に呼び出された痕跡
- hook / CI / pre-commit など「エージェントの作業を止める」仕組み
- cron / launchd / GitHub Actions の schedule など無人実行の定義と直近30日のログ
- セッション履歴の件数と git のコミット頻度

## 何を書き出すか

`agentic-level-result.html`（外部参照なしの1ファイル）。上部に 1200×675 のカード（レベル番号・レベル名・8段階のプログレス）、その下にレベルごとの証拠表、次のレベルに足りない条件、X 用のシェア文（コピーボタン付き）。

## 8段階

| レベル | 名前 | 判定条件（要約） |
|---|---|---|
| 1 | Tab Complete | 補完系の設定か拡張がある |
| 2 | Agent IDE | エージェント型 CLI/IDE のセッションが直近30日に5件以上 |
| 3 | Context Engineering | ルールファイルがあり、60日以内に更新され、プロジェクト固有の記述を含む |
| 4 | Compounding Engineering | 再利用スキルが3つ以上あり、失敗や実測から書き足した日付つき記述がある |
| 5 | MCP and Skills | MCP 設定があり、実際に呼び出された痕跡がある |
| 6 | Harness Engineering | エージェントの作業を自動で「止める」仕組みが動いている（通知だけは不可） |
| 7 | Background Agents | 無人実行の定義があり、直近30日の実行ログがある |
| 8 | Autonomous Agent Teams | 複数エージェントが人の逐次指示なしに協調し、無人でマージした成果がある |

下位を飛ばして上位には上がれません。一部しか満たさない段階は「部分」と表示され、到達レベルには数えません。

## 安全とプライバシー

- プロンプトは読み取り専用で動くよう書いてあります。既存ファイルの変更・削除・外部送信はしません
- HTML には API キー・トークン・メールアドレス・顧客名を書かないよう指示しています。それでも共有前に一度目を通してください
- 実行するのはあなたの AI ツールです。このリポジトリは何も収集しません

## 出典

- 枠組み: Dennis Pilarinos, "The 8 Levels of Agentic Engineering"（2026-04-29） https://getunblocked.com/blog/8-levels-of-agentic-engineering/
- 診断プロンプト: 宮内章宏（株式会社SmartFlow） X: [@osarupolice](https://x.com/osarupolice)

## ライセンス

MIT
