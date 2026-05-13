import React from 'react';
import { motion } from 'framer-motion';
import { useSimulation } from '../state/SimulationContext';
import { actionTypes } from '../state/reducer';

export default function EnvironmentPanel() {
  const { state, dispatch } = useSimulation();
  const { config, nodes } = state;
  const clientCount = nodes.filter((n) => n.type === 'client').length;
  const routerCount = nodes.filter((n) => n.type === 'router').length;
  const serverCount = nodes.filter((n) => n.type === 'server').length;

  return (
    <div className="glass-card p-5 space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-white/60 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-neon-purple" style={{boxShadow: '0 0 8px rgba(168,85,247,0.5)'}} />
        Environment
      </h3>

      {/* Add Node Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <motion.button
          onClick={() => dispatch({ type: actionTypes.ADD_NODE, payload: { type: 'client' } })}
          className="py-2.5 px-3 rounded-xl text-xs font-semibold transition-all"
          style={{
            background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.1), rgba(0, 212, 255, 0.05))',
            border: '1px solid rgba(0, 212, 255, 0.3)',
            color: '#00d4ff',
          }}
          whileHover={{ scale: 1.02, boxShadow: '0 0 15px rgba(0, 212, 255, 0.3)' }}
          whileTap={{ scale: 0.98 }}
        >
          + Add Client
        </motion.button>
        <motion.button
          onClick={() => dispatch({ type: actionTypes.ADD_NODE, payload: { type: 'server' } })}
          className="py-2.5 px-3 rounded-xl text-xs font-semibold transition-all"
          style={{
            background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(34, 197, 94, 0.05))',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            color: '#22c55e',
          }}
          whileHover={{ scale: 1.02, boxShadow: '0 0 15px rgba(34, 197, 94, 0.3)' }}
          whileTap={{ scale: 0.98 }}
        >
          + Add Server
        </motion.button>
      </div>
      
      <div className="flex gap-2">
        <motion.button
          onClick={() => dispatch({ type: actionTypes.ADD_NODE, payload: { type: 'router' } })}
          className="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all"
          style={{
            background: 'linear-gradient(135deg, #a855f720, #ec489920)',
            border: '1px solid rgba(168, 85, 247, 0.3)',
            color: '#a855f7',
          }}
          whileHover={{ scale: 1.02, boxShadow: '0 0 15px rgba(168, 85, 247, 0.3)' }}
          whileTap={{ scale: 0.98 }}
        >
          + Add Router
        </motion.button>

        <motion.button
          onClick={() => dispatch({ type: actionTypes.GENERATE_RANDOM_NETWORK })}
          className="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#fff',
          }}
          whileHover={{ scale: 1.02, boxShadow: '0 0 15px rgba(255, 255, 255, 0.2)' }}
          whileTap={{ scale: 0.98 }}
        >
          ⟳ Auto Gen
        </motion.button>
      </div>

      {/* Node counts */}
      <div className="flex items-center justify-between text-[11px] text-white/40 px-1">
        <span className="text-neon-blue">{clientCount} Clients</span>
        <span className="text-neon-purple">{routerCount} Routers</span>
        <span className="text-neon-green">{serverCount} Servers</span>
      </div>

      <div className="h-px bg-white/5" />

      {/* Global Packet Loss */}
      <div>
        <label className="text-xs text-white/50 uppercase tracking-wider mb-2 block">
          Global Packet Loss
        </label>
        <input
          type="range"
          min="0"
          max="100"
          value={config.packetLossPercent}
          onChange={(e) =>
            dispatch({
              type: actionTypes.SET_CONFIG,
              payload: { packetLossPercent: Number(e.target.value) },
            })
          }
          className="w-full"
        />
        <div className="flex justify-between text-xs mt-1">
          <span className="text-white/30">0%</span>
          <span
            className="font-medium"
            style={{
              color:
                config.packetLossPercent > 50
                  ? '#ef4444'
                  : config.packetLossPercent > 25
                  ? '#f59e0b'
                  : '#22c55e',
            }}
          >
            {config.packetLossPercent}%
          </span>
          <span className="text-white/30">100%</span>
        </div>
      </div>

      {/* Latency Multiplier */}
      <div>
        <label className="text-xs text-white/50 uppercase tracking-wider mb-2 block">
          Latency Multiplier
        </label>
        <input
          type="range"
          min="0.1"
          max="5"
          step="0.1"
          value={config.latencyMultiplier}
          onChange={(e) =>
            dispatch({
              type: actionTypes.SET_CONFIG,
              payload: { latencyMultiplier: Number(e.target.value) },
            })
          }
          className="w-full"
        />
        <div className="flex justify-between text-xs mt-1">
          <span className="text-white/30">0.1×</span>
          <span className="text-white/70 font-medium">{config.latencyMultiplier}×</span>
          <span className="text-white/30">5×</span>
        </div>
      </div>

      {/* Speed Multiplier */}
      <div>
        <label className="text-xs text-white/50 uppercase tracking-wider mb-2 block">
          Packet Speed
        </label>
        <input
          type="range"
          min="0.25"
          max="4"
          step="0.25"
          value={config.speedMultiplier}
          onChange={(e) =>
            dispatch({
              type: actionTypes.SET_CONFIG,
              payload: { speedMultiplier: Number(e.target.value) },
            })
          }
          className="w-full"
        />
        <div className="flex justify-between text-xs mt-1">
          <span className="text-white/30">0.25×</span>
          <span className="text-white/70 font-medium">{config.speedMultiplier}×</span>
          <span className="text-white/30">4×</span>
        </div>
      </div>
    </div>
  );
}
