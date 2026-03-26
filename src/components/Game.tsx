import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { io, Socket } from 'socket.io-client';
import { GameState, PlayerState, Card as CardType } from '../game/types';
import { createInitialGameState, playCard, buyCard, endPhase } from '../game/engine';
import { Card } from './Card';
import { Supply } from './Supply';
import { cn } from '../lib/utils';
import { Play, ShoppingCart, CheckCircle, History, Users, Layers, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

interface GameProps {
  gameId: string;
  playerName: string;
}

export const Game: React.FC<GameProps> = ({ gameId, playerName }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [players, setPlayers] = useState<{ id: string; name: string }[]>([]);
  const [myPlayerId, setMyPlayerId] = useState<string>('');

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.emit('join_game', { gameId, playerName });

    newSocket.on('player_list', (playerList) => {
      setPlayers(playerList);
      setMyPlayerId(newSocket.id || '');
    });

    newSocket.on('game_update', (action: any) => {
      setGameState(prev => {
        if (!prev) return prev;
        if (action.type === 'PLAY') return playCard(prev, action.cardId);
        if (action.type === 'BUY') return buyCard(prev, action.cardId);
        if (action.type === 'END_PHASE') return endPhase(prev);
        if (action.type === 'START_GAME') return action.state;
        return prev;
      });
    });

    return () => {
      newSocket.disconnect();
    };
  }, [gameId, playerName]);

  const startGame = () => {
    if (players.length < 1) return;
    const initialState = createInitialGameState(players);
    socket?.emit('game_action', { gameId, action: { type: 'START_GAME', state: initialState } });
  };

  const handlePlayCard = (cardId: string) => {
    if (!isMyTurn) return;
    socket?.emit('game_action', { gameId, action: { type: 'PLAY', cardId } });
  };

  const handleBuyCard = (cardId: string) => {
    if (!isMyTurn) return;
    socket?.emit('game_action', { gameId, action: { type: 'BUY', cardId } });
  };

  const handleEndPhase = () => {
    if (!isMyTurn) return;
    socket?.emit('game_action', { gameId, action: { type: 'END_PHASE' } });
  };

  const currentPlayer = gameState?.players[gameState.currentPlayerIndex];
  const isMyTurn = currentPlayer?.id === myPlayerId;
  const myPlayerState = gameState?.players.find(p => p.id === myPlayerId);

  useEffect(() => {
    if (gameState?.isGameOver) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [gameState?.isGameOver]);

  if (!gameState) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-slate-900/50 backdrop-blur-2xl border border-slate-800 rounded-3xl p-8 shadow-2xl text-center">
          <Users className="mx-auto text-amber-500 mb-4" size={48} />
          <h2 className="text-2xl font-black text-white mb-2 uppercase italic tracking-tighter">Waiting for Players</h2>
          <p className="text-slate-500 text-sm font-mono mb-8">Room: {gameId}</p>
          
          <div className="space-y-3 mb-8">
            {players.map(p => (
              <div key={p.id} className="bg-slate-950/50 border border-slate-800 p-3 rounded-xl flex items-center gap-3">
                <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center text-xs font-bold text-slate-400">
                  {p.name[0].toUpperCase()}
                </div>
                <span className="text-white font-medium">{p.name} {p.id === myPlayerId && "(You)"}</span>
              </div>
            ))}
          </div>

          <button
            onClick={startGame}
            disabled={players.length < 1}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:grayscale text-slate-950 font-black py-4 rounded-xl transition-all active:scale-95 shadow-lg shadow-amber-500/20"
          >
            START GAME
          </button>
        </div>
      </div>
    );
  }

  if (gameState.isGameOver) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-slate-900/50 backdrop-blur-2xl border border-slate-800 rounded-3xl p-8 shadow-2xl text-center">
          <Trophy className="mx-auto text-yellow-400 mb-4" size={64} />
          <h2 className="text-4xl font-black text-white mb-2 uppercase italic tracking-tighter">Game Over!</h2>
          <p className="text-slate-500 text-sm font-mono mb-8">The kingdom has been built.</p>
          
          <div className="space-y-4 mb-8">
            {gameState.players.map(p => {
              const totalPoints = [...p.deck, ...p.hand, ...p.discard].reduce((acc, c) => acc + (c.points || 0), 0);
              return (
                <div key={p.id} className="bg-slate-950/50 border border-slate-800 p-4 rounded-xl flex justify-between items-center">
                  <span className="text-white font-bold text-lg">{p.name}</span>
                  <span className="text-amber-500 font-black text-2xl">{totalPoints} VP</span>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => window.location.reload()}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white font-black py-4 rounded-xl transition-all active:scale-95"
          >
            PLAY AGAIN
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-6 z-50">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-black italic tracking-tighter text-white uppercase">Dominion</h1>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
            <Users size={14} />
            <span>{players.length} Players</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Current Turn</span>
              <span className={cn("font-bold text-sm", isMyTurn ? "text-amber-500" : "text-white")}>
                {isMyTurn ? "Your Turn" : `${currentPlayer?.name}'s Turn`}
              </span>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center font-bold">
              {currentPlayer?.name[0].toUpperCase()}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Game Log */}
        <aside className="w-64 border-r border-slate-800 bg-slate-900/30 flex flex-col">
          <div className="p-4 border-b border-slate-800 flex items-center gap-2 text-slate-400 font-mono text-xs uppercase tracking-widest">
            <History size={14} />
            <span>Game Log</span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-[10px]">
            {gameState.log.slice().reverse().map((entry, i) => (
              <div key={i} className={cn(
                "p-2 rounded border border-transparent",
                entry.includes('---') ? "text-amber-500 border-amber-500/20 bg-amber-500/5" : "text-slate-400"
              )}>
                {entry}
              </div>
            ))}
          </div>
        </aside>

        {/* Center: Board */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Supply Area */}
          <div className="flex-1 overflow-y-auto p-8 flex flex-col items-center justify-center">
            <Supply
              supply={gameState.supply}
              onBuy={handleBuyCard}
              canBuy={(card) => isMyTurn && gameState.phase === 'Buy' && (myPlayerState?.treasure || 0) >= card.cost && (myPlayerState?.buys || 0) > 0}
            />
          </div>

          {/* Player Stats & Controls */}
          <div className="h-24 border-t border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-8">
            <div className="flex gap-8">
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">Actions</span>
                <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 px-3 py-1 rounded-lg">
                  <Play size={14} className="text-blue-500" />
                  <span className="text-xl font-black text-blue-500">{myPlayerState?.actions}</span>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">Buys</span>
                <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 px-3 py-1 rounded-lg">
                  <ShoppingCart size={14} className="text-green-500" />
                  <span className="text-xl font-black text-green-500">{myPlayerState?.buys}</span>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">Treasure</span>
                <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-lg">
                  <div className="w-3.5 h-3.5 rounded-full bg-amber-500" />
                  <span className="text-xl font-black text-amber-500">{myPlayerState?.treasure}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end mr-4">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Phase</span>
                <span className="text-white font-black uppercase italic text-lg tracking-tighter">{gameState.phase}</span>
              </div>
              <button
                onClick={handleEndPhase}
                disabled={!isMyTurn}
                className={cn(
                  "flex items-center gap-2 px-6 py-3 rounded-xl font-black transition-all active:scale-95 shadow-lg",
                  isMyTurn 
                    ? "bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-amber-500/20" 
                    : "bg-slate-800 text-slate-500 cursor-not-allowed"
                )}
              >
                <CheckCircle size={18} />
                END {gameState.phase.toUpperCase()}
              </button>
            </div>
          </div>

          {/* Player Hand */}
          <div className="h-64 bg-slate-950/80 border-t border-slate-800 flex items-center justify-center px-8 relative overflow-hidden">
            <div className="absolute left-8 flex flex-col items-center gap-2 opacity-50">
              <Layers size={24} className="text-slate-600" />
              <span className="text-[10px] font-mono text-slate-600 uppercase tracking-widest">Deck: {myPlayerState?.deck.length}</span>
            </div>

            <div className="flex -space-x-8 hover:space-x-2 transition-all duration-300">
              <AnimatePresence>
                {myPlayerState?.hand.map((card, i) => (
                  <Card
                    key={`${card.id}-${i}`}
                    card={card}
                    onClick={() => handlePlayCard(card.id)}
                    disabled={!isMyTurn || (gameState.phase === 'Action' && card.type !== 'Action') || (gameState.phase === 'Buy' && card.type !== 'Treasure')}
                  />
                ))}
              </AnimatePresence>
            </div>

            <div className="absolute right-8 flex flex-col items-center gap-2 opacity-50">
              <History size={24} className="text-slate-600" />
              <span className="text-[10px] font-mono text-slate-600 uppercase tracking-widest">Discard: {myPlayerState?.discard.length}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
