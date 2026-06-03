import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import { Pool } from "pg";
import { Server } from "socket.io";
import { categories } from "./data/categories.js";

const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

const databaseUrl = process.env.DATABASE_URL;
const pool = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      ssl: databaseUrl.includes("neon.tech")
        ? { rejectUnauthorized: false }
        : undefined,
    })
  : null;

function assertDatabaseConfigured() {
  if (!pool) {
    throw new Error(
      "DATABASE_URL is missing. Create backend/.env and set your Neon connection string.",
    );
  }
}

async function dbConnect() {
  assertDatabaseConfigured();
  return pool.connect();
}

async function dbQuery(...args) {
  assertDatabaseConfigured();
  return pool.query(...args);
}

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "imposter-word" });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: CLIENT_ORIGIN, methods: ["GET", "POST"], credentials: true },
});

const runtimeRooms = new Map();

const pick = (items) => items[Math.floor(Math.random() * items.length)];
const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);
const normalizeCode = (code) =>
  String(code || "")
    .trim()
    .toUpperCase();
const publicPlayer = (player) => ({
  id: player.id,
  name: player.name,
  avatarId: player.avatar_id,
  isAlive: player.is_alive,
  score: player.score,
  isHost: player.is_host,
  socketId: player.socket_id,
});

async function generateRoomCode(client) {
  for (let i = 0; i < 30; i += 1) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    const { rowCount } = await client.query(
      "SELECT 1 FROM rooms WHERE room_code = $1",
      [code],
    );
    if (!rowCount) return code;
  }
  throw new Error("Unable to generate a unique room code");
}

function getRuntime(roomCode) {
  if (!runtimeRooms.has(roomCode)) {
    runtimeRooms.set(roomCode, {
      activeTurnIndex: 0,
      turnOrder: [],
      clues: {},
      votes: {},
      verdict: null,
      timerStartedAt: null,
      timerDuration: 120,
      imposterId: null,
      targetWord: null,
      imposterWord: null,
    });
  }
  return runtimeRooms.get(roomCode);
}

async function buildRoomState(roomCode, viewerSocketId = null) {
  const roomResult = await dbQuery("SELECT * FROM rooms WHERE room_code = $1", [
    roomCode,
  ]);
  if (!roomResult.rowCount) return null;

  const playersResult = await dbQuery(
    "SELECT * FROM players WHERE room_code = $1 ORDER BY joined_at ASC",
    [roomCode],
  );
  const chatResult = await dbQuery(
    "SELECT id, sender_name, message, created_at FROM chat_messages WHERE room_code = $1 ORDER BY created_at ASC LIMIT 80",
    [roomCode],
  );

  const room = roomResult.rows[0];
  const players = playersResult.rows;
  const runtime = getRuntime(roomCode);
  const viewer = players.find((player) => player.socket_id === viewerSocketId);
  const activePlayerId = runtime.turnOrder[runtime.activeTurnIndex] || null;

  return {
    room: {
      code: room.room_code,
      category: room.category,
      status: room.status,
      mode: room.mode,
      maxPlayers: room.max_players,
      currentRound: room.current_round,
    },
    players: players.map(publicPlayer),
    me: viewer
      ? {
          id: viewer.id,
          name: viewer.name,
          avatarId: viewer.avatar_id,
          role: viewer.role,
          secretWord: viewer.secret_word,
          isHost: viewer.is_host,
          score: viewer.score,
        }
      : null,
    chat:
      room.mode === "online"
        ? chatResult.rows.map((msg) => ({
            id: msg.id,
            senderName: msg.sender_name,
            message: msg.message,
            createdAt: msg.created_at,
          }))
        : [],
    game: {
      activePlayerId,
      turnOrder: runtime.turnOrder,
      clues: runtime.clues,
      votes: runtime.votes,
      verdict: runtime.verdict,
      timerStartedAt: runtime.timerStartedAt,
      timerDuration: runtime.timerDuration,
    },
  };
}

async function syncRoom(roomCode) {
  const sockets = await io.in(roomCode).fetchSockets();
  await Promise.all(
    sockets.map(async (roomSocket) => {
      const state = await buildRoomState(roomCode, roomSocket.id);
      roomSocket.emit("room_state", state);
    }),
  );
}

async function emitError(socket, message) {
  socket.emit("server_error", { message });
}

async function calculateResults(roomCode) {
  const client = await dbConnect();
  const runtime = getRuntime(roomCode);
  try {
    const playersResult = await client.query(
      "SELECT id, role, is_alive FROM players WHERE room_code = $1 ORDER BY joined_at ASC",
      [roomCode],
    );
    const alivePlayers = playersResult.rows.filter((player) => player.is_alive);
    const voteCounts = alivePlayers.reduce(
      (acc, player) => ({ ...acc, [player.id]: 0 }),
      {},
    );

    Object.values(runtime.votes).forEach((targetId) => {
      if (voteCounts[targetId] !== undefined) voteCounts[targetId] += 1;
    });

    const sorted = Object.entries(voteCounts).sort((a, b) => b[1] - a[1]);
    const topVoteCount = sorted[0]?.[1] || 0;
    const tied = sorted.filter(([, count]) => count === topVoteCount);
    const ejectedId = tied.length === 1 ? tied[0][0] : null;
    const imposter = playersResult.rows.find(
      (player) => player.role === "imposter",
    );
    const imposterCaught = Boolean(ejectedId && ejectedId === imposter?.id);
    const winnerRole = imposterCaught ? "crewmates" : "imposter";

    const roomResult = await client.query(
      "SELECT current_round FROM rooms WHERE room_code = $1",
      [roomCode],
    );
    const isGameOver = roomResult.rows[0]?.current_round >= 5;

    await client.query("BEGIN");
    await client.query(
      "UPDATE rooms SET status = $1, updated_at = NOW() WHERE room_code = $2",
      [isGameOver ? "game_over" : "results", roomCode],
    );
    if (winnerRole === "crewmates") {
      await client.query(
        "UPDATE players SET score = score + 1 WHERE room_code = $1 AND role = 'crewmate'",
        [roomCode],
      );
    } else if (imposter?.id) {
      await client.query("UPDATE players SET score = score + 2 WHERE id = $1", [
        imposter.id,
      ]);
    }
    await client.query("COMMIT");

    runtime.verdict = {
      winnerRole,
      imposterCaught,
      ejectedId,
      imposterId: imposter?.id || null,
      voteCounts,
      targetWord: runtime.targetWord,
      imposterWord: runtime.imposterWord,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

io.on("connection", (socket) => {
  socket.on(
    "room_create",
    async ({
      name,
      avatarId = 0,
      category = "Fruits",
      mode = "online",
      maxPlayers = 5,
    }) => {
      const client = await dbConnect();
      try {
        const cleanName = String(name || "")
          .trim()
          .slice(0, 40);
        if (!cleanName) return emitError(socket, "Enter a player name first.");
        if (!categories[category])
          return emitError(socket, "Unknown category.");
        const selectedMode = mode === "offline" ? "offline" : "online";
        const selectedMax = Math.min(10, Math.max(3, Number(maxPlayers) || 5));

        await client.query("BEGIN");
        const roomCode = await generateRoomCode(client);
        await client.query(
          "INSERT INTO rooms (room_code, category, mode, max_players) VALUES ($1, $2, $3, $4)",
          [roomCode, category, selectedMode, selectedMax],
        );
        await client.query(
          "INSERT INTO players (room_code, name, avatar_id, socket_id, is_host) VALUES ($1, $2, $3, $4, TRUE)",
          [roomCode, cleanName, Number(avatarId) || 0, socket.id],
        );
        await client.query("COMMIT");

        socket.join(roomCode);
        getRuntime(roomCode);
        socket.emit("room_created", { roomCode });
        await syncRoom(roomCode);
      } catch (error) {
        await client.query("ROLLBACK");
        console.error(error);
        emitError(socket, "Could not create the room.");
      } finally {
        client.release();
      }
    },
  );

  socket.on("room_join", async ({ roomCode, name, avatarId = 0 }) => {
    try {
      const code = normalizeCode(roomCode);
      const cleanName = String(name || "")
        .trim()
        .slice(0, 40);
      if (!code || !cleanName)
        return emitError(socket, "Room code and name are required.");

      const roomResult = await dbQuery(
        "SELECT * FROM rooms WHERE room_code = $1",
        [code],
      );
      if (!roomResult.rowCount) return emitError(socket, "Room not found.");
      if (roomResult.rows[0].status !== "lobby")
        return emitError(socket, "That game already started.");

      const countResult = await dbQuery(
        "SELECT COUNT(*)::int AS count FROM players WHERE room_code = $1",
        [code],
      );
      if (countResult.rows[0].count >= roomResult.rows[0].max_players)
        return emitError(socket, "Room is full.");

      await dbQuery(
        "INSERT INTO players (room_code, name, avatar_id, socket_id) VALUES ($1, $2, $3, $4)",
        [code, cleanName, Number(avatarId) || 0, socket.id],
      );
      socket.join(code);
      await syncRoom(code);
    } catch (error) {
      console.error(error);
      emitError(socket, "Could not join the room.");
    }
  });

  socket.on("chat_message", async ({ roomCode, message }) => {
    try {
      const code = normalizeCode(roomCode);
      const state = await buildRoomState(code, socket.id);
      if (!state?.me)
        return emitError(socket, "Join the room before chatting.");
      if (state.room.mode !== "online")
        return emitError(socket, "Chat is disabled in offline mode.");
      const cleanMessage = String(message || "")
        .trim()
        .slice(0, 500);
      if (!cleanMessage) return;

      await dbQuery(
        "INSERT INTO chat_messages (room_code, sender_name, message) VALUES ($1, $2, $3)",
        [code, state.me.name, cleanMessage],
      );
      await syncRoom(code);
    } catch (error) {
      console.error(error);
      emitError(socket, "Could not send chat message.");
    }
  });

  socket.on("start_game", async ({ roomCode }) => {
    const client = await dbConnect();
    try {
      const code = normalizeCode(roomCode);
      const state = await buildRoomState(code, socket.id);
      if (!state?.me?.isHost)
        return emitError(socket, "Only the host can start.");
      if (state.players.length < 3)
        return emitError(socket, "At least 3 players are needed.");

      const players = shuffle(state.players);
      const imposter = pick(players);
      const selectedWord = pick(categories[state.room.category]);
      const targetWord = selectedWord.word;
      const imposterHint = selectedWord.imposterHint;
      const runtime = getRuntime(code);
      runtime.activeTurnIndex = 0;
      const singleTurnOrder = shuffle(state.players).map((player) => player.id);
      runtime.turnOrder = [...singleTurnOrder, ...singleTurnOrder];
      runtime.clues = {};
      runtime.votes = {};
      runtime.verdict = null;
      runtime.timerStartedAt = Date.now();
      runtime.imposterId = imposter.id;
      runtime.targetWord = targetWord;
      runtime.imposterWord = imposterHint;

      await client.query("BEGIN");
      try {
        await Promise.all(
          state.players.map((player) =>
            client.query(
              "UPDATE players SET role = $1, secret_word = $2, is_alive = TRUE WHERE id = $3",
              [
                player.id === imposter.id ? "imposter" : "crewmate",
                player.id === imposter.id ? imposterHint : targetWord,
                player.id,
              ],
            ),
          ),
        );
        await client.query(
          "UPDATE rooms SET status = $1, updated_at = NOW() WHERE room_code = $2",
          ["reveal", code],
        );
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }

      await syncRoom(code);
    } catch (error) {
      console.error(error);
      emitError(socket, "Could not start the game.");
    } finally {
      client.release();
    }
  });

  socket.on("begin_clues", async ({ roomCode }) => {
    try {
      const code = normalizeCode(roomCode);
      const state = await buildRoomState(code, socket.id);
      if (!state?.me) return emitError(socket, "Join the room first.");
      await dbQuery(
        "UPDATE rooms SET status = $1, updated_at = NOW() WHERE room_code = $2",
        ["clues", code],
      );
      const runtime = getRuntime(code);
      runtime.timerStartedAt = Date.now();
      await syncRoom(code);
    } catch (error) {
      console.error(error);
      emitError(socket, "Could not begin clues.");
    }
  });

  socket.on("submit_clue", async ({ roomCode, clue }) => {
    try {
      const code = normalizeCode(roomCode);
      const state = await buildRoomState(code, socket.id);
      if (!state?.me) return emitError(socket, "Join the room first.");
      if (state.room.mode !== "online")
        return emitError(socket, "Text clues are disabled in offline mode.");
      const cleanClue = String(clue || "")
        .trim()
        .slice(0, 160);
      if (!cleanClue) return;

      const runtime = getRuntime(code);
      runtime.clues[state.me.id] = cleanClue;
      const nextMissing = runtime.turnOrder.findIndex(
        (playerId) => !runtime.clues[playerId],
      );
      runtime.activeTurnIndex =
        nextMissing === -1 ? runtime.activeTurnIndex : nextMissing;
      const alivePlayers = state.players.filter((p) => p.isAlive);
      if (Object.keys(runtime.clues).length >= alivePlayers.length * 2) {
        await dbQuery(
          "UPDATE rooms SET status = $1, updated_at = NOW() WHERE room_code = $2",
          ["voting", code],
        );
        runtime.timerStartedAt = Date.now();
      }
      await syncRoom(code);
    } catch (error) {
      console.error(error);
      emitError(socket, "Could not submit clue.");
    }
  });

  socket.on("next_turn", async ({ roomCode }) => {
    try {
      const code = normalizeCode(roomCode);
      const state = await buildRoomState(code, socket.id);
      if (!state?.me) return emitError(socket, "Join the room first.");
      const runtime = getRuntime(code);
      runtime.activeTurnIndex += 1;
      if (runtime.activeTurnIndex >= runtime.turnOrder.length) {
        await dbQuery(
          "UPDATE rooms SET status = $1, updated_at = NOW() WHERE room_code = $2",
          ["voting", code],
        );
        runtime.activeTurnIndex = runtime.turnOrder.length - 1;
        runtime.timerStartedAt = Date.now();
      }
      await syncRoom(code);
    } catch (error) {
      console.error(error);
      emitError(socket, "Could not advance the turn.");
    }
  });

  socket.on("go_to_voting", async ({ roomCode }) => {
    try {
      const code = normalizeCode(roomCode);
      const state = await buildRoomState(code, socket.id);
      if (!state?.me?.isHost)
        return emitError(socket, "Only the host can start voting.");
      const runtime = getRuntime(code);
      runtime.timerStartedAt = Date.now();
      await dbQuery(
        "UPDATE rooms SET status = $1, updated_at = NOW() WHERE room_code = $2",
        ["voting", code],
      );
      await syncRoom(code);
    } catch (error) {
      console.error(error);
      emitError(socket, "Could not move to voting.");
    }
  });

  socket.on("submit_vote", async ({ roomCode, targetPlayerId }) => {
    try {
      const code = normalizeCode(roomCode);
      const state = await buildRoomState(code, socket.id);
      if (!state?.me) return emitError(socket, "Join the room first.");
      if (state.room.status !== "voting")
        return emitError(socket, "Voting is not open yet.");
      if (state.me.id === targetPlayerId)
        return emitError(socket, "You cannot vote for yourself.");

      const validTarget = state.players.some(
        (player) => player.id === targetPlayerId && player.isAlive,
      );
      if (!validTarget) return emitError(socket, "Choose a valid player.");

      const runtime = getRuntime(code);
      runtime.votes[state.me.id] = targetPlayerId;
      if (
        Object.keys(runtime.votes).length >=
        state.players.filter((player) => player.isAlive).length
      ) {
        await calculateResults(code);
      }
      await syncRoom(code);
    } catch (error) {
      console.error(error);
      emitError(socket, "Could not submit vote.");
    }
  });

  socket.on("restart_game", async ({ roomCode, category }) => {
    try {
      const code = normalizeCode(roomCode);
      const state = await buildRoomState(code, socket.id);
      if (!state?.me?.isHost)
        return emitError(socket, "Only the host can restart.");
      if (!categories[category]) return emitError(socket, "Unknown category.");

      const runtime = getRuntime(code);
      runtime.activeTurnIndex = 0;
      runtime.turnOrder = [];
      runtime.clues = {};
      runtime.votes = {};
      runtime.verdict = null;
      runtime.timerStartedAt = null;

      await dbQuery(
        "UPDATE rooms SET status = 'lobby', category = $2, current_round = 0, updated_at = NOW() WHERE room_code = $1",
        [code, category],
      );
      await dbQuery(
        "UPDATE players SET role = NULL, secret_word = NULL, score = 0, is_alive = TRUE WHERE room_code = $1",
        [code],
      );
      await syncRoom(code);
    } catch (error) {
      console.error(error);
      emitError(socket, "Could not restart the game.");
    }
  });

  socket.on("exit_room", async ({ roomCode }) => {
    try {
      const code = normalizeCode(roomCode);
      const state = await buildRoomState(code, socket.id);
      if (!state?.me?.isHost)
        return emitError(socket, "Only the host can exit the room.");

      await dbQuery("DELETE FROM chat_messages WHERE room_code = $1", [code]);
      await dbQuery("DELETE FROM players WHERE room_code = $1", [code]);
      await dbQuery("DELETE FROM rooms WHERE room_code = $1", [code]);

      runtimeRooms.delete(code);
      io.to(code).emit("room_closed");
      io.in(code).socketsLeave(code);
    } catch (error) {
      console.error(error);
      emitError(socket, "Could not exit the room.");
    }
  });

  socket.on("play_again", async ({ roomCode }) => {
    try {
      const code = normalizeCode(roomCode);
      const state = await buildRoomState(code, socket.id);
      if (!state?.me?.isHost)
        return emitError(socket, "Only the host can restart.");
      const runtime = getRuntime(code);
      runtime.activeTurnIndex = 0;
      runtime.turnOrder = [];
      runtime.clues = {};
      runtime.votes = {};
      runtime.verdict = null;
      runtime.timerStartedAt = null;
      await dbQuery(
        "UPDATE rooms SET status = 'lobby', current_round = LEAST(current_round + 1, 5), updated_at = NOW() WHERE room_code = $1",
        [code],
      );
      await dbQuery(
        "UPDATE players SET role = NULL, secret_word = NULL WHERE room_code = $1",
        [code],
      );
      await syncRoom(code);
    } catch (error) {
      console.error(error);
      emitError(socket, "Could not restart the game.");
    }
  });

  socket.on("return_lobby", async ({ roomCode }) => {
    try {
      const code = normalizeCode(roomCode);
      const state = await buildRoomState(code, socket.id);
      if (!state?.me?.isHost)
        return emitError(socket, "Only the host can return to lobby.");
      const runtime = getRuntime(code);
      runtime.activeTurnIndex = 0;
      runtime.turnOrder = [];
      runtime.clues = {};
      runtime.votes = {};
      runtime.verdict = null;
      runtime.timerStartedAt = null;
      await dbQuery(
        "UPDATE rooms SET status = 'lobby', updated_at = NOW() WHERE room_code = $1",
        [code],
      );
      await dbQuery(
        "UPDATE players SET role = NULL, secret_word = NULL WHERE room_code = $1",
        [code],
      );
      await syncRoom(code);
    } catch (error) {
      console.error(error);
      emitError(socket, "Could not return to lobby.");
    }
  });

  socket.on("disconnect", async () => {
    try {
      const playerResult = await dbQuery(
        "SELECT room_code FROM players WHERE socket_id = $1",
        [socket.id],
      );
      await dbQuery(
        "UPDATE players SET socket_id = NULL WHERE socket_id = $1",
        [socket.id],
      );
      await Promise.all(
        playerResult.rows.map((row) => syncRoom(row.room_code)),
      );
    } catch (error) {
      console.error(error);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Imposter Word server listening on ${PORT}`);
  if (!databaseUrl) {
    console.warn(
      "DATABASE_URL is missing. Room actions need backend/.env with a Neon PostgreSQL connection string.",
    );
  }
});
