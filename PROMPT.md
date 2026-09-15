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

1. `<section id="card">` 1200×630 固定・白面・角丸 16px・1px `#cfd8dc` の枠・overflow hidden。X のタイムラインで縮小表示されても読めるよう、要素は大きく面を埋める。要素はすべて絶対配置（座標は px）:
   - タイトル: left 40 / top 34「Agentic Engineering 8段階診断」28px 太字 navy。その下 top 72 に「github.com/myucakhr/agentic-level-check」16px `#888`
   - 右上のランクバッジ: right 40 / top 30・幅 250・高さ 130・背景 `#eaf2f8`・角丸 16・中央揃え。「エンジニアランク」14px `#555`／ランク文字 72px 800 navy／ラベル 22px 太字 navy。対応: レベル1〜2 = D「入門」／3〜4 = C「積み上げ中」／5〜6 = B「仕組み化」／7 = A「無人化」／8 = S「自律」
   - レベル: left 40 / top 112「レベル N」108px 800 navy（letter-spacing -4px・line-height 1）。その下 top 232 にレベル名（英語）30px 太字 `#232629`、top 272 に日本語訳 18px `#555`、top 302 に一言サマリ 18px `#232629`（幅 420・30字以内・数値を含めない・2行まで）
   - チップ 2×2: left 40 / top 360、各 幅 200・高さ 60・横 gap 12・縦 gap 10・背景 `#f4f6f7`・角丸 10。項目名 14px `#555`、値 18px 太字 navy。項目は「文脈設計」「積み上げ」「ハーネス」「無人化」。値は手順3-2のレーダー値から固定語彙で: 0〜1 = 未着手／2〜3 = あり／4〜5 = 定着
   - 誘導帯: left 40 / top 504「あなたの環境も1コマンドで診断」18px 太字 白・背景 navy・角丸 10・padding 14px 26px
   - フッター行: left 40 / top 588「判定日 YYYY-MM-DD ・ 判定ツール <ツール名> ・ #AgenticLevel」14px `#9aa7b3`
   - レーダー: left 470 / top 118 に `<svg width="400" height="400" viewBox="0 0 400 400">`。SVG の中に文字を置かない（軸名は下の div で置く）。中心 (200,200)・半径 150。座標は計算せず、次の値をそのまま使う:
     - 目盛り（5段・`fill:none; stroke:#e1e7ec; stroke-width:1`）の `points`:
       r=150 `200,50 329.9,125 329.9,275 200,350 70.1,275 70.1,125`／r=120 `200,80 303.9,140 303.9,260 200,320 96.1,260 96.1,140`／r=90 `200,110 277.9,155 277.9,245 200,290 122.1,245 122.1,155`／r=60 `200,140 252,170 252,230 200,260 148,230 148,170`／r=30 `200,170 226,185 226,215 200,230 174,215 174,185`
     - 軸線（`stroke:#cfd8dc; stroke-width:1`）: 中心 (200,200) から r=150 の6頂点へ6本
     - 値の多角形: 軸 i の値 v_i（0〜5）に対し、頂点 = 中心 + (r=150 の頂点 i − 中心) × v_i ÷ 5。頂点の順は 文脈設計(200,50)→積み上げ(329.9,125)→外部接続(329.9,275)→ハーネス(200,350)→無人化(70.1,275)→協調(70.1,125)。例: v=5,5,5,3,4,2 なら `200,50 329.9,125 329.9,275 200,290 96.1,260 148,170`。`fill:#1a5276; fill-opacity:0.22; stroke:#1a5276; stroke-width:2.5`。各頂点に半径 5 の navy の円
     - 軸名の div（カード座標・幅 90・高さ 24・18px 太字 `#232629`・`display:flex; align-items:center`）: 文脈設計 left 625 / top 114（中央揃え）／積み上げ left 824 / top 216（左揃え）／外部接続 left 824 / top 394（左揃え）／ハーネス left 625 / top 496（中央揃え）／無人化 left 426 / top 394（右揃え）／協調 left 426 / top 216（右揃え）
   - 進捗リング: right 40 / top 200・直径 270・線幅 30・8分割。到達分 navy、部分は半分だけ navy、残り `#e1e7ec`。リングは SVG で描き、数字は SVG の中に書かない。リングと同じ位置・同じ大きさの `div`（`position:absolute; display:flex; flex-direction:column; align-items:center; justify-content:center`）を重ね、その中に N（navy 800 120px・line-height 1）と、その直下に「/ 8」（`#888` 20px）を置く。数字の中心がリングの中心に来ること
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
6. `<footer>`（`#9aa7b3` 13px）次の3行をそのまま書く（URL はリンクにする）:
   `枠組みの出典：Bassim Eledath "The 8 Levels of Agentic Engineering"（2026-03-10）https://www.bassimeledath.com/blog/levels-of-agentic-engineering`
   `診断プロンプト：@osarupolice https://github.com/myucakhr/agentic-level-check`
   `この診断は非公式のもので、原典の著者とは関係ありません。`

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
