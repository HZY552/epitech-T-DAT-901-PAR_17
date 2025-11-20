const express = require('express');
const router = express.Router();

/**
 * GET /api/market-data?symbol=BTC/USDT&exchange=okx
 */
router.get('/', async (req, res, next) => {
  try {
    const { symbol, exchange = 'okx' } = req.query;
    if (!symbol) {
      return res.status(400).json({ error: 'symbol query param is required' });
    }

    const services = req.app.locals.services;
    const redis = services.redis;

    const key = `market_data:${exchange}:${symbol}`;
    const data = await redis.getJson(key);

    if (!data) {
      return res.status(404).json({
        error: 'Market data not found',
        symbol,
        exchange,
      });
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
