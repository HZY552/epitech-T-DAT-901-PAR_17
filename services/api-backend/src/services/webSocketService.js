// src/services/webSocketService.js
const logger = require('../utils/logger');

class WebSocketService {
    constructor(io, { redis }) {
        this.io = io;
        this.redis = redis;

        // 记录每个 socket 的定时器，方便断开时清理
        this.intervals = new Map();
    }

    initialize() {
        this.io.on('connection', (socket) => {
            logger.info(`WebSocket client connected: ${socket.id}`);

            // 客户端订阅市场数据
            socket.on('subscribe_market_data', ({ symbol, exchange }) => {
                if (!symbol) return;

                // 默认用 okx，你也可以从客户端传 exchange
                const ex = exchange || 'okx';
                const redisKey = `market_data:${ex}:${symbol}`;

                logger.info(`Socket ${socket.id} subscribed to ${redisKey}`);

                // 先清理旧的 interval
                const oldInterval = this.intervals.get(socket.id);
                if (oldInterval) {
                    clearInterval(oldInterval);
                }

                // 立即推一次
                this.sendMarketDataOnce(socket, redisKey);

                // 每 1 秒推一次最新 Redis 数据
                const interval = setInterval(() => {
                    this.sendMarketDataOnce(socket, redisKey);
                }, 1000);

                this.intervals.set(socket.id, interval);
            });

            socket.on('disconnect', () => {
                logger.info(`WebSocket client disconnected: ${socket.id}`);
                const interval = this.intervals.get(socket.id);
                if (interval) {
                    clearInterval(interval);
                    this.intervals.delete(socket.id);
                }
            });
        });
    }

    async sendMarketDataOnce(socket, key) {
        try {
            const raw = await this.redis.get(key); // 这里用你 RedisService 的 get 方法
            if (!raw) {
                // 没数据就算了，不报错
                return;
            }

            let data;
            try {
                data = JSON.parse(raw);
            } catch (e) {
                data = raw;
            }

            socket.emit('market_data_update', {
                key,
                data,
                ts: new Date().toISOString()
            });
        } catch (err) {
            logger.error('Error sending market data via WebSocket:', err);
        }
    }

    async cleanup() {
        // 服务器关闭时清理所有 interval
        for (const interval of this.intervals.values()) {
            clearInterval(interval);
        }
        this.intervals.clear();
    }
}

module.exports = WebSocketService;
