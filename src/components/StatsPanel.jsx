import React from 'react';
import { motion } from 'framer-motion';
import { useSimulation } from '../state/SimulationContext';

export default function StatsPanel() {
  const { state } = useSimulation();
  const { stats } = state;

  const avgLatency =
    stats.delivered > 0 ? Math.round(stats.totalLatency / stats.delivered) : 0;
  const successRate =
    stats.sent > 0 ? Math.round((stats.delivered / stats.sent) * 100) : 0;
  const lossRate = stats.sent > 0 ? Math.round((stats.lost / stats.sent) * 100) : 0;

  const statItems = [
    {
      label: 'Sent',
      value: stats.sent,
      color: '#00d4ff',
      icon: '↑',
    },
    {
      label: 'Delivered',
      value: stats.delivered,
      color: '#22c55e',
      icon: '✓',
    },
    {
      label: 'Lost',
      value: stats.lost,
      color: '#ef4444',
      icon: '✕',
    },
    {
      label: 'Avg Latency',
      value: `${avgLatency}ms`,
      color: '#f59e0b',
      icon: '⏱',
    },
  ];

  return (
    <div className="glass-card p-5 space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-white/60 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-neon-green" style={{boxShadow: '0 0 8px rgba(34,197,94,0.5)'}} />
        Metrics
      </h3>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {statItems.map((item) => (
          <div
            key={item.label}
            className="rounded-xl p-3 text-center"
            style={{
              background: `${item.color}08`,
              border: `1px solid ${item.color}20`,
            }}
          >
            <div className="text-lg mb-0.5" style={{ color: item.color }}>
              {item.icon}
            </div>
            <motion.div
              className="text-xl font-bold"
              style={{ color: item.color }}
              key={item.value}
              initial={{ scale: 1.3 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              {item.value}
            </motion.div>
            <div className="text-[10px] text-white/40 uppercase tracking-wider mt-1">
              {item.label}
            </div>
          </div>
        ))}
      </div>

      {/* Success Rate Bar */}
      <div>
        <div className="flex justify-between text-xs mb-2">
          <span className="text-white/40">Success Rate</span>
          <span
            className="font-semibold"
            style={{
              color: successRate > 75 ? '#22c55e' : successRate > 50 ? '#f59e0b' : '#ef4444',
            }}
          >
            {successRate}%
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{
              background:
                successRate > 75
                  ? 'linear-gradient(90deg, #22c55e, #34d399)'
                  : successRate > 50
                  ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                  : 'linear-gradient(90deg, #ef4444, #f87171)',
            }}
            initial={{ width: 0 }}
            animate={{ width: `${successRate}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Loss Rate Bar */}
      <div>
        <div className="flex justify-between text-xs mb-2">
          <span className="text-white/40">Loss Rate</span>
          <span
            className="font-semibold"
            style={{
              color: lossRate < 25 ? '#22c55e' : lossRate < 50 ? '#f59e0b' : '#ef4444',
            }}
          >
            {lossRate}%
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #ef4444, #dc2626)',
            }}
            initial={{ width: 0 }}
            animate={{ width: `${lossRate}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </div>
    </div>
  );
}
