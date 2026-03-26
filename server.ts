import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = 3000;

  // Game state management
  const games = new Map();

  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("join_game", ({ gameId, playerName }) => {
      socket.join(gameId);
      console.log(`${playerName} joined game ${gameId}`);
      
      // Simple lobby logic
      if (!games.has(gameId)) {
        games.set(gameId, { players: [] });
      }
      const game = games.get(gameId);
      game.players.push({ id: socket.id, name: playerName });
      
      io.to(gameId).emit("player_list", game.players);
    });

    socket.on("game_action", ({ gameId, action }) => {
      // Broadcast action to all players in the game
      io.to(gameId).emit("game_update", action);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      // Clean up player from games
      games.forEach((game, gameId) => {
        game.players = game.players.filter(p => p.id !== socket.id);
        io.to(gameId).emit("player_list", game.players);
      });
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
