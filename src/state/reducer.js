// Simple ID generator
let idCounter = 0;
export const generateId = () => `id_${Date.now()}_${idCounter++}`;

// ID generator for packets to have short readable IDs (e.g., PKT-1)
let packetCounter = 1;
export const generatePacketId = () => `PKT-${packetCounter++}`;

const getRandomIP = (type) => {
  if (type === 'client') {
    return `192.168.1.${Math.floor(Math.random() * 240) + 10}`;
  } else if (type === 'server') {
    return `${Math.floor(Math.random() * 220) + 10}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  }
  return `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
};

// Initial nodes
const createDefaultNodes = () => [
  {
    id: 'client_1',
    type: 'client',
    label: 'Client 1',
    ip: '192.168.1.100',
    delay: 50,
    processingTime: 20,
    packetLoss: 0,
    queuedPackets: 0,
  },
  {
    id: 'server_1',
    type: 'server',
    label: 'Server 1',
    ip: '203.0.113.50',
    delay: 50,
    processingTime: 20,
    packetLoss: 0,
    queuedPackets: 0,
  },
];

// Graph connection logic:
// Clients connect to all Routers
// Routers connect to all other Routers and all Servers
const createEdgesFromNodes = (nodes) => {
  const edges = [];
  const clients = nodes.filter(n => n.type === 'client');
  const routers = nodes.filter(n => n.type === 'router');
  const servers = nodes.filter(n => n.type === 'server');

  // If no routers, clients connect directly to servers
  if (routers.length === 0) {
    clients.forEach(c => {
      servers.forEach(s => {
        edges.push({ id: `edge_${c.id}_${s.id}`, from: c.id, to: s.id });
      });
    });
    return edges;
  }

  // Clients -> Routers
  clients.forEach(c => {
    // connect to a random subset of routers, or all if few
    const targetRouters = routers.sort(() => 0.5 - Math.random()).slice(0, Math.max(1, Math.ceil(routers.length / 2)));
    targetRouters.forEach(r => edges.push({ id: `edge_${c.id}_${r.id}`, from: c.id, to: r.id }));
  });

  // Routers -> Routers (mesh)
  for (let i = 0; i < routers.length; i++) {
    for (let j = i + 1; j < routers.length; j++) {
      if (Math.random() > 0.3) { // 70% chance to connect
        edges.push({ id: `edge_${routers[i].id}_${routers[j].id}`, from: routers[i].id, to: routers[j].id });
        edges.push({ id: `edge_${routers[j].id}_${routers[i].id}`, from: routers[j].id, to: routers[i].id });
      }
    }
  }

  // Routers -> Servers
  servers.forEach(s => {
    const sourceRouters = routers.sort(() => 0.5 - Math.random()).slice(0, Math.max(1, Math.ceil(routers.length / 2)));
    sourceRouters.forEach(r => edges.push({ id: `edge_${r.id}_${s.id}`, from: r.id, to: s.id }));
  });

  return edges;
};

export const initialState = {
  nodes: createDefaultNodes(),
  edges: createEdgesFromNodes(createDefaultNodes()),
  packets: [],
  stats: {
    sent: 0,
    delivered: 0,
    lost: 0,
    totalLatency: 0,
  },
  logs: [],
  config: {
    packetLossPercent: 10,
    latencyMultiplier: 1,
    speedMultiplier: 1,
    autoSend: false,
    autoSendInterval: 2000,
  },
  selectedNodeId: null,
  nextRouterId: 1,
  nextClientId: 2,
  nextServerId: 2,
};

export const actionTypes = {
  ADD_NODE: 'ADD_NODE',
  REMOVE_NODE: 'REMOVE_NODE',
  UPDATE_NODE_CONFIG: 'UPDATE_NODE_CONFIG',
  SEND_PACKET: 'SEND_PACKET',
  UPDATE_PACKET: 'UPDATE_PACKET',
  REMOVE_PACKET: 'REMOVE_PACKET',
  PACKET_DELIVERED: 'PACKET_DELIVERED',
  PACKET_LOST: 'PACKET_LOST',
  UPDATE_NODE_QUEUE: 'UPDATE_NODE_QUEUE',
  ADD_LOG: 'ADD_LOG',
  SET_CONFIG: 'SET_CONFIG',
  SELECT_NODE: 'SELECT_NODE',
  GENERATE_RANDOM_NETWORK: 'GENERATE_RANDOM_NETWORK',
  RESET: 'RESET',
};

export function simulationReducer(state, action) {
  switch (action.type) {
    case actionTypes.ADD_NODE: {
      const { type } = action.payload; // 'client', 'server', or 'router'
      const id = generateId();
      
      let label = '';
      let nextIdState = {};
      
      if (type === 'client') {
        label = `Client ${state.nextClientId}`;
        nextIdState = { nextClientId: state.nextClientId + 1 };
      } else if (type === 'server') {
        label = `Server ${state.nextServerId}`;
        nextIdState = { nextServerId: state.nextServerId + 1 };
      } else {
        label = `Router ${state.nextRouterId}`;
        nextIdState = { nextRouterId: state.nextRouterId + 1 };
      }

      const newNode = {
        id,
        type,
        label,
        ip: getRandomIP(type),
        delay: Math.floor(Math.random() * 150) + 50,
        processingTime: Math.floor(Math.random() * 80) + 20,
        packetLoss: type === 'router' ? Math.floor(Math.random() * 10) : 0,
        queuedPackets: 0,
      };

      const newNodes = [...state.nodes, newNode];
      const newEdges = createEdgesFromNodes(newNodes);

      const timestamp = new Date().toLocaleTimeString();
      return {
        ...state,
        ...nextIdState,
        nodes: newNodes,
        edges: newEdges,
        logs: [
          ...state.logs,
          { id: generateId(), timestamp, type: 'info', message: `Added ${newNode.label} (${newNode.ip})` },
        ],
      };
    }

    case actionTypes.REMOVE_NODE: {
      const { nodeId } = action.payload;
      const nodeToRemove = state.nodes.find((n) => n.id === nodeId);
      if (!nodeToRemove) return state;

      // Prevent removing the last client or last server
      if (nodeToRemove.type === 'client' && state.nodes.filter(n => n.type === 'client').length <= 1) return state;
      if (nodeToRemove.type === 'server' && state.nodes.filter(n => n.type === 'server').length <= 1) return state;

      const newNodes = state.nodes.filter((n) => n.id !== nodeId);
      const newEdges = createEdgesFromNodes(newNodes);

      const timestamp = new Date().toLocaleTimeString();
      return {
        ...state,
        nodes: newNodes,
        edges: newEdges,
        selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
        logs: [
          ...state.logs,
          { id: generateId(), timestamp, type: 'info', message: `Removed ${nodeToRemove.label}` },
        ],
      };
    }

    case actionTypes.UPDATE_NODE_CONFIG: {
      const { nodeId, updates } = action.payload;
      return {
        ...state,
        nodes: state.nodes.map((n) => (n.id === nodeId ? { ...n, ...updates } : n)),
      };
    }
    
    case actionTypes.UPDATE_NODE_QUEUE: {
      const { nodeId, change } = action.payload;
      return {
        ...state,
        nodes: state.nodes.map((n) => 
          n.id === nodeId ? { ...n, queuedPackets: Math.max(0, (n.queuedPackets || 0) + change) } : n
        ),
      };
    }

    case actionTypes.SEND_PACKET: {
      const { sourceId, destinationId, path } = action.payload;
      const srcNode = state.nodes.find(n => n.id === sourceId);
      const destNode = state.nodes.find(n => n.id === destinationId);
      
      const packetId = generatePacketId();
      const internalId = generateId();
      const timestamp = new Date().toLocaleTimeString();
      
      const newPacket = {
        id: internalId,
        displayId: packetId,
        sourceId,
        destinationId,
        sourceLabel: srcNode.label,
        destLabel: destNode.label,
        path,
        currentStep: 0,
        status: 'traveling', // traveling | processing | delivered | lost
        direction: 'forward', // forward | backward (response)
        startTime: Date.now(),
      };

      return {
        ...state,
        packets: [...state.packets, newPacket],
        stats: { ...state.stats, sent: state.stats.sent + 1 },
        logs: [
          ...state.logs,
          { id: generateId(), timestamp, type: 'sent', message: `${packetId} sent from ${srcNode.label} (${srcNode.ip}) to ${destNode.label}` },
        ],
      };
    }

    case actionTypes.UPDATE_PACKET: {
      const { packetId, updates } = action.payload;
      return {
        ...state,
        packets: state.packets.map((p) => (p.id === packetId ? { ...p, ...updates } : p)),
      };
    }

    case actionTypes.REMOVE_PACKET: {
      const { packetId } = action.payload;
      return {
        ...state,
        packets: state.packets.filter((p) => p.id !== packetId),
      };
    }

    case actionTypes.PACKET_DELIVERED: {
      const { packetId } = action.payload;
      const packet = state.packets.find((p) => p.id === packetId);
      if (!packet) return state;
      
      const latency = Date.now() - packet.startTime;
      const timestamp = new Date().toLocaleTimeString();
      
      // If it is a forward packet, getting delivered means it reached the Server.
      // If it is a backward packet, it means the ACK reached the Client.
      const isResponse = packet.direction === 'backward';
      const destLabel = isResponse ? packet.sourceLabel : packet.destLabel;

      return {
        ...state,
        packets: state.packets.map((p) =>
          p.id === packetId ? { ...p, status: 'delivered' } : p
        ),
        stats: isResponse ? state.stats : {
          ...state.stats,
          delivered: state.stats.delivered + 1,
          totalLatency: state.stats.totalLatency + latency,
        },
        logs: [
          ...state.logs,
          {
            id: generateId(),
            timestamp,
            type: 'delivered',
            message: `${packet.displayId} ${isResponse ? 'ACK ' : ''}delivered to ${destLabel} (${latency}ms)`,
          },
        ],
      };
    }

    case actionTypes.PACKET_LOST: {
      const { packetId, atNodeId } = action.payload;
      const packet = state.packets.find((p) => p.id === packetId);
      if (!packet) return state;
      
      const node = state.nodes.find(n => n.id === atNodeId);
      const timestamp = new Date().toLocaleTimeString();
      
      return {
        ...state,
        packets: state.packets.map((p) =>
          p.id === packetId ? { ...p, status: 'lost' } : p
        ),
        stats: { ...state.stats, lost: state.stats.lost + 1 },
        logs: [
          ...state.logs,
          {
            id: generateId(),
            timestamp,
            type: 'lost',
            message: `${packet.displayId} lost at ${node ? node.label : 'network'}`,
          },
        ],
      };
    }

    case actionTypes.ADD_LOG: {
      const timestamp = new Date().toLocaleTimeString();
      return {
        ...state,
        logs: [...state.logs, { id: generateId(), timestamp, ...action.payload }],
      };
    }

    case actionTypes.SET_CONFIG: {
      return {
        ...state,
        config: { ...state.config, ...action.payload },
      };
    }

    case actionTypes.SELECT_NODE: {
      return {
        ...state,
        selectedNodeId: action.payload,
      };
    }

    case actionTypes.GENERATE_RANDOM_NETWORK: {
      const routerCount = Math.floor(Math.random() * 4) + 2;
      const clientCount = Math.floor(Math.random() * 2) + 1;
      const serverCount = Math.floor(Math.random() * 2) + 1;
      
      let nextRId = state.nextRouterId;
      let nextCId = state.nextClientId;
      let nextSId = state.nextServerId;
      
      const newNodes = [];
      
      for (let i = 0; i < clientCount; i++) {
        newNodes.push({
          id: generateId(), type: 'client', label: `Client ${nextCId++}`, ip: getRandomIP('client'),
          delay: 50, processingTime: 20, packetLoss: 0, queuedPackets: 0
        });
      }
      
      for (let i = 0; i < routerCount; i++) {
        newNodes.push({
          id: generateId(), type: 'router', label: `Router ${nextRId++}`, ip: getRandomIP('router'),
          delay: Math.floor(Math.random() * 200) + 30, processingTime: Math.floor(Math.random() * 100) + 10,
          packetLoss: Math.floor(Math.random() * 15), queuedPackets: 0
        });
      }
      
      for (let i = 0; i < serverCount; i++) {
        newNodes.push({
          id: generateId(), type: 'server', label: `Server ${nextSId++}`, ip: getRandomIP('server'),
          delay: 50, processingTime: 20, packetLoss: 0, queuedPackets: 0
        });
      }

      const newEdges = createEdgesFromNodes(newNodes);
      packetCounter = 1; // reset packet IDs

      const timestamp = new Date().toLocaleTimeString();
      return {
        ...state,
        nodes: newNodes,
        edges: newEdges,
        packets: [],
        selectedNodeId: null,
        nextRouterId: nextRId,
        nextClientId: nextCId,
        nextServerId: nextSId,
        config: {
          ...state.config,
          packetLossPercent: Math.floor(Math.random() * 15) + 2,
          latencyMultiplier: +(Math.random() * 1.5 + 0.8).toFixed(1),
        },
        logs: [
          ...state.logs,
          {
            id: generateId(),
            timestamp,
            type: 'info',
            message: `Generated mesh network with ${clientCount}C, ${routerCount}R, ${serverCount}S`,
          },
        ],
      };
    }

    case actionTypes.RESET: {
      packetCounter = 1;
      const defaultNodes = createDefaultNodes();
      const timestamp = new Date().toLocaleTimeString();
      return {
        ...initialState,
        nodes: defaultNodes,
        edges: createEdgesFromNodes(defaultNodes),
        logs: [
          { id: generateId(), timestamp, type: 'info', message: 'Simulation reset' },
        ],
      };
    }

    default:
      return state;
  }
}
