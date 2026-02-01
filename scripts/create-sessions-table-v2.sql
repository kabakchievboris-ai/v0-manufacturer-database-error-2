-- Drop existing sessions table if it has wrong schema
DROP TABLE IF EXISTS sessions;

-- Create sessions table with correct schema
CREATE TABLE sessions (
  id SERIAL PRIMARY KEY,
  session_id TEXT UNIQUE NOT NULL,
  customer_id INTEGER REFERENCES customers(customer_id) ON DELETE CASCADE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on session_id for faster lookups
CREATE INDEX idx_sessions_session_id ON sessions(session_id);
