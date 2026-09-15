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

検証に通らない値は 400（本文に理由を日本語で書く）。日本語フォントを取得できないときは 500（本文に理由）。

## ローカル起動

```bash
cd worker
npm install
npx wrangler dev        # http://localhost:8787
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

`wrangler dev` はローカルからインターネットに出る。カード画像の生成には Google Fonts への
アクセスが要るため、オフラインでは `/card.png` が 500 になる。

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
| `src/index.ts` | ルーティング。レスポンスヘッダとエラー応答 |
| `src/card.ts` | レベル表などの固定テーブル、クエリ検証、カードのマークアップ生成、結果ページ HTML |
| `src/fonts.ts` | Google Fonts の動的サブセット取得と Cache API へのキャッシュ |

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

Google Fonts の css2 を `text=` 付きで、woff2 を知らない旧 User-Agent で叩くと TTF の URL が返る。
その URL から実体を取得して Satori に渡す。

`text=` に渡す文字集合は、カードに出得る文字（固定テーブルの全レベル名・ランク・ツール名・
ラベル・数字・記号）から起動時に組み立てた固定の集合。リクエストごとに変えないので、
CSS と TTF がどちらも Cache API に1回だけ載る。

取得に失敗したら握りつぶさず 500 を返し、本文に理由を書く。
