# Packet Movement

A visual packet routing and movement simulator built with React and Vite. Visualize how data packets move through networks, understand routing algorithms, and explore network topology in real-time.

## Overview

Packet Movement is an interactive educational tool that visualizes the movement of data packets through computer networks. It demonstrates fundamental networking concepts including packet routing, network topology, and data transmission paths with smooth animations and interactive visualization.

## Features

- **Interactive Network Visualization**: Visual representation of network nodes and connections
- **Packet Animation**: Watch packets move through the network in real-time
- **Routing Algorithms**: Implement and visualize various routing strategies
- **Network Topology**: Create and modify network structures
- **Real-Time Simulation**: Live packet movement and flow visualization
- **Performance Metrics**: Track packet delivery and network statistics
- **Smooth Animations**: Framer Motion for fluid packet transitions
- **Responsive Design**: Works seamlessly on all devices

## Tech Stack

- **Frontend Framework**: React 19.2
- **Build Tool**: Vite 8.0
- **Styling**: Tailwind CSS 4.2
- **Animation**: Framer Motion 12.38
- **Language**: JavaScript (JSX)
- **Linting**: ESLint with React rules

## Installation

### Prerequisites
- Node.js 16+ and npm

### Setup

1. Clone the repository:
```bash
git clone git@github.com:uselsssbruh-stack/packetmovment.git
cd packetmovment
```

2. Install dependencies:
```bash
npm install
```

## Usage

### Development Mode

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:5173`

### Production Build

```bash
npm run build
```

### Lint Code

```bash
npm run lint
```

### Preview Build

```bash
npm run preview
```

## Project Structure

```
packetmovment/
├── src/
│   ├── components/      # React components for visualization
│   ├── App.jsx          # Main application component
│   ├── main.jsx         # Application entry point
│   └── index.css        # Global styles
├── public/              # Static assets
├── index.html           # HTML entry point
├── vite.config.js       # Vite configuration
├── eslint.config.js     # ESLint configuration
├── package.json         # Project metadata and dependencies
└── README.md
```

## Network Concepts

### Packet Routing
- **Source Node**: Origin of packet transmission
- **Destination Node**: Target endpoint
- **Intermediate Nodes**: Routers and switches along the path
- **Routing Protocols**: Rules for determining packet paths

### Routing Algorithms

1. **Shortest Path**: Finds the minimum hop count route
2. **Dijkstra's Algorithm**: Weighted shortest path
3. **Breadth-First Search**: Unweighted shortest path
4. **Flooding**: Broadcasts packet to all neighbors

### Network Types
- **Mesh Network**: Full or partial connectivity
- **Star Topology**: Central hub with nodes
- **Ring Topology**: Circular node arrangement
- **Tree Topology**: Hierarchical structure

## Interactive Features

### Create Networks
- Add nodes to the visualization
- Define connections between nodes
- Set link weights and capacities

### Send Packets
- Specify source and destination
- Choose routing algorithm
- Watch packet traverse the network
- Track delivery time and path

### Visualize Flow
- See active packet paths highlighted
- Monitor packet positions in real-time
- View network statistics and metrics
- Pause and step through animations

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance

- Optimized React rendering with hooks
- Efficient animation calculations
- Smooth 60 FPS animations
- Low memory footprint
- Fast packet simulation

## Use Cases

- **Educational Tool**: Learn networking concepts
- **Protocol Visualization**: Understand routing protocols
- **Algorithm Comparison**: Compare routing algorithms
- **Network Design**: Test network topologies
- **Troubleshooting**: Visualize network issues

## Dependencies

```
react                  # UI framework
react-dom             # React DOM rendering
framer-motion         # Animation library
tailwindcss           # Utility-first CSS
@tailwindcss/vite    # Vite integration
```

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Future Enhancements

- Advanced routing algorithms (RIP, OSPF, BGP)
- Packet loss and delay simulation
- Network congestion visualization
- QoS (Quality of Service) implementation
- Multi-protocol support
- Network statistics dashboard
- Export network configurations
- Collaborative network design

## Learning Resources

- [Computer Networking Basics](https://en.wikipedia.org/wiki/Computer_network)
- [Routing Algorithms](https://en.wikipedia.org/wiki/Routing_algorithm)
- [Network Topology](https://en.wikipedia.org/wiki/Network_topology)
- [Packet Switching](https://en.wikipedia.org/wiki/Packet_switching)

## Support

For issues and questions, please open an issue on the GitHub repository.
