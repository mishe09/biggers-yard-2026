-- Run after your existing physical ticket inventory and registration SQL.
-- Verify the serial AND secret code before sending a guest invitation.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE OR REPLACE FUNCTION public.by_validate_physical_code(p_serial text, p_code text)
RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.by_physical_inventory
    WHERE serial = upper(trim(p_serial))
      AND event_code = 'christmas-2026'
      AND state = 'available'
      AND validation_hash = encode(digest(upper(trim(p_code)), 'sha256'), 'hex')
  );
$$;
REVOKE ALL ON FUNCTION public.by_validate_physical_code(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.by_validate_physical_code(text, text) TO service_role;
