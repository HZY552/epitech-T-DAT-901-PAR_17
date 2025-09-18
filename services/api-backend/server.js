/**
 * CRYPTO VIZ - API Backend Server
 * Node.js + Express + WebSockets
 */

require('dotenv').config();
require('express-async-errors');

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');

const config = require('./src/config');
const logger = require('./src/utils/logger');
const errorHandler = require('./src/middleware/errorHandler');
const rateLimiter = require('./src/middleware/rateLimiter');

// Import services
const KafkaService = require('./src/services/kafkaService');
const DatabaseService = require('./src/services/databaseService');
const RedisService = require('./src/services/redisService');
const WebSocketService = require('./src/services/webSocketService');

// Import routes
const healthRoutes = require('./src/routes/health');
const analyticsRoutes = require('./src/routes/analytics');
const marketDataRoutes = require('./src/routes/marketData');
const alertsRoutes = require('./src/routes/alerts');

class Server {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.io = socketIo(this.server, {
            cors: {
                origin: config.corsOrigins,
                methods: ['GET', 'POST']
            }
        });

        // Services
        this.kafkaService = null;
        this.databaseService = null;
        this.redisService = null;
        this.webSocketService = null;
    }

    async initialize() {
        logger.info('Initializing CRYPTO VIZ API Backend Server');

        try {
            // Initialize services
            await this.initializeServices();

            // Setup middleware
            this.setupMiddleware();

            // Setup routes
            this.setupRoutes();

            // Setup error handling
            this.setupErrorHandling();

            // Setup WebSocket
            this.setupWebSocket();

            // Setup graceful shutdown
            this.setupGracefulShutdown();

            logger.info('Server initialized successfully');

        } catch (error) {
            logger.error('Failed to initialize server:', error);
            throw error;
        }
    }

    async initializeServices() {
        // Database service
        this.databaseService = new DatabaseService(config.mongodb);
        await this.databaseService.connect();

        // Redis service
        this.redisService = new RedisService(config.redis);
        await this.redisService.connect();

        // Kafka service
        this.kafkaService = new KafkaService(config.kafka);
        await this.kafkaService.initialize();

        // Store services in app for route access
        this.app.locals.services = {
            database: this.databaseService,
            redis: this.redisService,
            kafka: this.kafkaService
        };
    }

    setupMiddleware() {
        // Security middleware
        this.app.use(helmet());

        // CORS
        this.app.use(cors({
            origin: config.corsOrigins,
            credentials: true
        }));

        // Compression
        this.app.use(compression());

        // Logging
        this.app.use(morgan('combined', {
            stream: { write: message => logger.info(message.trim()) }
        }));

        // Body parsing
        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true }));

        // Rate limiting
        this.app.use('/api/', rateLimiter);

        // Request ID middleware
        this.app.use((req, res, next) => {
            req.id = require('uuid').v4();
            res.setHeader('X-Request-ID', req.id);
            next();
        });
    }

    setupRoutes() {
        // API routes
        this.app.use('/api/health', healthRoutes);
        this.app.use('/api/analytics', analyticsRoutes);
        this.app.use('/api/market-data', marketDataRoutes);
        this.app.use('/api/alerts', alertsRoutes);

        // Root endpoint
        this.app.get('/', (req, res) => {
            res.json({
                service: 'CRYPTO VIZ API Backend',
                version: '1.0.0',
                status: 'running',
                timestamp: new Date().toISOString()
            });
        });

        // 404 handler
        this.app.use('*', (req, res) => {
            res.status(404).json({
                error: 'Not Found',
                message: `Route ${req.originalUrl} not found`,
                timestamp: new Date().toISOString()
            });
        });
    }

    setupErrorHandling() {
        this.app.use(errorHandler);
    }

    setupWebSocket() {
        this.webSocketService = new WebSocketService(this.io, {
            database: this.databaseService,
            redis: this.redisService,
            kafka: this.kafkaService
        });

        this.webSocketService.initialize();
    }

    setupGracefulShutdown() {
        const shutdown = async (signal) => {
            logger.info(`Received ${signal}. Starting graceful shutdown...`);

            // Stop accepting new connections
            this.server.close(async () => {
                logger.info('HTTP server closed');

                try {
                    // Cleanup services
                    if (this.webSocketService) {
                        await this.webSocketService.cleanup();
                    }
                    if (this.kafkaService) {
                        await this.kafkaService.disconnect();
                    }
                    if (this.redisService) {
                        await this.redisService.disconnect();
                    }
                    if (this.databaseService) {
                        await this.databaseService.disconnect();
                    }

                    logger.info('Graceful shutdown completed');
                    process.exit(0);

                } catch (error) {
                    logger.error('Error during shutdown:', error);
                    process.exit(1);
                }
            });

            // Force shutdown after 30 seconds
            setTimeout(() => {
                logger.error('Forced shutdown after timeout');
                process.exit(1);
            }, 30000);
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));

        process.on('uncaughtException', (error) => {
            logger.error('Uncaught exception:', error);
            process.exit(1);
        });

        process.on('unhandledRejection', (reason, promise) => {
            logger.error('Unhandled rejection at:', promise, 'reason:', reason);
            process.exit(1);
        });
    }

    async start() {
        const port = config.port || 3000;

        this.server.listen(port, () => {
            logger.info(`CRYPTO VIZ API Backend listening on port ${port}`);
            logger.info(`Environment: ${config.nodeEnv}`);
        });
    }
}

// Start server if this file is run directly
if (require.main === module) {
    const server = new Server();

    server.initialize()
        .then(() => server.start())
        .catch((error) => {
            logger.error('Failed to start server:', error);
            process.exit(1);
        });
}

module.exports = Server;