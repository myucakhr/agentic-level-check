/**
 * agentic-level-check — 診断結果を URL だけで共有するための Worker。
 *
 *   GET /          → リポジトリへ 302
 *   GET /r         → OGP 付きの結果ページ
 *   GET /card.png  → 1200x630 のカード画像
 *
 * 保存しない・ログを取らない。判定値は全てクエリに乗っている。
 *
 * X のクローラーは結果 URL を初めて踏んだときにカード画像を取りに来るので、
 * 初回（キャッシュが空）の応答が遅いと投稿画面にカードが出ない。そのため
 *   - フォントはバンドルに同梱（実行時の Google Fonts 往復をゼロにする）
 *   - 生成した応答は Cache API に載せて 2 回目以降を即返す
 * の 2 段構えにしている。
 */
import { ImageResponse } from 'workers-og';
import { FONT_STACK_PNG, REPO_URL, cardMarkup, pageHtml, parseParams } from './card';
import { FONTS } from './fonts';

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;
const SHARE_CACHE = 'public, max-age=86400';

interface Env {
  CF_VERSION_METADATA: WorkerVersionMetadata;
}

function textResponse(body: string, status: number): Response {
  return new Response(body, {
    status,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

/**
 * デプロイのバージョン ID を取得する。
 * ローカルの古い設定などでバインディングが無い場合は 'dev' にフォールバックし、
 * 例外で落ちないようにする。
 */
function versionIdFrom(env: Env): string {
  try {
    return env.CF_VERSION_METADATA?.id ?? 'dev';
  } catch {
    return 'dev';
  }
}

/**
 * Cache API のキー。クエリまで含めた完全な URL に、デプロイの Version ID を
 * `_v` として付け加えたものを使う（判定値は全てクエリにあるので、URL が一致
 * すれば中身も一致するが、デプロイをまたいだキャッシュの使い回しは防ぐ）。
 */
function cacheKeyFor(url: URL, versionId: string): Request {
  const keyUrl = new URL(url.toString());
  keyUrl.searchParams.set('_v', versionId);
  return new Request(keyUrl.toString(), { method: 'GET' });
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/') {
      return Response.redirect(REPO_URL, 302);
    }

    if (url.pathname !== '/r' && url.pathname !== '/card.png') {
      return textResponse('Not Found', 404);
    }

    const versionId = versionIdFrom(env);
    const cache = caches.default;
    const key = cacheKeyFor(url, versionId);
    const hit = await cache.match(key);
    if (hit) return hit;

    const parsed = parseParams(url.searchParams);
    if (!parsed.ok) return textResponse(parsed.message, 400);

    if (url.pathname === '/r') {
      const selfUrl = `${url.origin}/r${url.search}`;
      const imageUrl = `${url.origin}/card.png${url.search}`;
      const response = new Response(pageHtml(parsed.params, selfUrl, imageUrl), {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': SHARE_CACHE,
        },
      });
      ctx.waitUntil(cache.put(key, response.clone()));
      return response;
    }

    // /card.png
    // format は指定しない（workers-og の既定が PNG）。
    // 描画は ImageResponse の中の ReadableStream で走るので、コンストラクタでは例外にならない。
    // ここで最後まで読み切ってから返し、失敗を 500 として捕まえられるようにする
    // （ついでにキャッシュへ入れられる形＝固定長のボディになる）。
    let png: ArrayBuffer;
    try {
      const image = new ImageResponse(cardMarkup(parsed.params, FONT_STACK_PNG, 'img'), {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        fonts: FONTS,
      });
      png = await image.arrayBuffer();
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      return textResponse(`カード画像の生成に失敗しました。\n${reason}`, 500);
    }

    const response = new Response(png, {
      headers: {
        'content-type': 'image/png',
        'cache-control': SHARE_CACHE,
      },
    });
    ctx.waitUntil(cache.put(key, response.clone()));
    return response;
  },
} satisfies ExportedHandler<Env>;
