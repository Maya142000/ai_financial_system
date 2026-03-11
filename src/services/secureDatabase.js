import { sendSecurityAlert } from "../utils/emailconfiguration.js";

const blockedKeywords = [
    "drop",
    "dropDatabase",
    "deleteMany",
    "remove",
    "updateMany",
    "createCollection",
    "renameCollection",
    "insertOne",
    "insertMany",
];

export const validatePipeline = (pipeline) => {
    const text = JSON.stringify(pipeline).toLowerCase();

    for (const keyword of blockedKeywords) {
        if (text.includes(keyword)) {
            throw new Error("🚨 Dangerous MongoDB operation detected");
        }
    }

    return true;
};

try {
    const query = JSON.parse(llmResponse);

    validatePipeline(query.pipeline);

    const result = await db
        .collection(query.collection)
        .aggregate(query.pipeline)
        .toArray();
} catch (err) {
    await sendSecurityAlert(llmResponse, userId);
    throw new Error("Security violation detected");
}


export const approveQuery = async (req, res) => {
    try {
        const { requestId } = req.body;

        const request = await aiQueryRequestModel.findById(requestId);

        if (!request) {
            return res.send({ message: "Request not found" });
        }

        request.status = "approved";

        await request.save();

        const result = await mongoose.connection.db
            .collection(request.aiQuery.collection)
            .aggregate(request.aiQuery.pipeline)
            .toArray();

        res.send({
            status: true,
            result,
        });
    } catch (error) {
        res.status(500).send({ status: false, message: error.message });
    }
};
