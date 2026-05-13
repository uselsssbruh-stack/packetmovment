import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSimulation } from '../state/SimulationContext';

const logColors = {
  sent: { color: '#00d4ff', bg: 'rgba(0, 212, 255, 0.08)', icon: '↑' },
  delivered: { color: '#22c55e', bg: 'rgba(34, 197, 94, 0.08)', icon: '✓' },
  lost: { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.08)', icon: '✕' },
  info: { color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.05)', icon: 'ℹ' },
};

export default function LogsPanel() {
  const { state } = useSimulation();
  const scrollRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.logs]);

  const recentLogs = state.logs.slice(-100); // Show last 100 logs

  // Function to stylize PKT-1, IPs, and Router names
  const renderMessage = (msg) => {
    // Split message by PKT-XX, IPs, or Router names to colorize them
    const parts = msg.split(/(PKT-\d+|[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}|Router \d+|Client \d+|Server \d+)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('PKT-')) {
        return <span key={index} className="text-white font-bold">{part}</span>;
      }
      if (part.match(/^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}$/)) {
        return <span key={index} className="text-white/50">{part}</span>;
      }
      if (part.startsWith('Router') || part.startsWith('Client') || part.startsWith('Server')) {
         return <span key={index} className="text-white/80 font-medium">{part}</span>;
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="glass-card flex flex-col h-full bg-[#111128]/80 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between p-3 border-b border-white/5 bg-white/5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-white/60 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan" style={{boxShadow: '0 0 8px rgba(6,182,212,0.8)'}} />
          Network Event Log
        </h3>
        <span className="text-[10px] text-white/30 font-mono">{state.logs.length} events</span>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-2 space-y-1 min-h-[150px]"
        style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}
      >
        {recentLogs.length === 0 ? (
          <div className="h-full flex items-center justify-center text-white/20 text-xs text-center p-4">
            Network idle. Send a packet or generate a topology to begin.
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {recentLogs.map((log) => {
              const style = logColors[log.type] || logColors.info;
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -10, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  transition={{ duration: 0.2 }}
                  className="flex items-start gap-2 py-1.5 px-2 rounded text-[11px] leading-tight"
                  style={{ backgroundColor: style.bg, borderLeft: `2px solid ${style.color}60` }}
                >
                  <span className="text-white/40 flex-shrink-0 font-mono text-[9px] mt-0.5 w-[50px]">
                    {log.timestamp}
                  </span>
                  <span
                    className="flex-shrink-0 w-3 text-center font-bold"
                    style={{ color: style.color }}
                  >
                    {style.icon}
                  </span>
                  <span className="flex-1 drop-shadow-sm" style={{ color: style.color }}>
                    {renderMessage(log.message)}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
