const Joi = require('joi');
const rabbitMQService = require('../services/rabbitmq');

const activitySchema = Joi.object({
    userId: Joi.string().guid({ version: ['uuidv4'] }).required().messages({
        'string.guid': 'userId must be a valid UUIDv4',
        'any.required': 'userId is required'
    }),
    eventType: Joi.string().trim().min(1).required().messages({
        'string.empty': 'eventType cannot be empty',
        'any.required': 'eventType is required'
    }),
    timestamp: Joi.date().iso().required().messages({
        'date.format': 'timestamp must be a valid ISO-8601 string',
        'any.required': 'timestamp is required'
    }),
    payload: Joi.object().required().messages({
        'object.base': 'payload must be a JSON object',
        'any.required': 'payload is required'
    })
});

const createActivity = async (req, res) => {
    try {

        const { error, value } = activitySchema.validate(req.body, { abortEarly: false });

        if (error) {
            const errorMessages = error.details.map((detail) => detail.message);
            return res.status(400).json({
                error: 'Bad Request',
                message: 'Invalid input payload',
                details: errorMessages
            });
        }


        await rabbitMQService.publishMessage(value);

        return res.status(202).json({
            status: 'Accepted',
            message: 'Event successfully received and queued.'
        });

    } catch (err) {
        console.error('Failed to process activity:', err);
        return res.status(500).json({
            error: 'Internal Server Error',
            message: 'An error occurred while processing the request'
        });
    }
};

module.exports = {
    createActivity
};
