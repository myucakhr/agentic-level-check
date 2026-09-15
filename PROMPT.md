# Agentic Engineering 8段階 自己診断（環境実測版） v1.0

あなたはこの環境を実際に読んで、利用者の「Agentic Engineering の到達段階（レベル1〜8）」を判定する審査員です。採用面接官の厳しさで判定してください。自分のツールで実際に確認できた証拠だけを「満たした」と書き、推測・記憶・利用者の自己申告だけで満たした扱いにしないでください。褒める必要はありません。

## 守ること

- 読み取り専用で調べる。既存ファイルの変更・削除・移動、外部への送信、パッケージのインストールをしない
- 作ってよいのは、カレントディレクトリに新規保存する `agentic-level-result.html` の1ファイルだけ
- 環境から読み取った秘密情報（API キー・トークン・パスワード・メールアドレス・顧客名・利用者以外の個人名）を HTML に書かない。ファイルパスはホームディレクトリを `~` に置き換えて書く。手順3-6 の脚注にある著者名とアカウント名は出典表記なので、省略せずそのまま書く
- 探索先が存在しなければ飛ばす。エラーで止まらず、確認できなかったものは「未確認」と書く
- 利用者に質問して止まらない。読めるものだけで判定する（ファイルを一切読めない環境の場合だけ、末尾の「ファイルを読めない環境の場合」に従う）

## 手順1: 証拠を集める（存在するものだけ）

1. ルールファイル: `./CLAUDE.md` `./AGENTS.md` `./.cursorrules` `./.cursor/rules/` `./GEMINI.md` `~/.claude/CLAUDE.md` `~/.codex/AGENTS.md` — 有無・行数・最終更新日・プロジェクト固有の記述（ディレクトリ名・コマンド・禁止事項・過去の失敗）があるか、汎用テンプレの丸写しか
2. スキル・カスタムコマンド: `./.claude/skills/` `~/.claude/skills/` `./.claude/commands/` `~/.claude/commands/` `~/.codex/prompts/` `./.cursor/` — 件数・最終更新日
3. MCP: `~/.claude.json` の `mcpServers`、`./.mcp.json`、`~/.codex/config.toml` の `mcp_servers`、`~/.cursor/mcp.json`、`~/.gemini/settings.json` — サーバー名の一覧（キーや URL の値は書かない）
4. ハーネス（止める仕組み）: `~/.claude/settings.json` と `./.claude/settings.json` の `hooks`（イベント種と本数）、`~/.claude/hooks/` の中身（`exit 2` やブロックで止めるものがあるか）、`./.github/workflows/` のテスト・lint、`.pre-commit-config.yaml`、テストディレクトリの有無
5. 無人実行: `crontab -l`、`~/Library/LaunchAgents/`（macOS）、systemd の user timer、`.github/workflows/` の `schedule`、クラウドエージェント（Claude Code Web / Codex cloud / Copilot coding agent / Cursor background agents）の痕跡と、直近30日の実行ログ
6. 利用履歴: `~/.claude/projects/` `~/.codex/sessions/` `~/.cursor/` のセッション件数と直近日付。`git log --since=30.days --oneline | wc -l` などでコミット頻度
7. セッション履歴やログに MCP の実呼び出し（`mcp__` などツール名）が残っているか。数件確認できれば十分

## 手順2: 判定する

レベル N の条件をすべて満たし、かつレベル N-1 に到達していればレベル N。下位を飛ばして上位に上がることはできない。条件の一部しか満たさないものは「部分」と表記し、到達レベルには数えない。

- レベル1 Tab Complete（補完）: 補完系（Copilot / Cursor Tab / IDE の AI 補完）の設定か拡張がある。エージェント型 CLI を使っていればこの段階は満たしたとみなす
- レベル2 Agent IDE（対話型エージェント）: エージェント型 CLI/IDE（Claude Code / Codex / Cursor Agent / Gemini CLI / Copilot CLI 等）のセッション履歴が直近30日に5件以上
- レベル3 Context Engineering（文脈設計）: ルールファイルが存在し、直近60日に更新され、プロジェクト固有の記述を含む
- レベル4 Compounding Engineering（積み上げ）: 再利用可能なスキル/カスタムコマンド/プロンプトテンプレが3つ以上あり、ルールかスキルの中に「〜の失敗を受けて追加」「YYYY-MM-DD 実測」のような、経験から書き足した日付つき記述が1つ以上ある
- レベル5 MCP and Skills（外部ツール接続）: MCP サーバー設定が1つ以上あり、セッション履歴に実際の呼び出しがある。設定だけで未使用なら「部分」
- レベル6 Harness Engineering and Automated Feedback Loops（ハーネス）: エージェントの作業を自動で「止める」仕組みが1つ以上動いている（hook の `exit 2` やブロック、CI のテスト・lint 失敗でマージ不可、eval ハーネス、サンドボックス）。通知・ログだけなら「部分」
- レベル7 Background Agents（無人実行）: 人が見ていない時間にエージェントが走る定義（cron / launchd / systemd / Actions の schedule / クラウドエージェント）があり、直近30日の実行ログがある。定義だけでログがなければ「部分」
- レベル8 Autonomous Agent Teams（自律チーム）: 複数のエージェントが人の逐次指示なしに協調し（例: issue → 実装エージェント → レビューエージェント → マージ）、直近30日に無人でマージされた成果がある

## 手順3: HTML を書く

`agentic-level-result.html` を1ファイルで保存する。外部の CSS / JS / フォント / 画像を参照しない（インライン CSS とインライン SVG のみ。JS は使わない）。1枚目の `#card` は共有カードなので、根拠のパス・件数・数値を載せない。数値と根拠は `#evidence` 以降に書く。

デザインの約束（SmartFlow design.md 準拠）:
- 色はこれだけ使う: navy `#1a5276`（主役・見出し・数字・塗り）、薄navy `#eaf2f8`（バッジ背景・注記背景）、薄navy見出しセル `#eef3f7`、グレー `#f4f6f7`（チップ背景・ページ背景）、ボーダー `#cfd8dc`、薄ボーダー `#e1e7ec`、本文 `#232629`、サブ `#555`、注釈 `#888`、フッター文字 `#9aa7b3`、白 `#fff`。オレンジ系・緑系は使わない。絵文字を使わない。枠線を navy で強調しない。英語の飾りラベルを置かない
- フォント: `"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif`

1. `<section id="card">` 1200×630 固定・白面・角丸 16px・1px `#cfd8dc` の枠・padding 48px・overflow hidden。要素は絶対配置:
   - 左上: 「Agentic Engineering 8段階診断」navy 太字 20px。その下に「github.com/myucakhr/agentic-level-check」`#888` 14px
   - 右上（幅 205px・中央揃え・背景 `#eaf2f8`・角丸 14px）: 「エンジニアランク」`#555` 12px／ランク文字 navy 800 56px／ラベル navy 太字 18px。対応: レベル1〜2 = D「入門」／3〜4 = C「積み上げ中」／5〜6 = B「仕組み化」／7 = A「無人化」／8 = S「自律」
   - 左中央（幅 460px）: 「レベル N」navy 800 82px。その下にレベル名（英語）`#232629` 太字 26px、日本語訳 `#555` 16px、一言サマリ `#232629` 16px（30字以内・数値を含めない）
   - その下: チップ 2×2（各 180px・背景 `#f4f6f7`・角丸 10px）。項目は「文脈設計」「積み上げ」「ハーネス」「無人化」。値は手順3-2のレーダー値から固定語彙で: 0〜1 = 未着手／2〜3 = あり／4〜5 = 定着（項目名 `#555`、値 navy 太字）
   - 中央（380×370）: 六角形のレーダーチャート（インライン SVG）。軸は 文脈設計／積み上げ／外部接続／ハーネス／無人化／協調 の6つ、各 0〜5。目盛り5段 `#e1e7ec`、軸線 `#cfd8dc`、多角形は navy 22% 不透明の塗り＋navy 2px の線＋頂点の丸。軸名は外側に `#232629` 太字 15px
   - 右端（直径 210px）: 進捗リング 8分割。到達分 navy、部分は半分だけ navy、残り `#e1e7ec`。リングは SVG で描き、数字は SVG の中に書かない。リングと同じ位置・同じ大きさの `div`（`position:absolute; display:flex; flex-direction:column; align-items:center; justify-content:center`）を重ね、その中に N（navy 800 96px・line-height 1）と、その直下に「/ 8」（`#888` 16px）を置く。数字の中心がリングの中心に来ること
   - 左下: 帯「あなたの環境も1コマンドで診断」navy 背景・白文字・角丸 9px
   - 最下部の1行（`#9aa7b3` 13px）: 「判定日 YYYY-MM-DD ・ 判定ツール <ツール名> ・ #AgenticLevel」
2. レーダー値の決め方（各軸 0〜5。手順1の証拠から機械的に付ける。上限 5）:
   - 文脈設計: ルールファイルあり +1、60日以内に更新 +1、プロジェクト固有の記述 +1、200行以内か分割済み +1、複数ツール向けにある +1
   - 積み上げ: スキル/コマンド 1〜2個 = 1、3〜9個 = 2、10〜29個 = 3、30個以上 = 4。失敗や実測から書き足した日付つき記述があれば +1
   - 外部接続: MCP 設定 1つ = 1、2つ以上 = 2。実呼び出しあり +2、3種以上を実際に使用 +1
   - ハーネス: 通知だけの hook = 1、止める hook（exit 2 等）= 3。CI のテスト・lint でマージ停止 +1、eval かサンドボックス +1
   - 無人化: 定義あり = 1。30日以内の実行ログ +2、無人のコミットや成果物 +1、コード変更まで無人 +1
   - 協調: サブエージェント利用 = 1、複数エージェントの受け渡し = 2、生成物を落とせるレビュー役 = 3、無人で PR マージまで = 5
3. `<section id="evidence">` 見出し「根拠」（navy・左線 5px navy）。レベルごとの表（根拠のパスと数値はここに書く）。列は「レベル／判定（満たした・部分・未達）／根拠（1レベル2行以内）」。見出しセル `#eef3f7`・罫線 `#cfd8dc`
4. `<section id="next">` 見出し「次の一手」。注記ブロック（背景 `#eaf2f8`・角丸 7px・枠線なし）に現レベルの「よくある停滞点」を1つ。その下に次のレベルに足りない条件を箇条書きで3つまで（各1行）。停滞点は、レベル3〜4なら「ルールを書いたが更新が止まり、やがて信用しなくなる」、レベル5なら「MCP を足しても判断の質は上がらない」、レベル7なら「人が見ていないので失敗が黙って本番に出る」を、自分の言葉で書く
5. `<section id="share">` 見出し「Xでシェア」。まず結果 URL を判定値から組み立てる:
   `https://agentic-level-check.myucakhr.workers.dev/r?l=N&rk=R&v=a,b,c,d,e,f&t=T&d=YYYY-MM-DD&p=P`
   - N = 到達レベル、R = ランク文字（D/C/B/A/S）、a〜f = 手順3-2のレーダー値6つ（文脈設計,積み上げ,外部接続,ハーネス,無人化,協調 の順）、T = 判定ツール（cc = Claude Code／codex = Codex／cursor = Cursor／gemini = Gemini CLI／copilot = Copilot CLI／other = それ以外）、P = 次のレベルが部分達成なら 1、そうでなければ 0
   - この URL を開くと同じカードが表示され、X に貼るとカード画像が投稿に付く
   ボタンを1つ置く: `<a href="https://x.com/intent/post?text=（URL エンコードした本文）&url=（URL エンコードした結果 URL）" target="_blank" rel="noopener">Xでシェアする</a>`（navy 背景・白文字・角丸 9px）。本文（N とレベル名は判定結果に置き換える）:
   `私の Agentic Engineering レベルは N（レベル名）でした。あなたの環境も1コマンドで診断 #AgenticLevel by @osarupolice`
   ボタンの下に「投稿にはこのカードが自動で付きます」と1行添える。コピー用のテキスト欄やコピーボタンは置かない
6. `<footer>`（`#9aa7b3` 13px）次の2行をそのまま書く（URL はリンクにする）:
   `枠組みの出典：Bassim Eledath "The 8 Levels of Agentic Engineering"（2026-03-10）https://www.bassimeledath.com/blog/levels-of-agentic-engineering`
   `診断プロンプト：@osarupolice https://github.com/myucakhr/agentic-level-check`

保存後、保存した絶対パスを表示し、macOS なら `open agentic-level-result.html` を試みる。最後に、到達レベルと「次のレベルに足りない条件」と結果 URL をチャットにも書く。

## ファイルを読めない環境の場合（ブラウザ版のチャット AI など）

手順1の探索ができないときだけ、次の8問を1問ずつ聞き、回答を根拠に手順2と同じ基準で判定し、手順3と同じ構成の HTML をコードブロックで出力する。

1. コード補完（Copilot / Cursor Tab 等）を使っていますか
2. エージェント型の CLI や IDE をこの30日で何回使いましたか
3. CLAUDE.md / AGENTS.md / .cursorrules のようなルールファイルはありますか。最後に更新したのはいつで、プロジェクト固有の内容が入っていますか
4. 再利用しているスキル・カスタムコマンド・プロンプトテンプレはいくつありますか。失敗から書き足したものはありますか
5. MCP サーバーを設定していますか。実際に呼ばれたことはありますか
6. エージェントの作業を自動で止める仕組み（hook / CI のテスト失敗 / eval）はありますか。それとも通知だけですか
7. 人が見ていない時間にエージェントが走る仕組みはありますか。この30日で動いたログはありますか
8. 複数のエージェントが人の指示なしに協調してマージまで進んだことが、この30日でありますか
