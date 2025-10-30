# CRYPTO VIZ - Real-time Cryptocurrency Monitoring Platform

##  Project Overview

CRYPTO VIZ is a real-time big data application for cryptocurrency monitoring and visualization. It provides continuous data collection, real-time analytics, and dynamic visualizations with temporal dimensions for business decision-making.

##  Architecture

The application follows a microservices architecture with four main components:

### 1.  Data Collector (Python + asyncio + ccxt)
- **Purpose**: Real-time cryptocurrency data collection from multiple exchanges
- **Technology**: Python, FastAPI, asyncio, ccxt
- **Features**: Multi-exchange support, rate limiting, error handling
- **Pattern**: Producer in Producer/Consumer paradigm
- **Port**: 8001

### 2.  Data Processor (Python + pandas)
- **Purpose**: Real-time data processing and analytics generation
- **Technology**: Python, pandas, technical indicators (TA-Lib)
- **Features**: Technical analysis, alert detection, time-series processing
- **Pattern**: Consumer/Producer in pipeline
- **Port**: 8002

### 3.  API Backend (Node.js + Express + WebSockets)
- **Purpose**: REST API and WebSocket server for real-time communication
- **Technology**: Node.js, Express, Socket.io, JWT authentication
- **Features**: RESTful endpoints, real-time updates, security middleware
- **Pattern**: API Gateway and WebSocket hub
- **Port**: 3002

### 4.  Frontend (React + Next.js + Chart.js)
- **Purpose**: Interactive dashboard with real-time visualizations
- **Technology**: React, Next.js, Chart.js, Tailwind CSS, Framer Motion
- **Features**: Real-time charts, responsive design, WebSocket integration
- **Pattern**: Consumer and UI layer
- **Port**: 3000

###  Infrastructure Services
- **Kafka**: Message broker for inter-service communication (Port: 9092)
- **MongoDB**: Primary database for data storage (Port: 27017)
- **Redis**: Caching and session storage (Port: 6379)
- **Zookeeper**: Kafka coordination service (Port: 2181)

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Git
- Python 3.11+ (for local development)
- Node.js 18+ (for local development)

### 1. Clone and Setup
```bash
git clone &lt;repository-url&gt;
cd T-DAT-901-PAR_17
chmod +x scripts/setup.sh
```

### 2. Automated Setup (Recommended)
```bash
# Run the setup script
./scripts/setup.sh

# This will:
# - Check dependencies
# - Create .env file
# - Build Docker images
# - Start all services
# - Initialize Kafka topics
```

### 3. Manual Setup (Alternative)
```bash
# Copy environment configuration
cp .env.example .env

# Edit .env with your API keys (optional for basic functionality)
nano .env

# Build and start services
docker-compose up --build -d

# Initialize Kafka topics
docker-compose up kafka-init

# Check service status
docker-compose ps
```

### 4. Access the Application
- **Dashboard**: http://localhost:3000
- **API Backend**: http://localhost:3002
- **Data Collector**: http://localhost:8001
- **Data Processor**: http://localhost:8002

### 5. Visualize Collected Data

```bash
# Display real-time stats and data in terminal
./view_data.sh
```

##  Project Structure

```
T-DAT-901-PAR_17/
├── services/
│   ├── data-collector/      #  Python data collection service
│   │   ├── src/
│   │   │   ├── collector.py     # Main collector logic
│   │   │   ├── config.py        # Configuration management
│   │   │   ├── models.py        # Data models
│   │   │   └── utils/           # Utility functions
│   │   ├── requirements.txt     # Python dependencies
│   │   ├── Dockerfile
│   │   └── main.py             # FastAPI application
│   ├── data-processor/      # Python analytics service
│   │   ├── src/
│   │   │   ├── processor.py     # Analytics processing
│   │   │   ├── indicators.py    # Technical indicators
│   │   │   ├── config.py        # Configuration management
│   │   │   └── models.py        # Data models
│   │   ├── requirements.txt
│   │   └── main.py
│   ├── api-backend/         #  Node.js API service
│   │   ├── src/
│   │   │   ├── routes/          # API routes
│   │   │   ├── services/        # Business logic
│   │   │   ├── middleware/      # Express middleware
│   │   │   └── utils/           # Utilities
│   │   ├── package.json
│   │   └── server.js
│   └── frontend/            # React dashboard
│       ├── src/
│       │   ├── app/             # Next.js app directory
│       │   ├── components/      # React components
│       │   ├── hooks/           # Custom hooks
│       │   └── utils/           # Frontend utilities
│       ├── package.json
│       └── next.config.js
├── infrastructure/
│   ├── kafka/               # Kafka configuration
│   └── mongodb/             # MongoDB initialization
├── shared/
│   ├── types/              # Shared type definitions
│   └── utils/              # Common utilities
├── scripts/
│   └── setup.sh            # Automated setup script
├── docs/                   # Documentation
├── view_data.sh            # 📊 Terminal data visualization script
├── docker-compose.yml      # Multi-service orchestration
├── .env.example           # Environment variables template
└── README.md              # This file
```

##  Development

### Running Individual Services

#### Python Services (Data Collector & Processor)
```bash
# Data Collector
cd services/data-collector
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py

# Data Processor
cd services/data-processor
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
```

#### Node.js Services (API Backend & Frontend)
```bash
# API Backend
cd services/api-backend
npm install
npm run dev

# Frontend
cd services/frontend
npm install
npm run dev
```

### Testing
```bash
# Python services
cd services/data-collector
pytest

cd services/data-processor
pytest

# Node.js services
cd services/api-backend
npm test

cd services/frontend
npm test
```

### Technology Stack

#### Backend Services
- **Data Collection**: Python 3.11, FastAPI, asyncio, ccxt, aioredis, aiokafka
- **Data Processing**: Python 3.11, pandas, numpy, TA-Lib, scipy, scikit-learn
- **API Backend**: Node.js 18, Express.js, Socket.io, JWT, MongoDB, Redis

#### Frontend
- **Framework**: React 18, Next.js 14, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **Charts**: Chart.js, react-chartjs-2
- **Real-time**: Socket.io-client, WebSockets

#### Infrastructure
- **Message Broker**: Apache Kafka with Zookeeper
- **Database**: MongoDB 6.0
- **Cache**: Redis 7
- **Containerization**: Docker, Docker Compose

##  Data Flow

1. **Collection**: Data Collector fetches real-time data from multiple crypto exchanges (Binance, Coinbase, Kraken, OKX)
2. **Messaging**: Raw market data published to Kafka topic `crypto-raw-data`
3. **Processing**: Data Processor consumes raw data, applies technical analysis, generates indicators and alerts
4. **Storage**: Processed analytics stored in MongoDB and published to `crypto-analytics` topic
5. **API Layer**: API Backend provides REST endpoints and WebSocket connections for real-time data
6. **Visualization**: Frontend consumes data via WebSocket for live dashboard updates and Chart.js visualizations

##  API Endpoints

### Data Collector Service (Port 8001)
- `GET /health` - Health check
- `GET /status` - Collection status and metrics
- `POST /start` - Start data collection
- `POST /stop` - Stop data collection
- `GET /exchanges` - List available exchanges
- `GET /symbols/{exchange}` - Get symbols for exchange

### Data Processor Service (Port 8002)
- `GET /health` - Health check
- `GET /status` - Processing status
- `GET /analytics/current` - Current analytics data
- `GET /analytics/history` - Historical analytics
- `GET /indicators/{symbol}` - Technical indicators for symbol
- `GET /alerts` - Recent alerts

### API Backend Service (Port 3002)
- `GET /api/health` - Health check
- `GET /api/market-data` - Market data endpoints
- `GET /api/analytics` - Analytics endpoints
- `GET /api/alerts` - Alert management
- `WebSocket /ws` - Real-time data streaming

### Frontend Dashboard (Port 3000)
- `GET /` - Main dashboard interface
- `GET /api/health` - Frontend health check
- Real-time WebSocket connection to backend

## 📊 Data Visualization & Monitoring

### MongoDB Collections

The application stores data in three main collections:

1. **processed_data**: Processed market data with technical indicators
   - Symbol, exchange, timestamp
   - Raw OHLCV data (Open, High, Low, Close, Volume)
   - Technical indicators (RSI, MACD, Bollinger Bands, Moving Averages)
   - Market analytics and trend analysis
   - Alert flags

2. **analytics**: Aggregated analytics and market insights
   - Time-series analytics
   - Price trends and volatility metrics
   - Market confidence scores
   - Volume analysis

3. **alerts**: Generated trading alerts and notifications
   - Alert type (RSI oversold/overbought, MACD crossover, Bollinger breakout, volume spike, price change)
   - Symbol and exchange
   - Alert message and severity
   - Timestamp

### Visualization Tools

#### 1. Terminal Dashboard (`view_data.sh`)
Display real-time statistics and data directly in your terminal:

```bash
# Run the visualization script
./view_data.sh
```

**Features**:
- Service status (Data Collector & Processor)
- MongoDB collection document counts
- Current cryptocurrency prices for all tracked symbols
- Latest 5 alerts
- Statistics by symbol (count, avg, min, max prices)

**Tracked Symbols**:
- BTC/USDT (Bitcoin)
- ETH/USDT (Ethereum)
- BNB/USDT (Binance Coin)
- SOL/USDT (Solana)
- ADA/USDT (Cardano)

**Exchanges**:
- Binance
- Kraken
- OKX

#### 2. MongoDB Compass (Recommended for detailed exploration)

MongoDB Compass is the official GUI tool for MongoDB:

**Installation:**
- Download from: https://www.mongodb.com/try/download/compass

**Connection String:**
```
mongodb://REDACTED
```

**Features:**
- Visual exploration of all collections
- Query builder interface
- Aggregation pipeline builder
- Real-time performance metrics
- Export data to JSON/CSV

### Direct MongoDB Queries

Access MongoDB directly for custom queries:

```bash
# Connect to MongoDB container
docker exec -it crypto-mongodb mongosh -u username -p password --authenticationDatabase admin cryptoviz

# Example queries:
# Count documents
db.processed_data.countDocuments()
db.analytics.countDocuments()
db.alerts.countDocuments()

# Get latest price for BTC
db.processed_data.find({symbol: "BTC/USDT"}).sort({timestamp: -1}).limit(1)

# Get all alerts for a symbol
db.alerts.find({symbol: "ETH/USDT"}).sort({timestamp: -1})

# Get analytics with aggregation
db.processed_data.aggregate([
  {$group: {
    _id: "$symbol",
    avg_price: {$avg: "$raw_data.close"},
    count: {$sum: 1}
  }}
])
```

### Service Health Checks

Check the status of all services:

```bash
# Data Collector status
curl http://localhost:8001/status | python -m json.tool

# Data Processor status
curl http://localhost:8002/status | python -m json.tool

# API Backend health
curl http://localhost:3002/api/health

# Check all Docker services
docker-compose ps

# View service logs in real-time
docker-compose logs -f data-collector
docker-compose logs -f data-processor
```

## 🐳 Docker Services

### Infrastructure
- `zookeeper`: Kafka coordination service
- `kafka`: Message broker with auto-topic creation
- `mongodb`: NoSQL database for data storage
- `redis`: In-memory cache and session store

### Application Services
- `data-collector`: Python FastAPI service for crypto data collection
- `data-processor`: Python service for real-time analytics processing
- `api-backend`: Node.js Express API with WebSocket support
- `frontend`: React Next.js dashboard with real-time visualizations

### Utility Services
- `kafka-init`: Initializes Kafka topics on startup

##  Monitoring

### Real-time Monitoring

Access monitoring dashboards:
- **Application Metrics**: Built into each service dashboard
- **Kafka Monitoring**: Available at service endpoints
- **Database Metrics**: MongoDB built-in monitoring

### Daily Operations Commands

Common commands for day-to-day monitoring:

```bash
# Quick status check of all services
docker-compose ps

# View collected data in terminal
./view_data.sh

# Check service health
curl http://localhost:8001/status | python -m json.tool  # Data Collector
curl http://localhost:8002/status | python -m json.tool  # Data Processor

# View live logs
docker-compose logs -f data-collector
docker-compose logs -f data-processor

# Monitor resource usage
docker stats

# Check Kafka message flow
docker exec crypto-kafka kafka-consumer-groups --describe --group crypto-viz-processor-group --bootstrap-server localhost:9092

# Quick MongoDB check
docker exec crypto-mongodb mongosh -u username -p password --authenticationDatabase admin cryptoviz --eval "db.processed_data.countDocuments()"
```

##  Security

- API keys stored in environment variables
- Services communicate through internal Docker network
- Rate limiting implemented on external APIs
- Input validation on all endpoints

##  Deployment

### Local Development
```bash
docker-compose -f docker-compose.dev.yml up
```

### Production
```bash
docker-compose -f docker-compose.prod.yml up -d
```

##  Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

##  License

This project is part of a Big Data and AI training program.

##  Troubleshooting

### Common Issues

1. **Kafka not ready**: Wait 30 seconds after starting infrastructure
2. **Port conflicts**: Check if ports 3000-3002, 8001-8002, 9092, 2181, 27017, 6379 are available
3. **API rate limits**: Check your API keys and usage limits
4. **Memory issues**: Ensure Docker has at least 4GB RAM allocated
5. **MongoDB authentication**: Ensure MongoDB credentials match in `.env` and `docker-compose.yml`

### Docker Management Commands

#### Service Control
```bash
# Start all services
docker-compose up -d

# Start specific service
docker-compose up -d data-collector

# Stop all services
docker-compose stop

# Stop specific service
docker-compose stop data-processor

# Restart a service
docker-compose restart data-collector

# Rebuild and restart a service
docker-compose stop data-collector && docker-compose rm -f data-collector && docker-compose up -d --build data-collector
```

#### Service Status & Logs
```bash
# Check all service status
docker-compose ps

# View all service logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f data-collector
docker-compose logs -f data-processor
docker-compose logs -f api-backend
docker-compose logs -f frontend

# View last 100 lines of logs
docker-compose logs --tail=100 data-processor

# View logs from specific time
docker-compose logs --since 30m data-collector
```

#### Container Management
```bash
# List all running containers
docker ps

# Access container shell
docker exec -it crypto-data-collector bash
docker exec -it crypto-data-processor bash
docker exec -it crypto-mongodb bash

# View container resource usage
docker stats

# Inspect container details
docker inspect crypto-data-processor
```

#### Database Operations
```bash
# Access MongoDB shell
docker exec -it crypto-mongodb mongosh -u username -p password --authenticationDatabase admin cryptoviz

# Backup MongoDB data
docker exec crypto-mongodb mongodump -u username -p password --authenticationDatabase admin --db cryptoviz --out /backup

# Access Redis CLI
docker exec -it crypto-redis redis-cli -a redis_password

# Check Redis keys
docker exec crypto-redis redis-cli -a redis_password KEYS '*'
```

#### Cleanup Commands
```bash
# Remove all stopped containers
docker-compose down

# Remove all containers and volumes (WARNING: deletes all data)
docker-compose down -v

# Remove specific volume
docker volume rm t-dat-901-par_17_mongodb-data

# Remove all unused Docker resources
docker system prune -a

# View Docker disk usage
docker system df
```

#### Kafka Management
```bash
# List Kafka topics
docker exec crypto-kafka kafka-topics --list --bootstrap-server localhost:9092

# Describe a topic
docker exec crypto-kafka kafka-topics --describe --topic crypto-raw-data --bootstrap-server localhost:9092

# Consume messages from a topic
docker exec crypto-kafka kafka-console-consumer --topic crypto-raw-data --bootstrap-server localhost:9092 --from-beginning

# Check consumer groups
docker exec crypto-kafka kafka-consumer-groups --list --bootstrap-server localhost:9092

# View consumer group lag
docker exec crypto-kafka kafka-consumer-groups --describe --group crypto-viz-processor-group --bootstrap-server localhost:9092
```

### Diagnostic Commands

#### Check Service Health
```bash
# Quick health check all services
curl http://localhost:8001/health  # Data Collector
curl http://localhost:8002/health  # Data Processor
curl http://localhost:3002/api/health  # API Backend
curl http://localhost:3000  # Frontend

# Detailed service status
curl http://localhost:8001/status | python -m json.tool
curl http://localhost:8002/status | python -m json.tool
```

#### Network Debugging
```bash
# List Docker networks
docker network ls

# Inspect crypto network
docker network inspect crypto-viz-network

# Check container connectivity
docker exec crypto-data-collector ping -c 3 kafka
docker exec crypto-data-processor ping -c 3 mongodb
```

#### Performance Monitoring
```bash
# Monitor container resource usage
docker stats --no-stream

# Monitor specific container
docker stats crypto-data-processor --no-stream

# View container processes
docker top crypto-data-collector
```

### Reset Everything (Clean Start)

If you need to completely reset the application:

```bash
# Stop all services
docker-compose down

# Remove all volumes (WARNING: deletes all data)
docker-compose down -v

# Remove Docker images
docker-compose down --rmi all

# Clean build cache
docker builder prune -a

# Start fresh
docker-compose up --build -d

# Wait for services to initialize
sleep 30

# Verify all services are running
docker-compose ps
./view_data.sh
```

For more help, check the [troubleshooting guide](docs/troubleshooting.md).