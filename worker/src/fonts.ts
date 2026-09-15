/**
 * PNG 生成用の日本語フォント。
 *
 * Noto Sans JP のサブセット（src/card.ts の FONT_TEXT に出る文字だけ）を
 * ビルド時に Worker のバンドルへ同梱する。実行時に Google Fonts へ出て行かないので、
 * 初回アクセス（＝X のクローラーが最初に取りに来たとき）でも往復が発生しない。
 *
 * .ttf の取得は `bash scripts/fetch-fonts.sh`。
 * カードの文言を増やしたら再実行しないと、増えた文字が豆腐になる。
 */
import font400 from './fonts/NotoSansJP-400.ttf';
import font700 from './fonts/NotoSansJP-700.ttf';

export type OgFont = {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 700;
  style: 'normal';
};

/** satori に渡すフォント。モジュールスコープなので 1 回だけ評価される。 */
export const FONTS: OgFont[] = [
  { name: 'Noto Sans JP', data: font400, weight: 400, style: 'normal' },
  { name: 'Noto Sans JP', data: font700, weight: 700, style: 'normal' },
];
