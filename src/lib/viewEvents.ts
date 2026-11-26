'use client';

type ViewBatch = { bookId: string; batchId: string; count: number; createdAt: number };
const STORAGE_KEY = 'tien-hiep-lau:pending-view-events';
const MAX_EVENTS = 50;
const FLUSH_AFTER_MS = 60 * 60 * 1000;
let installed = false;
let sending = false;
let retryAfter = 0;
let writableBatchId: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

function readBatches(): ViewBatch[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(data) ? data.filter((batch): batch is ViewBatch =>
      typeof batch?.bookId === 'string' && typeof batch?.batchId === 'string' &&
      Number.isInteger(batch?.count) && batch.count > 0 && batch.count <= MAX_EVENTS &&
      typeof batch?.createdAt === 'number') : [];
  } catch { return []; }
}

function saveBatches(batches: ViewBatch[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(batches)); } catch { /* Storage unavailable. */ }
}

function scheduleFlush() {
  if (timer) clearTimeout(timer);
  const batches = readBatches();
  if (batches.length) {
    const delay = Math.max(0, retryAfter - Date.now(), Math.min(...batches.map(batch => batch.createdAt + FLUSH_AFTER_MS - Date.now())));
    timer = setTimeout(() => void flushViewEvents(), delay);
  }
}

export async function flushViewEvents() {
  if (sending) return;
  sending = true;
  writableBatchId = null;
  let failed = false;
  try {
    for (const batch of readBatches()) {
      try {
        const response = await fetch(`/api/books/${encodeURIComponent(batch.bookId)}/views`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ batchId: batch.batchId, count: batch.count }), keepalive: true,
        });
        if (!response.ok) { failed = true; continue; }
        saveBatches(readBatches().filter(item => item.batchId !== batch.batchId));
      } catch { failed = true; }
    }
  } finally {
    sending = false;
    retryAfter = failed ? Date.now() + 5 * 60 * 1000 : 0;
    scheduleFlush();
  }
}

function sendOnHide() {
  if (document.visibilityState !== 'hidden') return;
  // keepalive allows the request to finish during navigation; unacknowledged
  // batches remain on disk and are safe to retry because the server deduplicates.
  void flushViewEvents();
}

export function startViewEventQueue() {
  if (installed) return;
  installed = true;
  document.addEventListener('visibilitychange', sendOnHide);
  window.addEventListener('online', () => void flushViewEvents());
  if (readBatches().some(batch => Date.now() - batch.createdAt >= FLUSH_AFTER_MS)) {
    void flushViewEvents();
  } else scheduleFlush();
}

export function recordChapterOpen(bookId: number | string) {
  startViewEventQueue();
  const id = String(bookId);
  const batches = readBatches();
  const pending = batches.find(batch => batch.batchId === writableBatchId && batch.bookId === id && batch.count < MAX_EVENTS);
  if (pending) pending.count += 1;
  else {
    const batchId = crypto.randomUUID();
    batches.push({ bookId: id, batchId, count: 1, createdAt: Date.now() });
    writableBatchId = batchId;
  }
  saveBatches(batches);
  if (pending?.count === MAX_EVENTS) { writableBatchId = null; void flushViewEvents(); }
  else scheduleFlush();
}
