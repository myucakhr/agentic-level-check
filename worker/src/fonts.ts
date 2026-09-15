/**
 * PNG 生成用の日本語フォント取得。
 *
 * Google Fonts の動的サブセット（css2 の text= パラメータ）を、woff2 を知らない旧 UA で
 * 叩いて TTF を受け取る。取得したものは Cache API に置いて次回以降の往復を省く。
 * 失敗したら例外を投げ、呼び出し側が 500 と理由を返す。
 */

const CSS_ENDPOINT = 'https://fonts.googleapis.com/css2';
const FAMILY_QUERY = 'family=Noto+Sans+JP:wght@400;700';

/** woff2 非対応の UA。これで叩くと TTF の URL が返る。 */
const LEGACY_UA = 'Mozilla/5.0 (Windows NT 6.1; WOW64; rv:20.0) Gecko/20100101 Firefox/20.0';

export type OgFont = {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 700;
  style: 'normal';
};

export class FontError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FontError';
  }
}

type Face = { weight: number; url: string };

function parseFaces(cssText: string): Face[] {
  const faces: Face[] = [];
  for (const block of cssText.split('@font-face').slice(1)) {
    const weight = /font-weight:\s*(\d+)/.exec(block)?.[1];
    const url = /src:\s*url\(\s*(['"]?)([^'")]+)\1\s*\)/.exec(block)?.[2];
    if (weight && url) faces.push({ weight: Number(weight), url });
  }
  return faces;
}

async function fetchCss(text: string, ctx: ExecutionContext): Promise<string> {
  const url = `${CSS_ENDPOINT}?${FAMILY_QUERY}&text=${encodeURIComponent(text)}`;
  const cache = caches.default;
  const key = new Request(url, { method: 'GET' });

  const hit = await cache.match(key);
  if (hit) return await hit.text();

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { 'user-agent': LEGACY_UA, accept: 'text/css,*/*;q=0.1' },
    });
  } catch (err) {
    throw new FontError(`Google Fonts の CSS に接続できませんでした: ${String(err)}`);
  }
  if (!res.ok) {
    throw new FontError(`Google Fonts の CSS 取得に失敗しました（HTTP ${res.status}）: ${url}`);
  }

  const body = await res.text();
  ctx.waitUntil(
    cache.put(
      key,
      new Response(body, {
        headers: {
          'content-type': 'text/css; charset=utf-8',
          'cache-control': 'public, max-age=86400',
        },
      }),
    ),
  );
  return body;
}

async function fetchFontFile(url: string, ctx: ExecutionContext): Promise<ArrayBuffer> {
  const cache = caches.default;
  const key = new Request(url, { method: 'GET' });

  const hit = await cache.match(key);
  if (hit) return await hit.arrayBuffer();

  let res: Response;
  try {
    res = await fetch(url, { headers: { 'user-agent': LEGACY_UA } });
  } catch (err) {
    throw new FontError(`フォント本体に接続できませんでした: ${String(err)}`);
  }
  if (!res.ok) {
    throw new FontError(`フォント本体の取得に失敗しました（HTTP ${res.status}）: ${url}`);
  }

  const data = await res.arrayBuffer();
  if (data.byteLength === 0) {
    throw new FontError(`フォント本体が空でした: ${url}`);
  }

  ctx.waitUntil(
    cache.put(
      key,
      new Response(data, {
        headers: {
          'content-type': 'font/ttf',
          'cache-control': 'public, max-age=31536000',
        },
      }),
    ),
  );
  return data;
}

/**
 * 指定した文字集合をカバーする Noto Sans JP（400 / 700）を返す。
 * @throws FontError 取得できなかったとき
 */
export async function loadFonts(text: string, ctx: ExecutionContext): Promise<OgFont[]> {
  const cssText = await fetchCss(text, ctx);
  const faces = parseFaces(cssText);
  if (faces.length === 0) {
    throw new FontError('Google Fonts の CSS から TTF の URL を取り出せませんでした。');
  }

  const fonts = await Promise.all(
    faces.map(async (face): Promise<OgFont> => {
      const data = await fetchFontFile(face.url, ctx);
      return {
        name: 'Noto Sans JP',
        data,
        weight: face.weight >= 700 ? 700 : 400,
        style: 'normal',
      };
    }),
  );

  if (!fonts.some((f) => f.weight === 400)) {
    throw new FontError('Noto Sans JP の regular（400）を取得できませんでした。');
  }
  return fonts;
}
