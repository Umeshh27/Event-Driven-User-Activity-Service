const { processActivityMessage } = require('../src/services/activityProcessor');
const Activity = require('../src/models/activitySchema');

jest.mock('../src/models/activitySchema');

describe('activityProcessor', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should successfully parse and save a valid message', async () => {
        const validData = {
            userId: 'a1b2c3d4-e5f6-4890-a234-567890abcdef',
            eventType: 'user_login',
            timestamp: '2023-10-27T10:00:00Z',
            payload: { ip: '192.168.1.1' }
        };
        const messageBuffer = Buffer.from(JSON.stringify(validData));


        Activity.prototype.save = jest.fn().mockResolvedValue(true);

        await processActivityMessage(messageBuffer);

        expect(Activity).toHaveBeenCalledTimes(1);
        expect(Activity).toHaveBeenCalledWith(expect.objectContaining({
            userId: validData.userId,
            eventType: validData.eventType,
            timestamp: new Date(validData.timestamp),
            payload: validData.payload
        }));
        expect(Activity.prototype.save).toHaveBeenCalledTimes(1);
    });

    it('should throw an error if missing required fields', async () => {
        const invalidData = {
            userId: 'a1b2c3d4-e5f6-4890-a234-567890abcdef',

        };
        const messageBuffer = Buffer.from(JSON.stringify(invalidData));

        await expect(processActivityMessage(messageBuffer)).rejects.toThrow('Message missing required fields');
        expect(Activity).not.toHaveBeenCalled();
    });

    it('should throw an error if JSON parsing fails', async () => {
        const invalidJSONBuffer = Buffer.from('invalid-json');

        await expect(processActivityMessage(invalidJSONBuffer)).rejects.toThrow(SyntaxError);
        expect(Activity).not.toHaveBeenCalled();
    });
});
