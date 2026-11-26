CREATE TABLE IF NOT EXISTS public.book_view_batches (
  batch_id UUID PRIMARY KEY,
  book_id INTEGER NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  event_count INTEGER NOT NULL CHECK (event_count BETWEEN 1 AND 50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_book_view_batches_created_at ON public.book_view_batches(created_at);

CREATE OR REPLACE FUNCTION public.record_book_view_batch(
  target_book_id INTEGER, request_batch_id UUID, event_count INTEGER
) RETURNS BIGINT
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE next_count BIGINT;
BEGIN
  IF event_count NOT BETWEEN 1 AND 50 THEN
    RAISE EXCEPTION 'Invalid event count';
  END IF;
  INSERT INTO public.book_view_batches(batch_id, book_id, event_count)
  VALUES (request_batch_id, target_book_id, event_count)
  ON CONFLICT (batch_id) DO NOTHING;
  IF FOUND THEN
    UPDATE public.books
    SET view_count = COALESCE(view_count, 0) + event_count
    WHERE id = target_book_id
    RETURNING view_count INTO next_count;
  ELSE
    SELECT view_count INTO next_count FROM public.books WHERE id = target_book_id;
  END IF;
  RETURN next_count;
END;
$$;
REVOKE ALL ON FUNCTION public.record_book_view_batch(INTEGER, UUID, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_book_view_batch(INTEGER, UUID, INTEGER) TO anon, authenticated;
