import mongoose from "mongoose"

const financeSchema = new mongoose.Schema({
    fileName: {
        type: String,
        required: true
    },
    documentType: {
        type: String
    },
    parsedData: {
        type: Object
    },
    embeddingVector: {
        type: [Number]
    },
    uploadedBy: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
})

export const financeDocumentModel = mongoose.model("FinanceDocument", financeSchema)