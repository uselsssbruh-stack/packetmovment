import React from 'react';
import { motion } from 'framer-motion';
import { useSimulation } from '../state/SimulationContext';

const nodeIcons = {
  client: (
    <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8">
      <rect x="2" y="3" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <line x1="12" y1="17" x2="12" y2="21" stroke="currentColor" strokeWidth="1.5" />
      <line x1="8" y1="21" x2="16" y2="21" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="10" r="2" fill="currentColor" opacity="0.6" />
    </svg>
  ),
  router: (
    <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 3v18M3 12h18" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <circle cx="12" cy="12" r="3" fill="currentColor" opacity="0.5" />
      <circle cx="12" cy="5" r="1.5" fill="currentColor" />
      <circle cx="12" cy="19" r="1.5" fill="currentColor" />
      <circle cx="5" cy="12" r="1.5" fill="currentColor" />
      <circle cx="19" cy="12" r="1.5" fill="currentColor" />
    </svg>
  ),
  server: (
    <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8">
      <rect x="4" y="2" width="16" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="4" y="9" width="16" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="4" y="16" width="16" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7" cy="5" r="1" fill="#22c55e" />
      <circle cx="7" cy="12" r="1" fill="#22c55e" />
      <circle cx="7" cy="19" r="1" fill="#22c55e" />
      <line x1="10" y1="5" x2="17" y2="5" stroke="currentColor" strokeWidth="1" opacity="0.4" />
      <line x1="10" y1="12" x2="17" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.4" />
      <line x1="10" y1="19" x2="17" y2="19" stroke="currentColor" strokeWidth="1" opacity="0.4" />
    </svg>
  ),
};

const nodeColors = {
  client: { bg: 'rgba(0, 212, 255, 0.15)', border: '#00d4ff', text: '#00d4ff' },
  router: { bg: 'rgba(168, 85, 247, 0.15)', border: '#a855f7', text: '#a855f7' },
  server: { bg: 'rgba(34, 197, 94, 0.15)', border: '#22c55e', text: '#22c55e' },
};

export default function NodeComponent({ node, position, isSelected }) {
  const { state, dispatch } = useSimulation();
  const colors = nodeColors[node.type];
  
  // Calculate total queued packets if this is a router
  const queuedPacketsCount = node.queuedPackets || 0;
  const isProcessing = queuedPacketsCount > 0;

  const handleClick = (e) => {
    e.stopPropagation();
    dispatch({
      type: 'SELECT_NODE',
      payload: node.id === isSelected ? null : node.id,
    });
  };

  return (
    <motion.g
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
    >
      {/* Outer glow ring */}
      <circle
        cx={position.x}
        cy={position.y}
        r={42}
        fill="none"
        stroke={colors.border}
        strokeWidth="1"
        opacity={isProcessing ? "0.6" : "0.2"}
      >
        <animate 
          attributeName="r" 
          values={isProcessing ? "42;52;42" : "42;48;42"} 
          dur={isProcessing ? "1s" : "3s"} 
          repeatCount="indefinite" 
        />
        <animate 
          attributeName="opacity" 
          values={isProcessing ? "0.6;0.2;0.6" : "0.2;0.1;0.2"} 
          dur={isProcessing ? "1s" : "3s"} 
          repeatCount="indefinite" 
        />
      </circle>

      {/* Main node circle */}
      <motion.circle
        cx={position.x}
        cy={position.y}
        r={36}
        fill={colors.bg}
        stroke={colors.border}
        strokeWidth={isSelected ? 2.5 : 1.5}
        style={{ cursor: 'pointer', filter: `drop-shadow(0 0 ${isProcessing ? '16px' : '8px'} ${colors.border}60)` }}
        onClick={handleClick}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
      />

      {/* Selected pulse ring */}
      {isSelected && (
        <circle
          cx={position.x}
          cy={position.y}
          r={40}
          fill="none"
          stroke={colors.border}
          strokeWidth="2"
          opacity="0.4"
        >
          <animate attributeName="r" values="38;44;38" dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.4;0.1;0.4" dur="1.5s" repeatCount="indefinite" />
        </circle>
      )}

      {/* Queue Indicator (Visual Stack) */}
      {isProcessing && (
        <g>
          {Array.from({ length: Math.min(3, queuedPacketsCount) }).map((_, i) => (
            <circle
              key={i}
              cx={position.x + 28}
              cy={position.y - 10 - i * 8}
              r={4}
              fill="#00d4ff"
              opacity={1 - i * 0.2}
            />
          ))}
          {queuedPacketsCount > 3 && (
            <text
              x={position.x + 36}
              y={position.y - 18}
              fill="#00d4ff"
              fontSize="10"
              fontWeight="bold"
            >
              +{queuedPacketsCount - 3}
            </text>
          )}
        </g>
      )}

      {/* Icon */}
      <foreignObject
        x={position.x - 16}
        y={position.y - 16}
        width={32}
        height={32}
        style={{ pointerEvents: 'none', color: colors.text }}
      >
        {nodeIcons[node.type]}
      </foreignObject>
      
      {/* Role Badge (Sender/Receiver) */}
      {node.type !== 'router' && (
        <rect
          x={position.x - 24}
          y={position.y - 50}
          width={48}
          height={14}
          rx={4}
          fill={colors.bg}
          stroke={colors.border}
          strokeWidth={1}
        />
      )}
      {node.type !== 'router' && (
        <text
          x={position.x}
          y={position.y - 40}
          textAnchor="middle"
          fill={colors.text}
          fontSize="9"
          fontWeight="bold"
          fontFamily="Inter, system-ui, sans-serif"
          letterSpacing="0.05em"
        >
          {node.type === 'client' ? 'SENDER' : 'RECEIVER'}
        </text>
      )}

      {/* Label */}
      <text
        x={position.x}
        y={position.y + 55}
        textAnchor="middle"
        fill={colors.text}
        fontSize="12"
        fontWeight="600"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {node.label}
      </text>

      {/* IP Address */}
      <text
        x={position.x}
        y={position.y + 70}
        textAnchor="middle"
        fill="rgba(255,255,255,0.6)"
        fontSize="10"
        fontFamily="Inter, system-ui, monospace"
        letterSpacing="0.05em"
      >
        {node.ip}
      </text>

      {/* Remove button */}
      <g
        onClick={(e) => {
          e.stopPropagation();
          dispatch({ type: 'REMOVE_NODE', payload: { nodeId: node.id } });
        }}
        style={{ cursor: 'pointer' }}
      >
        <circle
          cx={position.x + 28}
          cy={position.y - 28}
          r={10}
          fill="rgba(239, 68, 68, 0.2)"
          stroke="#ef4444"
          strokeWidth="1"
        />
        <text
          x={position.x + 28}
          y={position.y - 24}
          textAnchor="middle"
          fill="#ef4444"
          fontSize="14"
          fontWeight="bold"
        >
          ×
        </text>
      </g>
    </motion.g>
  );
}
