/**
 * agentic-level-check — 診断結果を URL だけで共有するための Worker。
 *
 *   GET /          → リポジトリへ 302
 *   GET /r         → OGP 付きの結果ページ
 *   GET /card.png  → 1200x630 のカード画像
 *
 * 保存しない・ログを取らない。判定値は全てクエリに乗っている。
 */
import { ImageResponse } from 'workers-og';
import {
  FONT_STACK_PNG,
  FONT_TEXT,
  REPO_URL,
  cardMarkup,
  pageHtml,
  parseParams,
} from './card';
import { type OgFont, loadFonts } from './fonts';

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;
const SHARE_CACHE = 'public, max-age=86400';

function textResponse(body: string, status: number): Response {
  return new Response(body, {
    status,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

export default {
  async fetch(request: Request, _env: unknown, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/') {
      return Response.redirect(REPO_URL, 302);
    }

    if (url.pathname === '/r') {
      const parsed = parseParams(url.searchParams);
      if (!parsed.ok) return textResponse(parsed.message, 400);

      const selfUrl = `${url.origin}/r${url.search}`;
      const imageUrl = `${url.origin}/card.png${url.search}`;
      return new Response(pageHtml(parsed.params, selfUrl, imageUrl), {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': SHARE_CACHE,
        },
      });
    }

    if (url.pathname === '/card.png') {
      const parsed = parseParams(url.searchParams);
      if (!parsed.ok) return textResponse(parsed.message, 400);

      let fonts: OgFont[];
      try {
        fonts = await loadFonts(FONT_TEXT, ctx);
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        return textResponse(`日本語フォントを用意できなかったため画像を生成できません。\n${reason}`, 500);
      }

      // format は指定しない（workers-og の既定が PNG）
      let image: Response;
      try {
        image = new ImageResponse(cardMarkup(parsed.params, FONT_STACK_PNG, 'img'), {
          width: CARD_WIDTH,
          height: CARD_HEIGHT,
          fonts,
        });
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        return textResponse(`カード画像の生成に失敗しました。\n${reason}`, 500);
      }

      return new Response(image.body, {
        status: image.status,
        headers: {
          'content-type': 'image/png',
          'cache-control': SHARE_CACHE,
        },
      });
    }

    return textResponse('Not Found', 404);
  },
} satisfies ExportedHandler;
