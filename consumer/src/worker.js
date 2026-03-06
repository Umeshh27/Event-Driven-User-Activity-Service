const amqp = require('amqplib');
const mongoose = require('mongoose');
const { processActivityMessage } = require('./services/activityProcessor');

const rabbitUrl = process.env.RABBITMQ_URL || 'amqp://localhost';
const dbUrl = process.env.DATABASE_URL || 'mongodb://localhost:27017/activity_db';
const queueName = 'user_activities';

async function connectDB() {
    try {
        console.log(`Connecting to MongoDB at ${dbUrl}`);
        await mongoose.connect(dbUrl);
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('MongoDB connection error:', error);
        setTimeout(connectDB, 5000);
    }
}

async function startWorker() {
    await connectDB();

    let connection;
    try {
        console.log(`Connecting to RabbitMQ at ${rabbitUrl}`);
        connection = await amqp.connect(rabbitUrl);
        
        connection.on('error', (err) => {
            console.error('RabbitMQ connection error', err);
            setTimeout(startWorker, 5000);
        });

        connection.on('close', () => {
             console.error('RabbitMQ connection closed, retrying...');
             setTimeout(startWorker, 5000);
        });

        const channel = await connection.createChannel();
        await channel.assertQueue(queueName, { durable: true });
        

        channel.prefetch(1);

        console.log(`[*] Waiting for messages in ${queueName}. To exit press CTRL+C`);

        channel.consume(queueName, async (msg) => {
            if (msg !== null) {
                try {
                    await processActivityMessage(msg.content);

                    channel.ack(msg);
                } catch (error) {
                     channel.nack(msg, false, true);
                }
            }
        }, { noAck: false });

    } catch (error) {
        console.error('Failed to start worker connection:', error);
        setTimeout(startWorker, 5000);
    }
}

if (require.main === module) {
    startWorker();
}
