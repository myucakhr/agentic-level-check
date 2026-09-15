#!/usr/bin/env bash
#
# カード描画用の日本語フォント（Noto Sans JP 400 / 700）のサブセットを取得して
# src/fonts/ に置く。Worker はこれをバンドルに同梱するので、実行時に Google Fonts へ
# 出て行かない（＝初回アクセスでもフォント取得の往復が発生しない）。
#
#   使い方: bash scripts/fetch-fonts.sh
#
# 取得する文字集合は src/card.ts の FONT_TEXT（カードに出得る文字を固定テーブルから
# 組み立てたもの）。ここに無い文字は描けず豆腐になるので、カードの文言を増やしたら
# このスクリプトを再実行して .ttf を更新すること。
#
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKER_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
OUT_DIR="$WORKER_DIR/src/fonts"

CSS_ENDPOINT='https://fonts.googleapis.com/css2'
FAMILY_QUERY='family=Noto+Sans+JP:wght@400;700'

# woff2 も woff も知らない UA。これで css2 を叩くと src が TTF の URL になる。
# （比較的新しい旧 UA だと woff が返るので、TTF が欲しいならここまで古くする）
LEGACY_UA='Mozilla/5.0 (Linux; U; Android 2.2; en-us; Nexus One Build/FRF91) AppleWebKit/533.1 (KHTML, like Gecko) Version/4.0 Mobile Safari/533.1'

cd "$WORKER_DIR"

die() {
  echo "エラー: $*" >&2
  exit 1
}

# --- 1. src/card.ts の FONT_TEXT を評価して取り出す ---------------------------
# Node の型ストリップ（22.18 以降は既定で有効）で .ts をそのまま読む。
# 古い Node 向けに --experimental-strip-types 付きでも試す。
EVAL_SRC="import { FONT_TEXT } from './src/card.ts'; process.stdout.write(FONT_TEXT);"
FONT_TEXT="$(node --input-type=module -e "$EVAL_SRC" 2>/dev/null \
  || node --experimental-strip-types --input-type=module -e "$EVAL_SRC" 2>/dev/null \
  || true)"
[ -n "$FONT_TEXT" ] || die "src/card.ts から FONT_TEXT を取り出せませんでした（Node 22.18 以降が必要です）。"

CHAR_COUNT="$(node --input-type=module -e "process.stdout.write(String(Array.from(process.argv[1]).length))" -- "$FONT_TEXT" 2>/dev/null)"
echo "FONT_TEXT: ${CHAR_COUNT} 文字"

# --- 2. css2 を旧 UA で叩いて TTF の URL を得る --------------------------------
CSS_URL="$(node --input-type=module \
  -e "process.stdout.write(process.argv[1] + '?' + process.argv[2] + '&text=' + encodeURIComponent(process.argv[3]))" \
  -- "$CSS_ENDPOINT" "$FAMILY_QUERY" "$FONT_TEXT" 2>/dev/null)"
[ -n "$CSS_URL" ] || die "css2 の URL を組み立てられませんでした。"

CSS="$(curl -fsS "$CSS_URL" -H "User-Agent: $LEGACY_UA")" \
  || die "Google Fonts の CSS を取得できませんでした: $CSS_URL"

FACES="$(printf '%s\n' "$CSS" | awk '
  /font-weight:/ { w = $2; sub(/;$/, "", w) }
  /src:[[:space:]]*url\(/ {
    line = $0
    sub(/.*url\(/, "", line)
    sub(/\).*/, "", line)
    if (w != "") print w "\t" line
  }
')"
[ -n "$FACES" ] || die "CSS から @font-face の URL を取り出せませんでした。"

if ! printf '%s\n' "$CSS" | grep -q "format('truetype')"; then
  die "CSS が TTF を返しませんでした（UA の指定を見直してください）。"
fi

# --- 3. 実体をダウンロードして src/fonts/ に置く -------------------------------
mkdir -p "$OUT_DIR"
GOT_400=0
GOT_700=0

while IFS=$'\t' read -r WEIGHT URL; do
  case "$WEIGHT" in
    400 | 700) ;;
    *) continue ;;
  esac

  OUT="$OUT_DIR/NotoSansJP-${WEIGHT}.ttf"
  TMP="$(mktemp)"
  curl -fsS "$URL" -H "User-Agent: $LEGACY_UA" -o "$TMP" \
    || die "フォント本体を取得できませんでした（weight ${WEIGHT}）。"

  SIZE="$(wc -c < "$TMP" | tr -d ' ')"
  [ "$SIZE" -gt 1000 ] || die "取得したフォントが小さすぎます（weight ${WEIGHT}・${SIZE} バイト）。"

  # TTF のマジックナンバー（0x00010000 / 'true' / 'ttcf'）を確認
  MAGIC="$(od -An -tx1 -N4 "$TMP" | tr -d ' \n')"
  case "$MAGIC" in
    00010000 | 74727565 | 74746366) ;;
    *) die "TTF ではないものが返りました（weight ${WEIGHT}・先頭 4 バイト: ${MAGIC}）。" ;;
  esac

  mv "$TMP" "$OUT"
  chmod 644 "$OUT" # mktemp は 0600 で作るので、コミットする生成物として揃える
  printf '  %-34s %8s バイト\n' "src/fonts/NotoSansJP-${WEIGHT}.ttf" "$SIZE"

  [ "$WEIGHT" = 400 ] && GOT_400=1
  [ "$WEIGHT" = 700 ] && GOT_700=1
done <<EOF
$FACES
EOF

[ "$GOT_400" = 1 ] || die "weight 400 を取得できませんでした。"
[ "$GOT_700" = 1 ] || die "weight 700 を取得できませんでした。"

TOTAL="$(cat "$OUT_DIR"/NotoSansJP-400.ttf "$OUT_DIR"/NotoSansJP-700.ttf | wc -c | tr -d ' ')"
echo "合計 ${TOTAL} バイト。完了。"
