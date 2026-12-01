-- Portable identity: google_sub is the join key for any future host or auth provider.
CREATE TABLE users (
  google_sub TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL,
  name TEXT,
  picture TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY NOT NULL,
  google_sub TEXT NOT NULL REFERENCES users(google_sub) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX sessions_google_sub ON sessions(google_sub);
CREATE INDEX sessions_expires_at ON sessions(expires_at);

CREATE TABLE progress (
  google_sub TEXT PRIMARY KEY NOT NULL REFERENCES users(google_sub) ON DELETE CASCADE,
  payload TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
