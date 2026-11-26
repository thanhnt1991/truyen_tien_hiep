CREATE TABLE IF NOT EXISTS book_view_batches (
  batch_id TEXT PRIMARY KEY,
  book_id INTEGER NOT NULL,
  event_count INTEGER NOT NULL CHECK (event_count BETWEEN 1 AND 50),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_book_view_batches_created_at ON book_view_batches(created_at);
