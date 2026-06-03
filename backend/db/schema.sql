CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN
  CREATE TYPE room_status AS ENUM ('lobby', 'reveal', 'clues', 'voting', 'results', 'game_over');
EXCEPTION
  WHEN duplicate_object THEN
    -- The type already exists, so we'll try to add the new value.
    -- This might fail if the value already exists, but that's okay.
    BEGIN
        ALTER TYPE room_status ADD VALUE 'game_over' AFTER 'results';
    EXCEPTION
        WHEN duplicate_object THEN null; -- Or whatever error is thrown for existing value
    END;
END $$;

DO $$ BEGIN
  CREATE TYPE room_mode AS ENUM ('online', 'offline');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE player_role AS ENUM ('crewmate', 'imposter');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code VARCHAR(4) UNIQUE NOT NULL,
  category VARCHAR(32) NOT NULL,
  status room_status NOT NULL DEFAULT 'lobby',
  mode room_mode NOT NULL DEFAULT 'online',
  max_players INTEGER NOT NULL DEFAULT 5 CHECK (max_players BETWEEN 3 AND 10),
  current_round INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code VARCHAR(4) NOT NULL REFERENCES rooms(room_code) ON DELETE CASCADE,
  name VARCHAR(40) NOT NULL,
  avatar_id INTEGER NOT NULL DEFAULT 0,
  socket_id TEXT,
  role player_role,
  secret_word VARCHAR(64),
  is_alive BOOLEAN NOT NULL DEFAULT TRUE,
  score INTEGER NOT NULL DEFAULT 0,
  is_host BOOLEAN NOT NULL DEFAULT FALSE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_players_room_code ON players(room_code);
CREATE INDEX IF NOT EXISTS idx_players_socket_id ON players(socket_id);

CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code VARCHAR(4) NOT NULL REFERENCES rooms(room_code) ON DELETE CASCADE,
  sender_name VARCHAR(40) NOT NULL,
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 1 AND 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_room_code_created_at
  ON chat_messages(room_code, created_at);
