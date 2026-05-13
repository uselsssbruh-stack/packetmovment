import React from 'react';
import { motion } from 'framer-motion';
import { useSimulation } from '../state/SimulationContext';
import { useSimulationEngine } from '../hooks/useSimulation';
import { actionTypes } from '../state/reducer';

export default function ControlsPanel() {
  const { state, dispatch } = useSimulation();
  const { sendPacket } = useSimulationEngine();
  const { config } = state;

  return (
    <div className="glass-card p-5 space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-white/60 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-neon-blue" style={{boxShadow: '0 0 8px rgba(0,212,255,0.5)'}} />
        Controls
      </h3>

      {/* Send Packet Button */}
      <motion.button
        onClick={sendPacket}
        className="w-full py-3 px-4 rounded-xl font-semibold text-sm transition-all"
        style={{
          background: 'linear-gradient(135deg, #00d4ff20, #a855f720)',
          border: '1px solid rgba(0, 212, 255, 0.3)',
          color: '#00d4ff',
        }}
        whileHover={{
          scale: 1.02,
          boxShadow: '0 0 20px rgba(0, 212, 255, 0.3)',
        }}
        whileTap={{ scale: 0.98 }}
      >
        ⚡ Send Packet
      </motion.button>

      {/* Auto-send toggle */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-white/50">Auto Send</span>
        <button
          onClick={() =>
            dispatch({
              type: actionTypes.SET_CONFIG,
              payload: { autoSend: !config.autoSend },
            })
          }
          className={`w-10 h-5 rounded-full transition-all relative ${
            config.autoSend ? 'bg-neon-blue/30' : 'bg-white/10'
          }`}
          style={{
            border: `1px solid ${config.autoSend ? '#00d4ff50' : 'rgba(255,255,255,0.1)'}`,
          }}
        >
          <motion.div
            className="w-4 h-4 rounded-full absolute top-0.5"
            animate={{
              left: config.autoSend ? 20 : 2,
              backgroundColor: config.autoSend ? '#00d4ff' : '#666',
            }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        </button>
      </div>

      {/* Auto-send interval */}
      {config.autoSend && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
        >
          <label className="text-xs text-white/40 block mb-1">
            Interval: {config.autoSendInterval}ms
          </label>
          <input
            type="range"
            min="500"
            max="5000"
            step="100"
            value={config.autoSendInterval}
            onChange={(e) =>
              dispatch({
                type: actionTypes.SET_CONFIG,
                payload: { autoSendInterval: Number(e.target.value) },
              })
            }
            className="w-full"
          />
        </motion.div>
      )}

      {/* Reset Button */}
      <motion.button
        onClick={() => dispatch({ type: actionTypes.RESET })}
        className="w-full py-2 px-4 rounded-xl text-xs font-medium transition-all"
        style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          color: '#ef4444',
        }}
        whileHover={{
          scale: 1.02,
          boxShadow: '0 0 15px rgba(239, 68, 68, 0.2)',
        }}
        whileTap={{ scale: 0.98 }}
      >
        ↺ Reset Simulation
      </motion.button>
    </div>
  );
}
