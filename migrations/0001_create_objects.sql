CREATE TABLE objects (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK (json_valid(payload))
) WITHOUT ROWID;
