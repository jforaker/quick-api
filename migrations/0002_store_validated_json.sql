-- The request handler validates JSON. SQLite's json_valid also limits nesting depth.
CREATE TABLE objects_next (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL
) WITHOUT ROWID;

INSERT INTO objects_next (id, payload)
SELECT id, payload FROM objects;

DROP TABLE objects;
ALTER TABLE objects_next RENAME TO objects;
