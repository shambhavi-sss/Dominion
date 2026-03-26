import React from 'react';
import { motion } from 'motion/react';
import { Card as CardType } from '../game/types';
import { cn } from '../lib/utils';
import { Coins, Swords, Trophy, Ghost } from 'lucide-react';

interface CardProps {
  card: CardType;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  isSmall?: boolean;
}

export const Card: React.FC<CardProps> = ({ card, onClick, disabled, className, isSmall }) => {
  const Icon = card.type === 'Treasure' ? Coins : 
               card.type === 'Action' ? Swords : 
               card.type === 'Victory' ? Trophy : Ghost;

  return (
    <motion.div
      whileHover={!disabled ? { scale: 1.05, y: -5 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      onClick={!disabled ? onClick : undefined}
      className={cn(
        "relative rounded-xl border-2 border-slate-800 shadow-lg cursor-pointer overflow-hidden",
        card.color,
        "text-white flex flex-col items-center justify-between p-2",
        isSmall ? "w-24 h-36" : "w-32 h-48",
        disabled && "opacity-50 cursor-not-allowed grayscale",
        className
      )}
    >
      <div className="flex justify-between w-full px-1">
        <span className="font-bold text-lg">{card.cost}</span>
        <Icon size={isSmall ? 16 : 20} />
      </div>
      
      <div className="flex flex-col items-center text-center">
        <span className={cn("font-bold", isSmall ? "text-xs" : "text-sm")}>{card.name}</span>
        {!isSmall && (
          <p className="text-[10px] mt-1 leading-tight opacity-90 px-1">
            {card.description}
          </p>
        )}
      </div>

      <div className="w-full flex justify-center">
        {card.value && <span className="text-xl font-black">{card.value}</span>}
        {card.points && <span className="text-xl font-black">{card.points}</span>}
      </div>
      
      <div className="absolute bottom-1 right-1 opacity-20">
        <Icon size={isSmall ? 32 : 48} />
      </div>
    </motion.div>
  );
};
