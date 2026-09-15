/**
 * Agentic Engineering 8段階 自己診断 — 結果カードの生成。
 *
 * 固定テーブル・クエリ検証・カードのマークアップ生成をここに集約する。
 * 同じマークアップを HTML ページ（/r）と PNG（/card.png・workers-og 経由で satori）の
 * 両方に流し込むため、satori が解釈できる範囲だけを使う。守る決まりは次の通り。
 *
 * - 子を持つ div には必ず `display:flex` を書く。workers-og の HTML パーサは
 *   子がテキスト1つでも children を配列にするので、satori 側の
 *   「children が文字列でなければ display:flex か none が要る」判定に全て引っかかる。
 *   縦並びは `flex-direction:column` を足す。ここは `box()` / `textBox()` に集約した。
 * - 1つの要素にテキストとタグを混ぜない。テキストは必ず葉の div に単独で置く。
 * - `position:absolute` は使えるが `z-index` は無視される。重ね順は記述順で決める。
 * - `background` / `border` の省略記法ではなく `background-color` / `border-*` を使う。
 * - `box-shadow` は使わない。`letter-spacing` と `border-radius` は使える。
 * - SVG は data URI の `<img>` で埋める（`embedSvg` の 'img' モード）。
 * - style 属性は二重引用符で囲むので、値の中に二重引用符を入れない（font-family 参照）。
 */

/* ============================================================
   配色（design.md 準拠。ここに無い色は使わない）
   ============================================================ */
const NAVY = '#1a5276'; // 主役・見出し・数字・塗り
const NAVY_BG = '#eaf2f8'; // バッジ背景
const CHIP_BG = '#f4f6f7'; // チップ背景
const BORDER = '#cfd8dc'; // ボーダー
const BORDER_LIGHT = '#e1e7ec'; // 薄ボーダー
const TEXT = '#232629'; // 本文
const SUB = '#555'; // サブ
const NOTE = '#888'; // 注釈
const FOOT = '#9aa7b3'; // フッター文字
const WHITE = '#fff';

/**
 * フォント指定はクォートを付けない。
 * これらは二重引用符で囲った style 属性の中に入るため、`"Noto Sans JP"` と書くと
 * そこで属性が閉じてしまい、font-family 以降の宣言（color / overflow）ごと落ちる。
 * 空白を含むファミリ名はクォート無しでも CSS の識別子列として有効。
 */
export const FONT_STACK_HTML =
  'Hiragino Sans,Hiragino Kaku Gothic ProN,Yu Gothic,sans-serif';
export const FONT_STACK_PNG = 'Noto Sans JP';

export const REPO_URL = 'https://github.com/myucakhr/agentic-level-check';
export const REPO_LABEL = 'github.com/myucakhr/agentic-level-check';
export const BRAND_TITLE = 'Agentic Engineering 8段階診断';
export const CTA_TEXT = 'あなたの環境も1コマンドで診断';
export const HASHTAG = '#AgenticLevel';
export const X_ACCOUNT = '@osarupolice';

/* ============================================================
   固定テーブル
   ============================================================ */
export type Level = { n: number; en: string; ja: string; summary: string };

export const LEVELS: Level[] = [
  { n: 1, en: 'Tab Complete', ja: '補完', summary: '補完を使い始めた段階' },
  { n: 2, en: 'Agent IDE', ja: '対話型エージェント', summary: 'エージェントと対話して作る' },
  { n: 3, en: 'Context Engineering', ja: '文脈設計', summary: 'ルールで文脈を設計している' },
  { n: 4, en: 'Compounding Engineering', ja: '積み上げ', summary: '経験をスキルに積み上げている' },
  { n: 5, en: 'MCP and Skills', ja: '外部ツール接続', summary: '外部ツールとつながっている' },
  { n: 6, en: 'Harness Engineering', ja: 'ハーネス', summary: '止める仕組みが動いている' },
  { n: 7, en: 'Background Agents', ja: '無人実行', summary: '見ていない時間もエージェントが回る' },
  { n: 8, en: 'Autonomous Agent Teams', ja: '自律チーム', summary: 'エージェント同士が自律して回る' },
];

export const RANK_KEYS = ['D', 'C', 'B', 'A', 'S'] as const;
export type Rank = (typeof RANK_KEYS)[number];

export const RANK_LABELS: Record<Rank, string> = {
  D: '入門',
  C: '積み上げ中',
  B: '仕組み化',
  A: '無人化',
  S: '自律',
};

export const TOOL_KEYS = ['cc', 'codex', 'cursor', 'gemini', 'copilot', 'other'] as const;
export type ToolKey = (typeof TOOL_KEYS)[number];

export const TOOL_NAMES: Record<ToolKey, string> = {
  cc: 'Claude Code',
  codex: 'Codex',
  cursor: 'Cursor',
  gemini: 'Gemini CLI',
  copilot: 'Copilot CLI',
  other: 'AI',
};

/** レーダーの軸名（上から時計回り）。v の並びと対応する。 */
export const AXES = ['文脈設計', '積み上げ', '外部接続', 'ハーネス', '無人化', '協調'];

/** チップに出す4項目（v のインデックス）。 */
const CHIP_AXES: { label: string; index: number }[] = [
  { label: '文脈設計', index: 0 },
  { label: '積み上げ', index: 1 },
  { label: 'ハーネス', index: 3 },
  { label: '無人化', index: 4 },
];

const CHIP_VALUE_LABELS = ['未着手', 'あり', '定着'];

/** 0〜1=未着手 / 2〜3=あり / 4〜5=定着 */
export function chipValue(v: number): string {
  if (v <= 1) return CHIP_VALUE_LABELS[0];
  if (v <= 3) return CHIP_VALUE_LABELS[1];
  return CHIP_VALUE_LABELS[2];
}

/** 1〜2=D / 3〜4=C / 5〜6=B / 7=A / 8=S */
export function rankFromLevel(level: number): Rank {
  if (level <= 2) return 'D';
  if (level <= 4) return 'C';
  if (level <= 6) return 'B';
  if (level === 7) return 'A';
  return 'S';
}

/* ============================================================
   フォントサブセット用の文字集合
   カードに出得る文字は全てテーブル由来で静的に決まるので、
   リクエストごとではなく固定の集合を使う（Cache API のヒット率が上がる）。
   ============================================================ */
const FONT_TEXT_SOURCES: string[] = [
  BRAND_TITLE,
  REPO_LABEL,
  'エンジニアランク',
  'レベル',
  '/ 8',
  '判定日 ・ 判定ツール ・ ',
  HASHTAG,
  CTA_TEXT,
  '0123456789-',
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  ...LEVELS.flatMap((l) => [String(l.n), l.en, l.ja, l.summary]),
  ...RANK_KEYS,
  ...Object.values(RANK_LABELS),
  ...Object.values(TOOL_NAMES),
  ...AXES,
  ...CHIP_AXES.map((c) => c.label),
  ...CHIP_VALUE_LABELS,
];

export const FONT_TEXT = Array.from(new Set(Array.from(FONT_TEXT_SOURCES.join(''))))
  .sort()
  .join('');

/* ============================================================
   クエリ検証
   ============================================================ */
export type CardParams = {
  level: number;
  rank: Rank;
  values: number[];
  tool: ToolKey;
  date: string;
  partial: boolean;
};

export type ParseResult =
  | { ok: true; params: CardParams }
  | { ok: false; message: string };

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

function isValidDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function parseParams(sp: URLSearchParams): ParseResult {
  const rawLevel = sp.get('l');
  if (rawLevel === null || rawLevel === '') {
    return { ok: false, message: 'l（レベル）は必須です。1〜8 の整数を指定してください。' };
  }
  if (!/^\d+$/.test(rawLevel)) {
    return { ok: false, message: `l は 1〜8 の整数で指定してください（受け取った値: ${rawLevel}）。` };
  }
  const level = Number(rawLevel);
  if (level < 1 || level > 8) {
    return { ok: false, message: `l は 1〜8 の範囲で指定してください（受け取った値: ${rawLevel}）。` };
  }

  const rawRank = sp.get('rk');
  let rank: Rank;
  if (rawRank === null || rawRank === '') {
    rank = rankFromLevel(level);
  } else if ((RANK_KEYS as readonly string[]).includes(rawRank)) {
    rank = rawRank as Rank;
  } else {
    return { ok: false, message: `rk は D / C / B / A / S のいずれかです（受け取った値: ${rawRank}）。` };
  }

  const rawValues = sp.get('v');
  if (rawValues === null || rawValues === '') {
    return {
      ok: false,
      message: 'v（レーダー値）は必須です。0〜5 の整数6つをカンマ区切りで指定してください（例: v=5,5,4,4,4,2）。',
    };
  }
  const parts = rawValues.split(',');
  if (parts.length !== 6) {
    return {
      ok: false,
      message: `v は 0〜5 の整数6つ（文脈設計,積み上げ,外部接続,ハーネス,無人化,協調）です（受け取った値: ${rawValues}・要素数 ${parts.length}）。`,
    };
  }
  const values: number[] = [];
  for (const part of parts) {
    const t = part.trim();
    if (!/^\d+$/.test(t)) {
      return { ok: false, message: `v の各要素は 0〜5 の整数です（受け取った値: ${rawValues}）。` };
    }
    const n = Number(t);
    if (n < 0 || n > 5) {
      return { ok: false, message: `v の各要素は 0〜5 の範囲です（受け取った値: ${rawValues}）。` };
    }
    values.push(n);
  }

  const rawTool = sp.get('t');
  let tool: ToolKey;
  if (rawTool === null || rawTool === '') {
    tool = 'other';
  } else if ((TOOL_KEYS as readonly string[]).includes(rawTool)) {
    tool = rawTool as ToolKey;
  } else {
    return {
      ok: false,
      message: `t は cc / codex / cursor / gemini / copilot / other のいずれかです（受け取った値: ${rawTool}）。`,
    };
  }

  const rawDate = sp.get('d');
  let date: string;
  if (rawDate === null || rawDate === '') {
    date = todayUtc();
  } else if (isValidDate(rawDate)) {
    date = rawDate;
  } else {
    return { ok: false, message: `d は YYYY-MM-DD 形式の日付です（受け取った値: ${rawDate}）。` };
  }

  const rawPartial = sp.get('p');
  let partial: boolean;
  if (rawPartial === null || rawPartial === '') {
    partial = false;
  } else if (rawPartial === '0' || rawPartial === '1') {
    partial = rawPartial === '1';
  } else {
    return { ok: false, message: `p は 0 か 1 です（受け取った値: ${rawPartial}）。` };
  }

  return { ok: true, params: { level, rank, values, tool, date, partial } };
}

export function levelOf(level: number): Level {
  return LEVELS[level - 1];
}

/* ============================================================
   図形（レーダーと進捗リング）

   同じ SVG を、HTML ページではインライン SVG、PNG では base64 data URI の <img> として埋める。
   satori はインライン SVG をどのみち data URI 画像へ変換するので、PNG 側は最初から <img> で渡し、
   HTML パーサの自己終了タグの扱いに左右されないようにする。
   SVG の中に文字は置かない（軸名などは div のテキストとして描く）。
   ============================================================ */
export type SvgMode = 'inline' | 'img';

const num = (x: number): string => String(Math.round(x * 100) / 100);

function embedSvg(
  svg: string,
  width: number,
  height: number,
  alt: string,
  mode: SvgMode,
): string {
  if (mode === 'inline') {
    return svg.replace('<svg ', `<svg role="img" aria-label="${escapeHtml(alt)}" `);
  }
  const src = `data:image/svg+xml;base64,${btoa(svg)}`;
  return `<img src="${src}" width="${width}" height="${height}" alt="${escapeHtml(alt)}" style="width:${width}px;height:${height}px"/>`;
}

/** 六角形レーダー 400x400。中心 (200,200)・1目盛 30px・最大半径 150px。 */
function radarFigure(values: number[], mode: SvgMode): string {
  const cx = 200;
  const cy = 200;
  const unit = 30;
  const angle = (i: number): number => ((-90 + i * 60) * Math.PI) / 180;
  const point = (i: number, r: number): [number, number] => [
    cx + r * Math.cos(angle(i)),
    cy + r * Math.sin(angle(i)),
  ];
  const polygon = (r: number): string =>
    [0, 1, 2, 3, 4, 5].map((i) => point(i, r).map(num).join(',')).join(' ');

  const grid = [1, 2, 3, 4, 5]
    .map(
      (step) =>
        `<polygon points="${polygon(unit * step)}" fill="none" stroke="${BORDER_LIGHT}" stroke-width="1"/>`,
    )
    .join('');

  const axes = [0, 1, 2, 3, 4, 5]
    .map((i) => {
      const [x, y] = point(i, unit * 5);
      return `<line x1="${cx}" y1="${cy}" x2="${num(x)}" y2="${num(y)}" stroke="${BORDER}" stroke-width="1"/>`;
    })
    .join('');

  const vertices = values.map((v, i) => point(i, unit * v));
  const shape = `<polygon points="${vertices.map((p) => p.map(num).join(',')).join(' ')}" fill="${NAVY}" fill-opacity="0.22" stroke="${NAVY}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const dots = vertices
    .map(([x, y]) => `<circle cx="${num(x)}" cy="${num(y)}" r="5" fill="${NAVY}"/>`)
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">${grid}${axes}${shape}${dots}</svg>`;
  const alt = AXES.map((name, i) => `${name}${values[i]}`).join(' ');
  return embedSvg(svg, 400, 400, `6軸レーダー ${alt}`, mode);
}

/** 進捗リング 270x270。8分割・到達分 navy・部分は半分 navy・残り薄ボーダー。 */
function ringFigure(level: number, partial: boolean, mode: SvgMode): string {
  const cx = 135;
  const cy = 135;
  const r = 120;
  const stroke = 30;
  const gap = 4;

  const at = (deg: number): [number, number] => {
    const rad = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };
  const arc = (from: number, to: number, color: string): string => {
    const [x1, y1] = at(from);
    const [x2, y2] = at(to);
    const large = to - from > 180 ? 1 : 0;
    return `<path d="M ${num(x1)} ${num(y1)} A ${r} ${r} 0 ${large} 1 ${num(x2)} ${num(y2)}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="butt"/>`;
  };

  const segments: string[] = [];
  for (let i = 0; i < 8; i++) {
    const start = -90 + i * 45 + gap;
    const end = -90 + (i + 1) * 45 - gap;
    const mid = (start + end) / 2;
    if (i < level) {
      segments.push(arc(start, end, NAVY));
    } else if (partial && i === level) {
      segments.push(arc(start, mid, NAVY));
      segments.push(arc(mid, end, BORDER_LIGHT));
    } else {
      segments.push(arc(start, end, BORDER_LIGHT));
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="270" height="270" viewBox="0 0 270 270">${segments.join('')}</svg>`;
  return embedSvg(svg, 270, 270, `進捗リング レベル ${level} / 8`, mode);
}

/* ============================================================
   カードのマークアップ
   ============================================================ */
export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const css = (decls: Record<string, string>): string =>
  Object.entries(decls)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');

/**
 * div の箱。satori は「子を持つ全ての div」に明示的な display:flex を要求するため
 * （workers-og の HTML パーサは子をテキスト1つでも必ず配列にするので、実質は例外なし）、
 * ここで必ず display:flex を先頭に置く。
 * ブラウザ側でも、これらは全て flex アイテムか絶対配置＝ブロック化済みの箱なので見た目は変わらない。
 */
const box = (decls: Record<string, string>, inner: string): string =>
  `<div style="${css({ display: 'flex', ...decls })}">${inner}</div>`;

/** テキストを1つだけ持つ箱。タグとテキストを混ぜない（satori が嫌う）。 */
const textBox = (decls: Record<string, string>, text: string): string =>
  box(decls, escapeHtml(text));

/** チップ 1枚。200x60・内側 padding 10px 14px（10+18+22+10 = 60 で高さが閉じる）。 */
function chip(label: string, value: string, marginLeft: number): string {
  return box(
    {
      'flex-direction': 'column',
      width: '200px',
      height: '60px',
      'box-sizing': 'border-box',
      'background-color': CHIP_BG,
      'border-radius': '10px',
      padding: '10px 14px',
      ...(marginLeft ? { 'margin-left': `${marginLeft}px` } : {}),
    },
    textBox({ 'font-size': '14px', color: SUB, 'line-height': '18px' }, label) +
      textBox(
        {
          'font-size': '18px',
          'font-weight': '700',
          color: NAVY,
          'line-height': '22px',
        },
        value,
      ),
  );
}

/**
 * レーダー軸名の位置（カード座標）。
 * レーダーの中心は (670, 318)・半径 150。軸名はその外側 28px（＝半径 178）に置く。
 * 上下は中央揃え、右側は左端を、左側は右端をその点に合わせる（頂点の丸と重ねない）。
 * 幅は 90px 固定（18px の全角4文字 = 72px が折り返さない最小限の余裕）。
 */
const AXIS_LABEL_W = 90;
const AXIS_LABEL_POS: { left: number; top: number; align: string }[] = [
  { left: 625, top: 114, align: 'center' }, // 文脈設計（上）
  { left: 824, top: 216, align: 'flex-start' }, // 積み上げ（右上）
  { left: 824, top: 394, align: 'flex-start' }, // 外部接続（右下）
  { left: 625, top: 496, align: 'center' }, // ハーネス（下）
  { left: 426, top: 394, align: 'flex-end' }, // 無人化（左下）
  { left: 426, top: 216, align: 'flex-end' }, // 協調（左上）
];

/**
 * カード本体（1200x630）のマークアップ。
 * フォント指定と図形の埋め込み方だけを差し替えて、HTML ページと PNG の両方で使う。
 * svgMode の既定は 'img'（satori 向け）。HTML ページは 'inline' を渡す。
 */
export function cardMarkup(
  p: CardParams,
  fontStack: string,
  svgMode: SvgMode = 'img',
): string {
  const lv = levelOf(p.level);

  // 左上: ブランド（タイトルと URL はそれぞれ座標で置く）
  const brandTitle = textBox(
    {
      position: 'absolute',
      left: '40px',
      top: '34px',
      width: '800px',
      'font-size': '28px',
      'font-weight': '700',
      color: NAVY,
      'line-height': '36px',
    },
    BRAND_TITLE,
  );
  const brandUrl = textBox(
    {
      position: 'absolute',
      left: '40px',
      top: '72px',
      width: '600px',
      'font-size': '16px',
      color: NOTE,
      'line-height': '22px',
    },
    REPO_LABEL,
  );

  // 右上: ランクバッジ 250x130
  const badge = box(
    {
      position: 'absolute',
      right: '40px',
      top: '30px',
      width: '250px',
      height: '130px',
      'box-sizing': 'border-box',
      'flex-direction': 'column',
      'align-items': 'center',
      'justify-content': 'center',
      'background-color': NAVY_BG,
      'border-radius': '16px',
    },
    textBox(
      { 'font-size': '14px', color: SUB, 'line-height': '20px' },
      'エンジニアランク',
    ) +
      textBox(
        { 'font-size': '72px', 'font-weight': '800', color: NAVY, 'line-height': '72px' },
        p.rank,
      ) +
      textBox(
        { 'font-size': '22px', 'font-weight': '700', color: NAVY, 'line-height': '30px' },
        RANK_LABELS[p.rank],
      ),
  );

  // 左: レベル（数字・英名・和名・一言サマリ）
  const levelNum = textBox(
    {
      position: 'absolute',
      left: '40px',
      top: '112px',
      width: '460px',
      'font-size': '108px',
      'font-weight': '800',
      color: NAVY,
      'letter-spacing': '-4px',
      'line-height': '108px',
    },
    `レベル ${p.level}`,
  );
  const levelEn = textBox(
    {
      position: 'absolute',
      left: '40px',
      top: '232px',
      width: '420px',
      'font-size': '30px',
      'font-weight': '700',
      color: TEXT,
      'line-height': '38px',
    },
    lv.en,
  );
  const levelJa = textBox(
    {
      position: 'absolute',
      left: '40px',
      top: '272px',
      width: '420px',
      'font-size': '18px',
      color: SUB,
      'line-height': '26px',
    },
    lv.ja,
  );
  const levelSummary = textBox(
    {
      position: 'absolute',
      left: '40px',
      top: '302px',
      width: '420px',
      'font-size': '18px',
      color: TEXT,
      'line-height': '26px',
    },
    lv.summary,
  );

  // 左: チップ 2x2（200x60・横 gap 12・縦 gap 10）
  const chipRow = (a: number, b: number, marginTop: number): string =>
    box(
      { 'flex-direction': 'row', ...(marginTop ? { 'margin-top': `${marginTop}px` } : {}) },
      chip(CHIP_AXES[a].label, chipValue(p.values[CHIP_AXES[a].index]), 0) +
        chip(CHIP_AXES[b].label, chipValue(p.values[CHIP_AXES[b].index]), 12),
    );
  const chips = box(
    { position: 'absolute', left: '40px', top: '360px', 'flex-direction': 'column' },
    chipRow(0, 1, 0) + chipRow(2, 3, 10),
  );

  // 中央: レーダー 400x400（中心 670,318・半径 150）
  const radar = box(
    {
      position: 'absolute',
      left: '470px',
      top: '118px',
      width: '400px',
      height: '400px',
    },
    radarFigure(p.values, svgMode),
  );
  // 軸名はカード座標で置く（レーダー枠からはみ出すため）。
  // satori は z-index を無視するので、重ね順は記述順＝レーダーの後で決める。
  const axisLabels = AXES.map((name, i) =>
    textBox(
      {
        position: 'absolute',
        left: `${AXIS_LABEL_POS[i].left}px`,
        top: `${AXIS_LABEL_POS[i].top}px`,
        width: `${AXIS_LABEL_W}px`,
        height: '26px',
        'align-items': 'center',
        'justify-content': AXIS_LABEL_POS[i].align,
        'font-size': '18px',
        'font-weight': '700',
        color: TEXT,
      },
      name,
    ),
  ).join('');

  // 右: 進捗リング 270x270
  const ring = box(
    {
      position: 'absolute',
      right: '40px',
      top: '200px',
      width: '270px',
      height: '270px',
    },
    box(
      { position: 'absolute', left: '0px', top: '0px', width: '270px', height: '270px' },
      ringFigure(p.level, p.partial, svgMode),
    ) +
      box(
        {
          position: 'absolute',
          left: '0px',
          top: '0px',
          width: '270px',
          height: '270px',
          'flex-direction': 'column',
          'align-items': 'center',
          'justify-content': 'center',
        },
        textBox(
          { 'font-size': '120px', 'font-weight': '800', color: NAVY, 'line-height': '120px' },
          String(p.level),
        ) +
          textBox(
            { 'font-size': '20px', color: NOTE, 'line-height': '26px', 'margin-top': '4px' },
            '/ 8',
          ),
      ),
  );

  // 左下: CTA 帯
  const cta = textBox(
    {
      position: 'absolute',
      left: '40px',
      top: '504px',
      'background-color': NAVY,
      color: WHITE,
      'border-radius': '10px',
      padding: '14px 26px',
      'font-size': '18px',
      'font-weight': '700',
      'line-height': '26px',
    },
    CTA_TEXT,
  );

  // 最下部: 判定日・ツール
  const foot = textBox(
    {
      position: 'absolute',
      left: '40px',
      top: '588px',
      'font-size': '14px',
      color: FOOT,
      'line-height': '20px',
    },
    `判定日 ${p.date} ・ 判定ツール ${TOOL_NAMES[p.tool]} ・ ${HASHTAG}`,
  );

  return box(
    {
      position: 'relative',
      width: '1200px',
      height: '630px',
      'box-sizing': 'border-box',
      'background-color': WHITE,
      'border-width': '1px',
      'border-style': 'solid',
      'border-color': BORDER,
      'border-radius': '16px',
      'font-family': fontStack,
      color: TEXT,
      overflow: 'hidden',
    },
    brandTitle +
      brandUrl +
      badge +
      levelNum +
      levelEn +
      levelJa +
      levelSummary +
      chips +
      radar +
      axisLabels +
      ring +
      cta +
      foot,
  );
}

/* ============================================================
   結果ページ（/r）
   ============================================================ */
const COMMANDS = [
  'claude "$(curl -sL https://raw.githubusercontent.com/myucakhr/agentic-level-check/main/PROMPT.md)"',
  'codex "$(curl -sL https://raw.githubusercontent.com/myucakhr/agentic-level-check/main/PROMPT.md)"',
];

const SOURCE_URL = 'https://www.bassimeledath.com/blog/levels-of-agentic-engineering';

export function pageHtml(p: CardParams, selfUrl: string, imageUrl: string): string {
  const lv = levelOf(p.level);
  const title = `Agentic Engineering レベル ${p.level} — ${lv.en}`;
  const description = `${lv.summary}。${CTA_TEXT}`;
  const e = escapeHtml;

  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${e(selfUrl)}">
<meta property="og:image" content="${e(imageUrl)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="${e(X_ACCOUNT)}">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: ${FONT_STACK_HTML};
    background: ${CHIP_BG};
    color: ${TEXT};
    line-height: 1.7;
    -webkit-font-smoothing: antialiased;
    padding: 40px 16px 64px;
  }
  .wrap { max-width: 1200px; margin: 0 auto; }
  .card-scroll { overflow-x: auto; }
  h2 { font-size: 22px; color: ${NAVY}; margin: 48px 0 12px; }
  p { font-size: 15px; color: ${SUB}; }
  pre {
    background: ${WHITE};
    border: 1px solid ${BORDER};
    border-radius: 10px;
    padding: 16px 18px;
    margin-top: 12px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 13px;
    line-height: 1.6;
    color: ${TEXT};
    overflow-x: auto;
  }
  .repo { display: inline-block; margin-top: 24px; font-size: 15px; color: ${NAVY}; }
  footer {
    margin-top: 48px;
    padding-top: 20px;
    border-top: 1px solid ${BORDER};
    font-size: 13px;
    color: ${NOTE};
    line-height: 1.9;
  }
  footer a { color: ${NAVY}; }
</style>
</head>
<body>
<div class="wrap">

  <div class="card-scroll">
${cardMarkup(p, FONT_STACK_HTML, 'inline')}
  </div>

  <h2>${e(CTA_TEXT)}</h2>
  <p>ターミナルで次のどちらかを実行すると、同じ診断が自分の環境で走ります。</p>
${COMMANDS.map((c) => `  <pre>${e(c)}</pre>`).join('\n')}

  <a class="repo" href="${e(REPO_URL)}">${e(REPO_LABEL)}</a>

  <footer>
    枠組みの出典：Bassim Eledath "The 8 Levels of Agentic Engineering"（2026-03-10） <a href="${e(SOURCE_URL)}">${e(SOURCE_URL)}</a><br>
    診断プロンプト：${e(X_ACCOUNT)} <a href="${e(REPO_URL)}">${e(REPO_URL)}</a><br>
    この診断は非公式のもので、原典の著者とは関係ありません。
  </footer>

</div>
</body>
</html>
`;
}
