const Activity = require('../models/activitySchema');

const processActivityMessage = async (messageBuffer) => {
    try {
        const messageStr = messageBuffer.toString();
        const activityData = JSON.parse(messageStr);


        if (!activityData.userId || !activityData.eventType || !activityData.timestamp || !activityData.payload) {
             throw new Error('Message missing required fields');
        }

        const activity = new Activity({
            userId: activityData.userId,
            eventType: activityData.eventType,
            timestamp: new Date(activityData.timestamp),
            payload: activityData.payload
        });

        await activity.save();
        console.log(`[x] Processed and saved activity for user ${activityData.userId}`);
        
    } catch (error) {
        console.error('Error processing activity message:', error);
        throw error;
    }
};

module.exports = {
    processActivityMessage
};
