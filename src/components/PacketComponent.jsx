import React from 'react';
import { motion } from 'framer-motion';

export default function PacketComponent({ packet, nodePositions }) {
  const targetPos = nodePositions[packet.path[packet.currentStep]];

  if (!targetPos) return null;

  const isLost = packet.status === 'lost';
  const isDelivered = packet.status === 'delivered';
  const isProcessing = packet.status === 'processing';
  const isResponse = packet.direction === 'backward';

  // Request = Blue, Response = Green
  const baseColor = isResponse ? '#22c55e' : '#00d4ff';
  const color = isLost ? '#ef4444' : baseColor;
  const activeColor = isDelivered && !isResponse ? '#22c55e' : color;

  const glowColor = isLost
    ? 'rgba(239, 68, 68, 0.6)'
    : isResponse
    ? 'rgba(34, 197, 94, 0.6)'
    : 'rgba(0, 212, 255, 0.6)';

  const springTransition = { type: 'spring', stiffness: 80, damping: 15 };
  const lostTransition = { duration: 0.8, ease: 'easeOut' };

  return (
    <motion.g>
      {/* Ripple trail on the canvas (not tied to the moving group) */}
      {!isLost && !isProcessing && !isDelivered && (
        <circle
          cx={targetPos.x}
          cy={targetPos.y}
          r={12}
          fill="none"
          stroke={activeColor}
          strokeWidth="1"
          opacity="0.3"
        >
          <animate attributeName="r" from="6" to="24" dur="0.8s" repeatCount="1" />
          <animate attributeName="opacity" from="0.5" to="0" dur="0.8s" repeatCount="1" />
        </circle>
      )}

      {/* Single moving group: packet dot + tooltip move together */}
      <motion.g
        initial={{ x: targetPos.x, y: targetPos.y, opacity: 1, scale: 1 }}
        animate={
          isLost
            ? { x: targetPos.x, y: targetPos.y, opacity: 0, scale: 2 }
            : { x: targetPos.x, y: targetPos.y, opacity: 1, scale: 1 }
        }
        transition={isLost ? lostTransition : springTransition}
        style={{ filter: `drop-shadow(0 0 8px ${glowColor})` }}
      >
        {/* Main packet dot */}
        <circle r={7} fill={activeColor} cx={0} cy={0} />

        {/* Inner glow */}
        {!isLost && (
          <circle
            r={3}
            cx={0}
            cy={0}
            fill="white"
            opacity={isProcessing ? 0.4 : 0.8}
          />
        )}

        {/* Tooltip - always anchored to (0,0) of the group = packet center */}
        {!isLost && (
          <g>
            {/* Background pill */}
            <rect
              x="-36"
              y="-30"
              width="72"
              height="16"
              rx="8"
              fill="rgba(0,0,0,0.75)"
              stroke={isResponse ? 'rgba(34,197,94,0.35)' : 'rgba(0,212,255,0.35)'}
              strokeWidth="1"
            />

            {/* Packet ID */}
            <text
              x="0"
              y="-19"
              textAnchor="middle"
              fill={isResponse ? '#4ade80' : '#38bdf8'}
              fontSize="9"
              fontWeight="bold"
              fontFamily="Inter, system-ui, sans-serif"
            >
              {packet.displayId}
            </text>

            {/* Destination hint - shown only while in transit */}
            {!isDelivered && (
              <text
                x="0"
                y="-43"
                textAnchor="middle"
                fill="rgba(255,255,255,0.65)"
                fontSize="8"
                fontFamily="Inter, system-ui, sans-serif"
              >
                {isResponse ? `To ${packet.sourceLabel}` : `To ${packet.destLabel}`}
              </text>
            )}

            {/* Processing label */}
            {isProcessing && (
              <text
                x="0"
                y="20"
                textAnchor="middle"
                fill="#00d4ff"
                fontSize="9"
                fontWeight="bold"
                fontFamily="Inter, system-ui, sans-serif"
              >
                Processing...
              </text>
            )}

            {/* ACK label for response packets */}
            {isResponse && !isProcessing && (
              <text
                x="0"
                y="20"
                textAnchor="middle"
                fill="#22c55e"
                fontSize="9"
                fontWeight="600"
                fontFamily="Inter, system-ui, sans-serif"
              >
                ACK
              </text>
            )}
          </g>
        )}
      </motion.g>

      {/* Lost X marker - stays at last known position */}
      {isLost && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 1, ease: 'easeOut' }}
        >
          <line
            x1={targetPos.x - 8} y1={targetPos.y - 8}
            x2={targetPos.x + 8} y2={targetPos.y + 8}
            stroke="#ef4444" strokeWidth="3" strokeLinecap="round"
          />
          <line
            x1={targetPos.x + 8} y1={targetPos.y - 8}
            x2={targetPos.x - 8} y2={targetPos.y + 8}
            stroke="#ef4444" strokeWidth="3" strokeLinecap="round"
          />
        </motion.g>
      )}
    </motion.g>
  );
}
