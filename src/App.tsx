import { useState } from 'react';
import { Lobby } from './components/Lobby';
import { Game } from './components/Game';

export default function App() {
  const [gameData, setGameData] = useState<{ gameId: string; playerName: string } | null>(null);

  const handleJoin = (gameId: string, playerName: string) => {
    setGameData({ gameId, playerName });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-amber-500/30">
      {!gameData ? (
        <Lobby onJoin={handleJoin} />
      ) : (
        <Game gameId={gameData.gameId} playerName={gameData.playerName} />
      )}
    </div>
  );
}
