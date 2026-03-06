const express = require('express');
const rabbitMQService = require('../services/rabbitmq');
const rateLimiter = require('../middlewares/rateLimiter');
const activityController = require('../controllers/activityController');

const router = express.Router();


router.post('/api/v1/activities', rateLimiter, activityController.createActivity);

router.get('/health', (req, res) => {
  const isMqConnected = rabbitMQService.channel !== null;
  if (isMqConnected) {
    res.status(200).json({ status: 'ok', message: 'API and RabbitMQ are healthy' });
  } else {
    res.status(503).json({ status: 'error', message: 'RabbitMQ connection is down' });
  }
});

module.exports = router;
