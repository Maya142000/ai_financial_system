import mongoose, {Schema} from "mongoose";

const financeDocumentSchema = new mongoose.Schema({
    // filename:{
    //     type: String,
    // },
    // content:{
    //     type: String,
    // },
    // parsedData:{},
    // embedding:[],
    // vectorId:{
    //     type: String
    // },
    filename: String,
    content: String,
    parsedData: Object,
    embedding: {
        type: [Number],
        default: [],
    },
},{ timestamps:true })

export const financeDocumentModel = mongoose.model("financeDocuments", financeDocumentSchema);

