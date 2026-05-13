import React, { useState, useRef, useEffect, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useSimulation } from '../state/SimulationContext';
import { useSimulationEngine } from '../hooks/useSimulation';
import NodeComponent from './NodeComponent';
import PacketComponent from './PacketComponent';
import NodeConfigPopup from './NodeConfigPopup';

export default function NetworkCanvas() {
  const { state } = useSimulation();
  const { processPacket, getNodePositions } = useSimulationEngine();
  const canvasRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 400 });
  const processedPacketsRef = useRef(new Set());

  // Resize observer
  useEffect(() => {
    const container = canvasRef.current?.parentElement;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: Math.max(400, entry.contentRect.height),
        });
      }
    });

    observer.observe(container);
    setDimensions({
      width: container.clientWidth,
      height: Math.max(400, container.clientHeight),
    });

    return () => observer.disconnect();
  }, []);

  const nodePositions = useMemo(
    () => getNodePositions(state.nodes, dimensions.width, dimensions.height),
    [state.nodes, dimensions, getNodePositions]
  );

  // Start processing new packets
  useEffect(() => {
    state.packets.forEach((packet) => {
      if (
        packet.status === 'traveling' &&
        packet.direction === 'forward' &&
        packet.currentStep === 0 &&
        !processedPacketsRef.current.has(packet.id)
      ) {
        processedPacketsRef.current.add(packet.id);
        processPacket(packet.id, state.nodes, state.config);
      }
    });

    // Cleanup old IDs
    const activeIds = new Set(state.packets.map((p) => p.id));
    for (const id of processedPacketsRef.current) {
      if (!activeIds.has(id)) {
        processedPacketsRef.current.delete(id);
      }
    }
  }, [state.packets, state.nodes, state.config, processPacket]);

  // To prevent drawing thick overlapping lines for bidirectional edges, filter unique unordered pairs for drawing
  const uniqueEdges = useMemo(() => {
    const seen = new Set();
    const unique = [];
    state.edges.forEach(e => {
      // Create an order-independent key
      const key = [e.from, e.to].sort().join('-');
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(e);
      }
    });
    return unique;
  }, [state.edges]);

  return (
    <div className="relative w-full h-full min-h-[400px]">
      <svg
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="w-full h-full"
        viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
      >
        {/* Background grid */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(255,255,255,0.02)"
              strokeWidth="1"
            />
          </pattern>
          <linearGradient id="edgeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(0, 212, 255, 0.4)" />
            <stop offset="50%" stopColor="rgba(168, 85, 247, 0.4)" />
            <stop offset="100%" stopColor="rgba(34, 197, 94, 0.4)" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width={dimensions.width} height={dimensions.height} fill="url(#grid)" />

        {/* Edge lines */}
        {uniqueEdges.map((edge) => {
          const fromPos = nodePositions[edge.from];
          const toPos = nodePositions[edge.to];
          if (!fromPos || !toPos) return null;

          // Check if this edge is active (a packet is currently traveling on it)
          const activePacket = state.packets.find(p => {
             if (p.status !== 'traveling') return false;
             
             // Forward direction
             if (p.direction === 'forward' && p.currentStep < p.path.length - 1) {
                const stepFrom = p.path[p.currentStep];
                const stepTo = p.path[p.currentStep + 1];
                return (stepFrom === edge.from && stepTo === edge.to) || (stepFrom === edge.to && stepTo === edge.from);
             }
             // Backward direction (response)
             if (p.direction === 'backward' && p.currentStep < p.path.length - 1) {
                const stepFrom = p.path[p.currentStep];
                const stepTo = p.path[p.currentStep + 1];
                return (stepFrom === edge.from && stepTo === edge.to) || (stepFrom === edge.to && stepTo === edge.from);
             }
             return false;
          });

          const isHighlight = !!activePacket;

          return (
            <g key={edge.id}>
              {/* Background line */}
              <line
                x1={fromPos.x}
                y1={fromPos.y}
                x2={toPos.x}
                y2={toPos.y}
                stroke={isHighlight ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.04)"}
                strokeWidth={isHighlight ? "3" : "2"}
                strokeLinecap="round"
                style={{ transition: 'all 0.3s ease' }}
              />
              
              {/* Highlight line with flow animation if active */}
              {isHighlight && (
                <line
                  x1={fromPos.x}
                  y1={fromPos.y}
                  x2={toPos.x}
                  y2={toPos.y}
                  stroke={activePacket?.direction === 'backward' ? "rgba(34, 197, 94, 0.6)" : "rgba(0, 212, 255, 0.6)"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="6 6"
                  filter="url(#glow)"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from={activePacket?.direction === 'backward' ? "24" : "0"}
                    to={activePacket?.direction === 'backward' ? "0" : "-24"}
                    dur="0.8s"
                    repeatCount="indefinite"
                  />
                </line>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        <AnimatePresence>
          {state.nodes.map((node) => (
            <NodeComponent
              key={node.id}
              node={node}
              position={nodePositions[node.id] || { x: 0, y: 0 }}
              isSelected={state.selectedNodeId === node.id}
            />
          ))}
        </AnimatePresence>

        {/* Packets */}
        <AnimatePresence>
          {state.packets.map((packet) => (
            <PacketComponent
              key={packet.id}
              packet={packet}
              nodePositions={nodePositions}
              nodes={state.nodes}
            />
          ))}
        </AnimatePresence>
      </svg>

      {/* Node config popup */}
      {state.selectedNodeId && <NodeConfigPopup />}
    </div>
  );
}
