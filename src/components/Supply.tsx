import React from 'react';
import { Card as CardType } from '../game/types';
import { Card } from './Card';
import { cn } from '../lib/utils';

interface SupplyProps {
  supply: Record<string, { card: CardType; count: number }>;
  onBuy: (cardId: string) => void;
  canBuy: (card: CardType) => boolean;
}

export const Supply: React.FC<SupplyProps> = ({ supply, onBuy, canBuy }) => {
  const categories = {
    Treasure: ['COPPER', 'SILVER', 'GOLD'],
    Victory: ['ESTATE', 'DUCHY', 'PROVINCE', 'CURSE'],
    Kingdom: ['VILLAGE', 'SMITHY', 'MARKET', 'WOODCUTTER', 'CELLAR']
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-6 bg-slate-900/50 rounded-3xl backdrop-blur-xl border border-slate-800 shadow-2xl">
      {Object.entries(categories).map(([category, cardIds]) => (
        <div key={category} className="flex flex-col gap-4">
          <h3 className="text-slate-400 font-mono text-xs uppercase tracking-widest px-2">{category}</h3>
          <div className="flex flex-wrap gap-4">
            {cardIds.map(id => {
              const item = supply[id];
              if (!item) return null;
              return (
                <div key={id} className="relative group">
                  <Card
                    card={item.card}
                    onClick={() => onBuy(id)}
                    disabled={!canBuy(item.card) || item.count <= 0}
                    isSmall
                  />
                  <div className="absolute -top-2 -right-2 bg-slate-800 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-slate-700 shadow-lg z-10">
                    {item.count}
                  </div>
                  {item.count <= 0 && (
                    <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center pointer-events-none">
                      <span className="text-red-500 font-black text-xs uppercase rotate-12">Empty</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
