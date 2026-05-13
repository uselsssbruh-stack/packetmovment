import { useCallback, useRef, useEffect } from 'react';
import { useSimulation } from '../state/SimulationContext';
import { actionTypes } from '../state/reducer';

export function useSimulationEngine() {
  const { state, dispatch } = useSimulation();
  const activePacketsRef = useRef(new Set());
  const autoSendTimerRef = useRef(null);

  // Helper function to find shortest path using BFS
  const findShortestPath = useCallback((nodes, edges, startId, endId) => {
    // Build adjacency list
    const graph = {};
    nodes.forEach(n => { graph[n.id] = []; });
    edges.forEach(e => {
      if (graph[e.from] && graph[e.to]) {
        graph[e.from].push(e.to);
        // Assuming unidirectional edges for simpler logic, 
        // but we generated them bidirectionally for routers in reducer
      }
    });

    // BFS
    const queue = [[startId]];
    const visited = new Set([startId]);

    while (queue.length > 0) {
      const path = queue.shift();
      const node = path[path.length - 1];

      if (node === endId) return path;

      const neighbors = graph[node] || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push([...path, neighbor]);
        }
      }
    }

    return null; // No path found
  }, []);

  const getNodePositions = useCallback((nodes, canvasWidth, canvasHeight) => {
    // Advanced positioning logic for mesh networks
    const Padding = 80;
    const clients = nodes.filter(n => n.type === 'client');
    const servers = nodes.filter(n => n.type === 'server');
    const routers = nodes.filter(n => n.type === 'router');

    const positions = {};

    // Position clients on the left
    clients.forEach((c, i) => {
      positions[c.id] = {
        x: Padding,
        y: canvasHeight / 2 + (i - (clients.length - 1) / 2) * 100,
      };
    });

    // Position servers on the right
    servers.forEach((s, i) => {
      positions[s.id] = {
        x: canvasWidth - Padding,
        y: canvasHeight / 2 + (i - (servers.length - 1) / 2) * 100,
      };
    });

    // Position routers in the middle area
    if (routers.length > 0) {
      const midX = canvasWidth / 2;
      const routerAreaWidth = canvasWidth - Padding * 4;
      
      if (routers.length === 1) {
        positions[routers[0].id] = { x: midX, y: canvasHeight / 2 };
      } else {
        // Distribute routers in a grid-like or staggered fashion
        const cols = Math.ceil(Math.sqrt(routers.length));
        const rows = Math.ceil(routers.length / cols);
        
        routers.forEach((r, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          
          const spacingX = cols > 1 ? routerAreaWidth / (cols - 1) : 0;
          const spacingY = 120;
          
          const startX = midX - (cols > 1 ? routerAreaWidth / 2 : 0);
          
          positions[r.id] = {
            x: startX + col * spacingX,
            y: canvasHeight / 2 + (row - (rows - 1) / 2) * spacingY + (col % 2 === 0 ? 0 : 40), // Staggered Y
          };
        });
      }
    }

    return positions;
  }, []);

  const sendPacket = useCallback(() => {
    // Pick random client and server
    const clients = state.nodes.filter(n => n.type === 'client');
    const servers = state.nodes.filter(n => n.type === 'server');
    
    if (clients.length === 0 || servers.length === 0) {
      alert("Need at least one Client and one Server to send packets.");
      return;
    }

    const sourceId = clients[Math.floor(Math.random() * clients.length)].id;
    const destinationId = servers[Math.floor(Math.random() * servers.length)].id;

    const path = findShortestPath(state.nodes, state.edges, sourceId, destinationId);

    if (!path) {
      dispatch({
        type: actionTypes.ADD_LOG,
        payload: { type: 'lost', message: `No route found from Client to Server` }
      });
      return;
    }

    dispatch({ 
      type: actionTypes.SEND_PACKET,
      payload: { sourceId, destinationId, path } 
    });
  }, [state.nodes, state.edges, dispatch, findShortestPath]);

  const processPacket = useCallback(
    async (packetId, nodes, config) => {
      const statePacket = state.packets.find(p => p.id === packetId);
      if (!statePacket) return;
      if (activePacketsRef.current.has(packetId)) return;
      
      activePacketsRef.current.add(packetId);

      const path = statePacket.path;
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

      // Internal function to traverse a given path (forward or backward)
      const traversePath = async (currentPath, isResponse) => {
        for (let step = 1; step < currentPath.length; step++) {
          const currentNodeId = currentPath[step];
          const currentNode = nodes.find(n => n.id === currentNodeId);
          if (!currentNode) break;

          // 1. Travel Phase: Moving toward the node
          dispatch({
            type: actionTypes.UPDATE_PACKET,
            payload: { packetId, updates: { currentStep: step, status: 'traveling' } },
          });

          const travelDelay = (currentNode.delay * config.latencyMultiplier) / config.speedMultiplier;
          await sleep(travelDelay);

          // Check packet loss at this node (don't drop at the exact final destination node if it's Client/Server)
          // Actually, packet loss usually happens ON the link or IN the queue of routers.
          const effectiveLoss = Math.min(100, currentNode.packetLoss + config.packetLossPercent);
          const lossRoll = Math.random() * 100;

          if (lossRoll < effectiveLoss && currentNode.type === 'router') {
            dispatch({
              type: actionTypes.PACKET_LOST,
              payload: { packetId, atNodeId: currentNodeId },
            });
            await sleep(800);
            return false; // Packet lost
          }

          // 2. Queue Phase: Log arrival and increment queue size
          dispatch({
            type: actionTypes.ADD_LOG,
            payload: {
              type: 'info',
              message: `${statePacket.displayId} reached ${currentNode.label} (Queuing)`,
            },
          });
          
          dispatch({
            type: actionTypes.UPDATE_NODE_QUEUE,
            payload: { nodeId: currentNodeId, change: 1 }
          });
          
          dispatch({
            type: actionTypes.UPDATE_PACKET,
            payload: { packetId, updates: { status: 'processing' } },
          });

          // Simulate waiting in line based on current queue length (optional advanced feature, simplified here)
          const processingDelay = (currentNode.processingTime / config.speedMultiplier) * (Math.max(1, currentNode.queuedPackets || 1));
          
          await sleep(processingDelay);

          // Done processing
          dispatch({
            type: actionTypes.UPDATE_NODE_QUEUE,
            payload: { nodeId: currentNodeId, change: -1 }
          });

          // Log processing completion
          if (currentNode.type === 'router') {
             dispatch({
                type: actionTypes.ADD_LOG,
                payload: {
                  type: 'info',
                  message: `${statePacket.displayId} processed at ${currentNode.label} (${Math.round(processingDelay)}ms)`,
                },
              });
          }
        }
        return true; // Successfully delivered
      };

      // == 1. Forward Journey ========================================
      const deliveredForward = await traversePath(path, false);
      
      if (!deliveredForward) {
        dispatch({ type: actionTypes.REMOVE_PACKET, payload: { packetId } });
        activePacketsRef.current.delete(packetId);
        return;
      }

      // Delivered to Server
      dispatch({ type: actionTypes.PACKET_DELIVERED, payload: { packetId } });
      await sleep(400);

      // == 2. Backward Journey (Response ACK) ========================
      const backwardPath = [...path].reverse();
      
      dispatch({
        type: actionTypes.UPDATE_PACKET,
        payload: { 
          packetId, 
          updates: { 
            direction: 'backward', 
            path: backwardPath, 
            currentStep: 0, 
            status: 'traveling' 
          } 
        },
      });

      const deliveredBackward = await traversePath(backwardPath, true);
      
      if (deliveredBackward) {
        dispatch({ type: actionTypes.PACKET_DELIVERED, payload: { packetId } });
      }

      // Cleanup
      await sleep(300);
      dispatch({ type: actionTypes.REMOVE_PACKET, payload: { packetId } });
      activePacketsRef.current.delete(packetId);
      
    },
    [dispatch, state.packets, state.nodes, state.edges, findShortestPath]
  );

  // Auto-send handler
  useEffect(() => {
    if (state.config.autoSend) {
      autoSendTimerRef.current = setInterval(() => {
        sendPacket();
      }, state.config.autoSendInterval);
    } else {
      if (autoSendTimerRef.current) {
        clearInterval(autoSendTimerRef.current);
        autoSendTimerRef.current = null;
      }
    }

    return () => {
      if (autoSendTimerRef.current) {
        clearInterval(autoSendTimerRef.current);
      }
    };
  }, [state.config.autoSend, state.config.autoSendInterval, sendPacket]);

  return {
    sendPacket,
    processPacket,
    getNodePositions,
  };
}
