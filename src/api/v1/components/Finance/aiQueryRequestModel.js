import mongoose from "mongoose"

const aiQueryRequestSchema = new mongoose.Schema({

    question: {
        type: String,
        required: true
    },

    generatedQuery: {
        type: Object,
        required: true
    },

    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },

    createdAt: {
        type: Date,
        default: Date.now
    }

})

export const  aiQueryRequestModel = mongoose.model("AIQueryRequest", aiQueryRequestSchema)