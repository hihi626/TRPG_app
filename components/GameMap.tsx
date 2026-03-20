
import React, { useEffect, useRef, useState } from 'react';
import { GameMap, MapCell } from '../types';

interface GameMapProps {
  mapData: GameMap;
  onCellClick: (cell: MapCell) => void;
}

const CELL_SIZE = 40;

const GameMapComponent: React.FC<GameMapProps> = ({ mapData, onCellClick }) => {
  const { width, height, cells, tokens } = mapData;
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Drag State
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef<{x: number, y: number, scrollLeft: number, scrollTop: number} | null>(null);
  const userHasInteracted = useRef(false);

  useEffect(() => {
    userHasInteracted.current = false;
  }, [mapData.id]);

  useEffect(() => {
    if (userHasInteracted.current && isDragging) return;

    const player = tokens.find(t => t.type === 'player');
    if (player && containerRef.current) {
        const container = containerRef.current;
        const PADDING = 32; 
        
        const playerPixelX = player.x * CELL_SIZE + CELL_SIZE / 2;
        const playerPixelY = player.y * CELL_SIZE + CELL_SIZE / 2;
        const targetLeft = (playerPixelX + PADDING) - (container.clientWidth / 2);
        const targetTop = (playerPixelY + PADDING) - (container.clientHeight / 2);

        const currentLeft = container.scrollLeft;
        const currentTop = container.scrollTop;
        const dist = Math.sqrt(Math.pow(targetLeft - currentLeft, 2) + Math.pow(targetTop - currentTop, 2));

        if (dist > 10) {
            container.scrollTo({
                left: targetLeft,
                top: targetTop,
                behavior: 'smooth'
            });
        }
    }
  }, [tokens, width, height, mapData.id, isDragging]);

  const handleMouseDown = (e: React.MouseEvent) => {
      if (!containerRef.current) return;
      setIsDragging(true);
      userHasInteracted.current = true;
      dragStart.current = { 
          x: e.clientX, 
          y: e.clientY,
          scrollLeft: containerRef.current.scrollLeft,
          scrollTop: containerRef.current.scrollTop
      };
  };

  const handleMouseUp = () => {
      setIsDragging(false);
      dragStart.current = null;
  };

  const handleMouseLeave = () => {
      setIsDragging(false);
      dragStart.current = null;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
      if (!isDragging || !containerRef.current || !dragStart.current) return;
      e.preventDefault();
      
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;

      containerRef.current.scrollLeft = dragStart.current.scrollLeft - dx;
      containerRef.current.scrollTop = dragStart.current.scrollTop - dy;
  };

  const getCellFill = (type: MapCell['type']) => {
    switch (type) {
      case 'floor': return '#292524'; // Stone 800 - Lighter than black
      case 'stairs': return 'url(#stairsPattern)';
      case 'void': return '#000000';
      case 'wall': return 'url(#wallPattern)';
      default: return '#000000';
    }
  };

  return (
    <div 
        ref={containerRef}
        className={`w-full h-full overflow-auto bg-[#000000] flex p-8 relative scroll-smooth custom-scrollbar
            ${isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'}
        `}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
    >
      <svg 
        width={width * CELL_SIZE} 
        height={height * CELL_SIZE}
        className="m-auto flex-shrink-0"
        style={{ filter: 'contrast(1.1) brightness(1.1)' }}
      >
        <defs>
            <pattern id="wallPattern" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="8" height="8" fill="#0f0f0f" />
                <line x1="0" y1="0" x2="0" y2="8" stroke="#000" strokeWidth="4" />
            </pattern>

            <pattern id="stairsPattern" x="0" y="0" width={CELL_SIZE} height={CELL_SIZE} patternUnits="userSpaceOnUse">
                 <rect width={CELL_SIZE} height={CELL_SIZE} fill="#292524" />
                 <line x1="0" y1="10" x2="40" y2="10" stroke="#57534e" strokeWidth="2" />
                 <line x1="0" y1="20" x2="40" y2="20" stroke="#57534e" strokeWidth="2" />
                 <line x1="0" y1="30" x2="40" y2="30" stroke="#57534e" strokeWidth="2" />
            </pattern>

            <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="8" height="8" fill="#000" opacity="0.6" />
                <line x1="0" y1="0" x2="0" y2="8" stroke="#1c1917" strokeWidth="2" opacity="0.5" />
            </pattern>

            <radialGradient id="lanternGlow">
                <stop offset="0%" stopColor="#d4af37" stopOpacity="0.4" />
                <stop offset="60%" stopColor="#855a1f" stopOpacity="0.1" />
                <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </radialGradient>
        </defs>

        {/* 1. Base Layer */}
        {cells.map((cell) => {
            if (!cell.explored) return null;
            const isDim = (cell as any)._dim && cell.visible;

            // Render Wall
            if (cell.type === 'wall' || cell.type === 'void') {
                 return (
                    <rect
                        key={`wall-${cell.x}-${cell.y}`}
                        x={cell.x * CELL_SIZE} y={cell.y * CELL_SIZE}
                        width={CELL_SIZE} height={CELL_SIZE}
                        fill="url(#wallPattern)"
                        stroke="#1c1917"
                        strokeWidth="1"
                        opacity={isDim ? 0.5 : 1}
                    />
                 );
            }

            // Render Floor / Room interior
            return (
                <g key={`floor-${cell.x}-${cell.y}`} opacity={isDim ? 0.5 : 1}>
                    <rect
                        x={cell.x * CELL_SIZE}
                        y={cell.y * CELL_SIZE}
                        width={CELL_SIZE}
                        height={CELL_SIZE}
                        fill={getCellFill(cell.type)}
                        stroke="#1c1917"
                        strokeWidth="1"
                        onClick={() => onCellClick(cell)}
                        className="hover:brightness-110 transition-all cursor-pointer"
                    />
                </g>
            );
        })}

        {/* 2. Detail Layer (Doors, Windows) */}
        {cells.map((cell) => {
             if (!cell.explored) return null;

             if (cell.type === 'window') {
                 return (
                     <g key={`win-${cell.x}-${cell.y}`}>
                         <rect x={cell.x * CELL_SIZE} y={cell.y * CELL_SIZE} width={CELL_SIZE} height={CELL_SIZE} fill="#000" />
                         <rect x={cell.x * CELL_SIZE + 4} y={cell.y * CELL_SIZE + 4} width={CELL_SIZE - 8} height={CELL_SIZE - 8} fill="#0ea5e9" fillOpacity="0.2" stroke="#3b82f6" strokeWidth="1"/>
                     </g>
                 )
             }

             if (cell.type === 'door') {
                return (
                    <g key={`door-${cell.x}-${cell.y}`} onClick={() => onCellClick(cell)} className="cursor-pointer hover:brightness-125">
                        {/* Frame */}
                        <rect x={cell.x * CELL_SIZE} y={cell.y * CELL_SIZE} width={4} height={CELL_SIZE} fill="#0f0f0f" />
                        <rect x={cell.x * CELL_SIZE + CELL_SIZE - 4} y={cell.y * CELL_SIZE} width={4} height={CELL_SIZE} fill="#0f0f0f" />
                        <rect x={cell.x * CELL_SIZE} y={cell.y * CELL_SIZE} width={CELL_SIZE} height={4} fill="#0f0f0f" />
                        <rect x={cell.x * CELL_SIZE} y={cell.y * CELL_SIZE + CELL_SIZE - 4} width={CELL_SIZE} height={4} fill="#0f0f0f" />

                        {cell.isOpen ? (
                             <rect 
                                x={cell.x * CELL_SIZE + 6} y={cell.y * CELL_SIZE - 10} 
                                width={8} height={CELL_SIZE + 10} 
                                fill="#78350f" stroke="#000" strokeWidth="1"
                                transform={`rotate(45, ${cell.x * CELL_SIZE + 6}, ${cell.y * CELL_SIZE + CELL_SIZE})`}
                            />
                        ) : (
                            <rect 
                                x={cell.x * CELL_SIZE + 4} y={cell.y * CELL_SIZE + CELL_SIZE/2 - 4} 
                                width={CELL_SIZE - 8} height={8} 
                                fill="#78350f" stroke="#2e1005" strokeWidth="2"
                            />
                        )}
                    </g>
                );
             }
             return null;
        })}

        {/* 3. Fog (Explored but not visible) */}
        {cells.map((cell) => {
            if (cell.explored && !cell.visible) {
                return (
                    <rect
                        key={`fog-${cell.x}-${cell.y}`}
                        x={cell.x * CELL_SIZE}
                        y={cell.y * CELL_SIZE}
                        width={CELL_SIZE}
                        height={CELL_SIZE}
                        fill="url(#hatch)"
                        pointerEvents="none"
                    />
                );
            }
            return null;
        })}

        {/* 4. Player Indicator */}
        {tokens.map((token) => {
            const cell = cells.find(c => c.x === token.x && c.y === token.y);
            if (!cell || !cell.explored) return null;

            if (token.type === 'player') {
                return (
                    <g key={token.id}>
                        <circle
                            cx={token.x * CELL_SIZE + CELL_SIZE / 2}
                            cy={token.y * CELL_SIZE + CELL_SIZE / 2}
                            r={CELL_SIZE * 3}
                            fill="url(#lanternGlow)"
                            className="pointer-events-none mix-blend-screen"
                        />
                        <circle
                            cx={token.x * CELL_SIZE + CELL_SIZE / 2}
                            cy={token.y * CELL_SIZE + CELL_SIZE / 2}
                            r={10}
                            fill="#facc15"
                            stroke="#fff"
                            strokeWidth="2"
                            className="drop-shadow-[0_0_10px_rgba(250,204,21,1)]"
                        />
                    </g>
                );
            }
            return null;
        })}
      </svg>
    </div>
  );
};

export default GameMapComponent;
