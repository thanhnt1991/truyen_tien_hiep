import { NextResponse } from 'next/server';
import { executeD1Batch, getNewBookPublicId, isNewBookIdentifier } from '@/lib/d1';

const BOT_USER_AGENT_PATTERN = /bot|crawl|spider|slurp|facebookexternalhit|preview|monitor|uptime|vercel|headless/i;

export async function POST(request: Request, { params }: { params: { bookId: string } }) {
  const userAgent = request.headers.get('user-agent') || '';
  if (BOT_USER_AGENT_PATTERN.test(userAgent)) return NextResponse.json({ skipped: true });

  let payload: { batchId?: unknown; count?: unknown };
  try { payload = await request.json(); }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }
  const batchId = payload.batchId;
  const count = payload.count;
  if (typeof batchId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(batchId) ||
      !Number.isInteger(count) || (count as number) < 1 || (count as number) > 50) {
    return NextResponse.json({ error: 'Invalid batch' }, { status: 400 });
  }

  if (isNewBookIdentifier(params.bookId)) {
    const publicId = getNewBookPublicId(params.bookId);
    if (!publicId) return NextResponse.json({ error: 'Invalid book id' }, { status: 400 });
    try {
      // D1 batch executes in one transaction; changes() reflects the preceding INSERT.
      const results = await executeD1Batch<{ view_count: number }>([
        { sql: 'INSERT OR IGNORE INTO book_view_batches (batch_id, book_id, event_count) SELECT ?, id, ? FROM books WHERE public_id = ?', params: [batchId, count as number, publicId] },
        { sql: 'UPDATE books SET view_count = COALESCE(view_count, 0) + ?, updated_at = CURRENT_TIMESTAMP WHERE public_id = ? AND changes() = 1 RETURNING view_count', params: [count as number, publicId] },
      ]);
      return NextResponse.json({ recorded: !!results[1]?.[0], viewCount: results[1]?.[0]?.view_count });
    } catch (error) {
      console.error('Could not record D1 book view batch:', error);
      return NextResponse.json({ error: 'Could not record view' }, { status: 502 });
    }
  }

  const bookId = Number(params.bookId);
  if (!Number.isInteger(bookId) || bookId <= 0) return NextResponse.json({ error: 'Invalid book id' }, { status: 400 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ error: 'Missing Supabase config' }, { status: 500 });
  try {
    const response = await fetch(`${url}/rest/v1/rpc/record_book_view_batch`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ target_book_id: bookId, request_batch_id: batchId, event_count: count }),
      cache: 'no-store',
    });
    if (!response.ok) return NextResponse.json({ error: 'Could not record view' }, { status: 502 });
    return NextResponse.json({ viewCount: await response.json() });
  } catch {
    return NextResponse.json({ error: 'Could not record view' }, { status: 502 });
  }
}
