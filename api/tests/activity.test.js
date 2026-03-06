const request = require('supertest');
const express = require('express');
const rabbitMQService = require('../src/services/rabbitmq');
const apiRoutes = require('../src/routes/activityRoutes');
const rateLimiter = require('../src/middlewares/rateLimiter');
const activityController = require('../src/controllers/activityController');


jest.mock('../src/services/rabbitmq');

const app = express();
app.use(express.json());
app.use(apiRoutes);

describe('Activity API Endpoints', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /api/v1/activities', () => {

        const validPayload = {
            userId: 'a1b2c3d4-e5f6-4890-a234-567890abcdef',
            eventType: 'user_login',
            timestamp: '2023-10-27T10:00:00Z',
            payload: {
                ipAddress: '192.168.1.1',
                device: 'desktop',
                browser: 'Chrome'
            }
        };

        it('should return 202 Accepted for a valid payload', async () => {
            rabbitMQService.publishMessage.mockResolvedValueOnce(true);

            const response = await request(app)
                .post('/api/v1/activities')
                .send(validPayload);

            expect(response.status).toBe(202);
            expect(response.body).toEqual({
                status: 'Accepted',
                message: 'Event successfully received and queued.'
            });
            expect(rabbitMQService.publishMessage).toHaveBeenCalledTimes(1);
            expect(rabbitMQService.publishMessage).toHaveBeenCalledWith({
                ...validPayload,
                timestamp: new Date(validPayload.timestamp)
            });
        });

        it('should return 400 Bad Request if userId is not a valid UUID', async () => {
            const invalidPayload = { ...validPayload, userId: 'invalid-id' };
            const response = await request(app)
                .post('/api/v1/activities')
                .send(invalidPayload);

            expect(response.status).toBe(400);
            expect(response.body.error).toBe('Bad Request');
            expect(rabbitMQService.publishMessage).not.toHaveBeenCalled();
        });

        it('should return 400 Bad Request if a required field is missing', async () => {
            const { eventType, ...invalidPayload } = validPayload;
            const response = await request(app)
                .post('/api/v1/activities')
                .send(invalidPayload);

            expect(response.status).toBe(400);
            expect(response.body.details[0]).toContain('eventType is required');
        });

        it('should return 500 if RabbitMQ publish fails', async () => {
            rabbitMQService.publishMessage.mockRejectedValueOnce(new Error('MQ Error'));

            const response = await request(app)
                .post('/api/v1/activities')
                .send(validPayload);

            expect(response.status).toBe(500);
            expect(response.body.error).toBe('Internal Server Error');
        });
    });
});
