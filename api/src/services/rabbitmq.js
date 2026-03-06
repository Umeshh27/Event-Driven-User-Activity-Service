const amqp = require("amqplib");

class RabbitMQService {
  constructor() {
    this.connection = null;
    this.channel = null;
    this.queue = "user_activities";
  }

  async connect() {
    try {
      const config = {
        url: process.env.RABBITMQ_URL || "amqp://localhost",
      };
      console.log(`Connecting to RabbitMQ at ${config.url}`);
      this.connection = await amqp.connect(config.url);

      this.connection.on("error", (err) => {
        console.error("RabbitMQ connection error", err);
        setTimeout(this.connect.bind(this), 5000);
      });

      this.connection.on("close", () => {
        console.error("RabbitMQ connection closed, retrying...");
        setTimeout(this.connect.bind(this), 5000);
      });

      this.channel = await this.connection.createChannel();
      await this.channel.assertQueue(this.queue, { durable: true });
      console.log(`Connected to RabbitMQ, queue asserted: ${this.queue}`);
    } catch (error) {
      console.error("Failed to connect to RabbitMQ", error);
      setTimeout(this.connect.bind(this), 5000);
    }
  }

  async publishMessage(message) {
    if (!this.channel) {
      throw new Error("RabbitMQ channel not established");
    }

    try {
      const buffer = Buffer.from(JSON.stringify(message));
      return this.channel.sendToQueue(this.queue, buffer, { persistent: true });
    } catch (error) {
      console.error("Error publishing message to RabbitMQ", error);
      throw error;
    }
  }

  async close() {
    if (this.channel) await this.channel.close();
    if (this.connection) await this.connection.close();
  }
}

const rabbitMQService = new RabbitMQService();
module.exports = rabbitMQService;
