# agentic-level-check worker

「Agentic Engineering 8段階 自己診断」の結果を、URL だけで共有するための Cloudflare Worker。

診断 AI が判定値をクエリに乗せた URL を出力する。この Worker はその値から結果ページ（OGP 付き HTML）と
1200×630 のカード画像（PNG）を生成する。X に URL を貼るとカード画像が投稿に表示される。

判定値は URL の中だけにあり、保存もログ取得もしない（完全ステートレス）。

## エンドポイント

| パス | 返すもの |
| --- | --- |
| `GET /` | `https://github.com/myucakhr/agentic-level-check` へ 302 |
| `GET /r?...` | 結果ページ HTML（`Cache-Control: public, max-age=86400`） |
| `GET /card.png?...` | カード画像 PNG 1200×630（`Cache-Control: public, max-age=86400`） |
| それ以外 | 404 |

例:

```
/r?l=7&rk=A&v=5,5,4,4,4,2&t=cc&d=2026-09-15&p=1
/card.png?l=7&rk=A&v=5,5,4,4,4,2&t=cc&d=2026-09-15&p=1
```

`/r` と `/card.png` はクエリが同一。`/r` の `og:image` には、自身と同じクエリを付けた
`/card.png` の絶対 URL が入る。

## クエリ仕様

| キー | 必須 | 値 | 省略時 |
| --- | --- | --- | --- |
| `l` | 必須 | 1〜8 の整数（レベル） | — |
| `rk` | 任意 | `D` / `C` / `B` / `A` / `S` | `l` から導出（1〜2=D, 3〜4=C, 5〜6=B, 7=A, 8=S） |
| `v` | 必須 | 0〜5 の整数6つをカンマ区切り。順に 文脈設計／積み上げ／外部接続／ハーネス／無人化／協調 | — |
| `t` | 任意 | `cc` / `codex` / `cursor` / `gemini` / `copilot` / `other` | `other` |
| `d` | 任意 | `YYYY-MM-DD`（判定日） | UTC の当日 |
| `p` | 任意 | `0` / `1`。`1` なら「次のレベルは部分達成」として進捗リングの `l+1` 番目を半分だけ塗る | `0` |

`t` の表示名は cc=Claude Code, codex=Codex, cursor=Cursor, gemini=Gemini CLI, copilot=Copilot CLI, other=AI。

検証に通らない値は 400（本文に理由を日本語で書く）。描画に失敗したときは 500（本文に理由）。

## 初回表示を速くするための作り

X のクローラーは結果 URL を初めて踏んだときにカード画像を取りに来る。ここが遅いと投稿画面に
カードが出ないので、次の2段構えにしている。

1. **フォントをバンドルに同梱する。** 実行時に Google Fonts へ出て行かない（往復ゼロ）。
   → 下の「日本語フォント」
2. **生成した応答を Cache API に載せる。** キーはクエリまで含めた完全な URL。`/r` と `/card.png`
   の両方でヒットすれば即返す。生成後に `ctx.waitUntil()` で書き込む。400 / 404 は載せない。

Cache API は独自ドメインやルートに載せた Worker で確実に効く。`workers.dev` やダッシュボードの
プレビューでは効かないことがあるので、そこでは 1 の同梱フォントだけが効いている状態になる。

## ローカル起動

```bash
cd worker
npm install
bash scripts/fetch-fonts.sh   # 初回のみ（src/fonts/*.ttf が無いとき）
npx wrangler dev              # http://localhost:8787
```

動作確認:

```bash
Q='l=7&rk=A&v=5,5,4,4,4,2&t=cc&d=2026-09-15&p=1'

# 結果ページ。og:image が絶対 URL で入る
curl -s "http://localhost:8787/r?$Q" | grep 'og:image'

# カード画像。200 / image/png / 1200x630
curl -s -o /tmp/card.png -D - "http://localhost:8787/card.png?$Q" | head -5
file /tmp/card.png

# 400 になること
curl -s -o /dev/null -w '%{http_code}\n' "http://localhost:8787/r?l=9&v=5,5,4,4,4,2"
curl -s -o /dev/null -w '%{http_code}\n' "http://localhost:8787/r?l=7&v=5,5,4"
```

型チェックは `npx tsc --noEmit`。

フォントは同梱なので、`wrangler dev` 中に外部へ出る通信は無い（オフラインでも `/card.png` が返る）。
外へ出るのは `scripts/fetch-fonts.sh` を実行したときだけ。

## デプロイ

```bash
cd worker
npx wrangler login      # 初回のみ
npx wrangler deploy
```

`workers_dev: true` なので `https://agentic-level-check.<サブドメイン>.workers.dev` で公開される。
独自ドメインを使う場合は `wrangler.jsonc` に `routes` を足す。

デプロイ後、X の Card Validator 相当（投稿のプレビュー）で `/r` の URL を貼り、カードが出ることを確認する。

## 構成

| ファイル | 役割 |
| --- | --- |
| `src/index.ts` | ルーティング。Cache API・レスポンスヘッダ・エラー応答 |
| `src/card.ts` | レベル表などの固定テーブル、クエリ検証、カードのマークアップ生成、結果ページ HTML |
| `src/fonts.ts` | 同梱した `.ttf` を satori 用のフォント定義にして返すだけ |
| `src/fonts/*.ttf` | 同梱する Noto Sans JP のサブセット（生成物。`scripts/fetch-fonts.sh` が作る） |
| `src/types.d.ts` | `import ... from './fonts/*.ttf'` が `ArrayBuffer` であることの型宣言 |
| `scripts/fetch-fonts.sh` | Google Fonts からサブセットを取得して `src/fonts/` に置く（ビルド時に1回） |

### カードのマークアップを1本にしている理由

HTML ページの中のカードと PNG のカードは、同じ `cardMarkup()` が返す1つのマークアップから作る
（フォント指定だけ差し替える）。PNG は workers-og（Satori + resvg）に同じ文字列を渡す。
このため Satori が解釈できる範囲のインライン CSS（flex・絶対配置・角丸・data URI の画像）だけを使う。

レーダーと進捗リングは同じ SVG から作り、HTML ページではインライン SVG、PNG では base64 data URI の
`<img>` として埋め込む（`cardMarkup()` の第3引数で切り替え）。Satori はインライン SVG をどのみち
data URI 画像へ変換するため、PNG 側を最初から `<img>` にしておくと HTML パーサの自己終了タグの
扱いに左右されない。SVG の中に文字は置かず、軸名やレベル番号は div のテキストとして描く
（PNG 側の文字は全て Satori がフォント込みで描画する）。

### 日本語フォント

**実行時には取得しない。`src/fonts/NotoSansJP-400.ttf` と `-700.ttf` をバンドルに同梱する。**

`wrangler.jsonc` の `rules`（`{ "type": "Data", "globs": ["**/*.ttf"] }`）で `.ttf` をバイナリとして
取り込む設定にしてあるので、`import font400 from './fonts/NotoSansJP-400.ttf'` が `ArrayBuffer` で
入ってくる。それをそのまま Satori に渡す。ネットワーク往復もキャッシュミスも無いので、
X のクローラーが最初に踏んだリクエストでも描画だけで済む。

`.ttf` の作り方（`scripts/fetch-fonts.sh` がやること）:

1. `src/card.ts` の `FONT_TEXT`（カードに出得る文字を固定テーブルから組み立てた集合・現在 165 文字）を
   Node の型ストリップでそのまま評価して取り出す
2. Google Fonts の css2 を `text=<その集合>` 付きで、woff / woff2 を知らない旧 User-Agent
   （Android 2.2 相当）で叩く。すると `format('truetype')` の URL が返る
3. weight 400 / 700 の実体を落として `src/fonts/` に置く（TTF のマジックナンバーまで検証する）

```bash
bash scripts/fetch-fonts.sh   # = npm run fonts
```

サブセットなので 2 ファイルで合わせて 100 KB 強にしかならない。

> **カードの文言を増やしたら `scripts/fetch-fonts.sh` を再実行すること。**
> `FONT_TEXT` に無い文字は同梱フォントに入っていないので、描画すると豆腐（□）になる。
> `card.ts` の固定テーブル（`LEVELS` / `RANK_LABELS` / `TOOL_NAMES` / `AXES` など）や
> `BRAND_TITLE` / `CTA_TEXT` を編集したときが対象。`FONT_TEXT_SOURCES` に直接足した文字列も同じ。
