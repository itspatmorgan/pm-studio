-- Passes let someone in particular call functions that aren't open to everyone, and spending keeps those under a cap.
CREATE TABLE passes (
  token TEXT PRIMARY KEY,
  prototype TEXT NOT NULL,
  name TEXT NOT NULL,
  -- How many uses it gives. A function's own perPass says how many calls each use is worth.
  uses INTEGER NOT NULL,
  is_off INTEGER NOT NULL DEFAULT 0,
  made_at INTEGER NOT NULL
);
CREATE TABLE pass_calls (
  token TEXT NOT NULL,
  function TEXT NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (token, function)
);
CREATE TABLE spending (
  site TEXT NOT NULL,
  month TEXT NOT NULL,
  cents INTEGER NOT NULL,
  PRIMARY KEY (site, month)
);
-- Whose pass saved a file, so only that one can replace it.
ALTER TABLE saved ADD COLUMN saved_by TEXT NOT NULL DEFAULT '';
