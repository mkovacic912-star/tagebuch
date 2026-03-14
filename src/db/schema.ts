export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS entries (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  mood TEXT,
  mode TEXT,
  text TEXT NOT NULL,
  drawing TEXT,
  entities TEXT,
  patterns TEXT,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reflections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entryId TEXT NOT NULL,
  question TEXT NOT NULL,
  questionType TEXT NOT NULL,
  answer TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trigger_terms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  term TEXT NOT NULL,
  category TEXT NOT NULL,
  weight INTEGER NOT NULL DEFAULT 1,
  ageGroup TEXT NOT NULL DEFAULT 'all',
  language TEXT NOT NULL DEFAULT 'de',
  source TEXT NOT NULL DEFAULT 'custom',
  isPhrase INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_entries_date ON entries(date);
CREATE INDEX IF NOT EXISTS idx_trigger_terms_term ON trigger_terms(term);
`;