import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSimulation } from '../state/SimulationContext';
import { actionTypes } from '../state/reducer';

export default function NodeConfigPopup() {
  const { state, dispatch } = useSimulation();
  const { selectedNodeId, nodes } = state;

  const node = nodes.find((n) => n.id === selectedNodeId);
  if (!node) return null;

  const handleChange = (field, value) => {
    dispatch({
      type: actionTypes.UPDATE_NODE_CONFIG,
      payload: {
        nodeId: node.id,
        updates: { [field]: Number(value) },
      },
    });
  };

  const handleClose = () => {
    dispatch({ type: actionTypes.SELECT_NODE, payload: null });
  };

  const nodeColors = {
    client: '#00d4ff',
    router: '#a855f7',
    server: '#22c55e',
  };

  const color = nodeColors[node.type];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.9 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="absolute top-4 right-4 z-50 w-72"
      >
        <div
          className="glass-card p-5"
          style={{ borderColor: `${color}40` }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}60` }}
              />
              <h3 className="text-white font-semibold text-sm">{node.label}</h3>
            </div>
            <button
              onClick={handleClose}
              className="text-white/40 hover:text-white/80 transition-colors text-lg"
            >
              ×
            </button>
          </div>

          {/* Config Fields */}
          <div className="space-y-4">
            <div>
              <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">
                Delay (ms)
              </label>
              <input
                type="range"
                min="10"
                max="500"
                value={node.delay}
                onChange={(e) => handleChange('delay', e.target.value)}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-white/40 mt-1">
                <span>10ms</span>
                <span className="text-white/70 font-medium">{node.delay}ms</span>
                <span>500ms</span>
              </div>
            </div>

            <div>
              <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">
                Processing Time (ms)
              </label>
              <input
                type="range"
                min="5"
                max="300"
                value={node.processingTime}
                onChange={(e) => handleChange('processingTime', e.target.value)}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-white/40 mt-1">
                <span>5ms</span>
                <span className="text-white/70 font-medium">{node.processingTime}ms</span>
                <span>300ms</span>
              </div>
            </div>

            <div>
              <label className="text-xs text-white/50 uppercase tracking-wider mb-1 block">
                Packet Loss (%)
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={node.packetLoss}
                onChange={(e) => handleChange('packetLoss', e.target.value)}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-white/40 mt-1">
                <span>0%</span>
                <span className="text-white/70 font-medium">{node.packetLoss}%</span>
                <span>100%</span>
              </div>
            </div>
          </div>

          {/* Node Type Badge */}
          <div className="mt-4 pt-3 border-t border-white/5">
            <span
              className="text-[10px] uppercase tracking-widest font-semibold px-2 py-1 rounded-full"
              style={{
                color: color,
                backgroundColor: `${color}15`,
                border: `1px solid ${color}30`,
              }}
            >
              {node.type}
            </span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
