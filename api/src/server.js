const express = require('express');
const RabbitMQService = require('./services/rabbitmq');
const apiRoutes = require('./routes/activityRoutes');

const app = express();
const port = process.env.API_PORT || 3000;

app.use(express.json());
app.use(apiRoutes);

const startServer = async () => {
    try {
        await RabbitMQService.connect();
        app.listen(port, () => {
            console.log(`API Server listening on port ${port}`);
        });
    } catch (error) {
       console.error("Failed to start server", error);
       process.exit(1);
    }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
