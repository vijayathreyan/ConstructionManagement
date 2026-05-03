-- Core tables for MVP: End-to-End Home Construction Management
-- This migration is designed for Supabase (PostgreSQL)

CREATE TABLE IF NOT EXISTS Project (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  start_date DATE,
  location TEXT,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'planning',
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Vendor (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- 'service' or 'material'
  contact TEXT,
  currency TEXT DEFAULT 'USD'
);

CREATE TABLE IF NOT EXISTS DayLog (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES Project(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  notes TEXT,
  tests_performed TEXT,
  vendor_id INTEGER REFERENCES Vendor(id),
  created_by TEXT,
  status TEXT DEFAULT 'open',
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Photo (
  id SERIAL PRIMARY KEY,
  daylog_id INTEGER REFERENCES DayLog(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  caption TEXT,
  tags TEXT,
  uploaded_by TEXT,
  timestamp TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Bill (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES Project(id) ON DELETE CASCADE,
  vendor_id INTEGER REFERENCES Vendor(id),
  date DATE,
  amount DECIMAL(14,2),
  currency TEXT DEFAULT 'USD',
  description TEXT,
  file_path TEXT
);

CREATE TABLE IF NOT EXISTS CostEntry (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES Project(id) ON DELETE CASCADE,
  vendor_id INTEGER REFERENCES Vendor(id),
  date DATE,
  amount DECIMAL(14,2),
  category TEXT, -- 'service' or 'material'
  description TEXT,
  linked_daylog_id INTEGER REFERENCES DayLog(id)
);

CREATE TABLE IF NOT EXISTS Budget (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES Project(id) ON DELETE CASCADE,
  vendor_id INTEGER REFERENCES Vendor(id),
  budget_amount DECIMAL(14,2),
  spent_amount DECIMAL(14,2) DEFAULT 0,
  currency TEXT DEFAULT 'USD'
);

CREATE TABLE IF NOT EXISTS Tag (
  id SERIAL PRIMARY KEY,
  name TEXT,
  color TEXT
);

CREATE TABLE IF NOT EXISTS DayLogTag (
  daylog_id INTEGER REFERENCES DayLog(id) ON DELETE CASCADE,
  tag_id INTEGER REFERENCES Tag(id) ON DELETE CASCADE,
  PRIMARY KEY (daylog_id, tag_id)
);
