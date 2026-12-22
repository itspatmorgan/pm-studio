-- What published functions save, and how often each was called today (site/worker.ts).
CREATE TABLE saved (
  site TEXT NOT NULL,
  prototype TEXT NOT NULL,
  path TEXT NOT NULL,
  content TEXT NOT NULL,
  saved_at INTEGER NOT NULL,
  PRIMARY KEY (site, prototype, path)
);
CREATE TABLE calls (
  day TEXT NOT NULL,
  function TEXT NOT NULL,
  -- A visitor, as a hash only that day's salt can make, or '' for everyone together.
  visitor TEXT NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (day, function, visitor)
);
CREATE TABLE salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL);
