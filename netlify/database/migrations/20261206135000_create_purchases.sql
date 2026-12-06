-- Match existing purchase records without replacing or deleting any data.
CREATE TABLE IF NOT EXISTS purchases (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  stripe_session_id TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
