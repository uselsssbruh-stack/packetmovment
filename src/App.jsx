import React from 'react';
import { SimulationProvider } from './state/SimulationContext';
import NetworkCanvas from './components/NetworkCanvas';
import ControlsPanel from './components/ControlsPanel';
import EnvironmentPanel from './components/EnvironmentPanel';
import StatsPanel from './components/StatsPanel';
import LogsPanel from './components/LogsPanel';

export default function App() {
  return (
    <SimulationProvider>
      <div className="min-h-screen bg-gradient-dark flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                style={{
                  background: 'linear-gradient(135deg, #00d4ff20, #a855f720)',
                  border: '1px solid rgba(0,212,255,0.3)',
                  boxShadow: '0 0 20px rgba(0,212,255,0.15)',
                }}>
                ⚡
              </div>
            </div>
            <div>
              <h1 className="text-lg font-bold bg-clip-text text-transparent"
                style={{
                  backgroundImage: 'linear-gradient(135deg, #00d4ff, #a855f7, #ec4899)',
                }}>
                PacketFlow Simulator
              </h1>
              <p className="text-[10px] text-white/30 uppercase tracking-widest">
                Interactive Network Visualization
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
            <span className="text-xs text-white/40">Live</span>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
          {/* Left: Canvas + Logs */}
          <div className="flex-1 flex flex-col gap-4 min-w-0">
            {/* Network Canvas */}
            <div
              className="glass-card flex-1 min-h-[300px] overflow-hidden relative"
              style={{ 
                background: 'linear-gradient(180deg, rgba(0,212,255,0.02) 0%, rgba(168,85,247,0.02) 100%)',
              }}
            >
              <div className="absolute top-3 left-4 text-[10px] text-white/20 uppercase tracking-widest">
                Network Topology
              </div>
              <NetworkCanvas />
            </div>

            {/* Logs */}
            <div className="h-[200px] lg:h-[240px] flex-shrink-0">
              <LogsPanel />
            </div>
          </div>

          {/* Right: Panels */}
          <div className="w-full lg:w-80 flex flex-col gap-4 flex-shrink-0 overflow-y-auto">
            <ControlsPanel />
            <EnvironmentPanel />
            <StatsPanel />
          </div>
        </div>
      </div>
    </SimulationProvider>
  );
}
