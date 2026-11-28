-- Evidence is append-only: edits append a superseding record, removals append a tombstone.
-- Rows may only be deleted as part of whole-account deletion (cascade from "User").
CREATE OR REPLACE FUNCTION evidence_no_update() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Evidence rows are append-only';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER evidence_append_only
BEFORE UPDATE ON "Evidence"
FOR EACH ROW EXECUTE FUNCTION evidence_no_update();
