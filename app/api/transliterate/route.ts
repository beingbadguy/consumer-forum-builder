import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const text = searchParams.get('text');
  const numParam = parseInt(searchParams.get('num') || '6', 10);
  const num = Number.isFinite(numParam) ? Math.min(Math.max(numParam, 1), 10) : 6;

  if (!text) {
    return NextResponse.json({ result: '', suggestions: [] });
  }

  try {
    const url = `https://inputtools.google.com/request?text=${encodeURIComponent(
      text
    )}&itc=hi-t-i0-und&num=${num}&cp=0&cs=1&ie=utf-8&oe=utf-8`;

    const res = await fetch(url, { cache: 'force-cache' });
    if (res.ok) {
      const data = await res.json();
      if (
        Array.isArray(data) &&
        data[0] === 'SUCCESS' &&
        Array.isArray(data[1]) &&
        data[1][0] &&
        Array.isArray(data[1][0][1]) &&
        data[1][0][1].length > 0
      ) {
        const suggestions: string[] = data[1][0][1].filter(
          (item: unknown): item is string => typeof item === 'string' && item.trim().length > 0
        );
        return NextResponse.json({
          result: suggestions[0] || text,
          suggestions,
        });
      }
    }
  } catch (err) {
    console.warn('Transliteration proxy error:', err);
  }

  return NextResponse.json({ result: text, suggestions: [] });
}
