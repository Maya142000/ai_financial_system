import mongoose from "mongoose";
import OpenAI from "openai";
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});
import { financeDocumentModel } from "./financeModel.js";
import { aiQueryRequestModel } from "./aiQueryRequestModel.js";
import { createEmbedding } from "../../../../services/embedding.js";
// import { addToFAISS, searchFAISS, index, documentMap } from "../../../../services/faiss.js";
import { addToFAISS, searchFAISS } from "../../../../services/faiss.js";
import { parseDocument } from "../../../../services/documentParser.js";
import { analyzeFinancialData } from "../../../../services/ragAnalyzer.js";
import { generateMongoQuery, explainResult } from "../../../../services/aiServices.js";
import { validateMongoQuery } from "../../../../services/securityValidator.js";
import { checkPromptInjection } from "../../../../services/promptProtection.js";
import { buildSchemaContext } from "../../../../services/schemaServices.js";


export const uploadDocument = async (req, res) => {
    try {
        const files = req.files;

        if (!files || files.length === 0) {
            return res
                .status(400)
                .send({ status: false, message: "No files uploaded" });
        }

        const results = [];

        for (const file of files) {
            const text = file.buffer.toString("utf-8");

            const parsedData = await parseDocument(text, file.originalname);

            const embedding = await createEmbedding(text);

            const doc = await financeDocumentModel.create({
                filename: file.originalname,
                content: text,
                // parsedData:  { type: "salary" },
                parsedData,
                embedding,
            });

            const faissRes = await addToFAISS(
                embedding,
                doc._id.toString(),
                // doc.parsedData
                parsedData
            );

            // results.push(faissRes);
            results.push({ file: file.originalname });
        }

        return res.status(200).send({
            status: true,
            message: "Documents processed successfully",
            count: results.length,
        });
    } catch (error) {
        console.log("...error...", error);
        return res
            .status(500)
            .send({
                status: false,
                message: "Internal server error...!",
                error: error.message,
            });
    }
};


export const aiforFinance = async (req, res) => {
    try {
        const { question } = req.body;
        // console.log("...question...", question);

        const validQuestion = checkPromptInjection(question)

        const matches = await searchFAISS(question, 3);
        // console.log("...matches...", matches);

        if (!matches.length === 0) {
            return res
                .status(400)
                .send({
                    status: false,
                    message: "No financial documents found",
                    sources: [],
                });
        }

        const context = matches
            .map((m) => JSON.stringify(m.parsedData))
            .join("\n\n");


        const answer = await analyzeFinancialData(question, docs)

        // const answer = completion.choices[0].message.content;

        // const prompt = `
        // You are a financial analyst.
        // Financial Data: ${context}
        // User Question: ${question}
        // Instructions:
        // - Answer using the financial data only
        // - Return currency in INR (₹)
        // - If employee names exist, mention them
        // - Be clear and concise
        // `;

        // const completion = await openai.chat.completions.create({
        //     model: "gpt-4o-mini",
        //     messages: [
        //         {
        //             role: "system",
        //             content: "You are an expert financial analyst.",
        //         },
        //         { role: "user", content: prompt },
        //     ],
        //     temperature: 0,
        // });

        // const response = await axios.post("http://localhost:11434/api/generate", {
        //     model: "llama3",
        //     prompt: prompt,
        //     stream: false
        // })

        // const answer = completion.choices[0].message.content;

        return res.status(200).send({ status: true, answer, sources: matches });
    } catch (error) {
        console.log("...error...", error);
        return res.status(500).send({ status: false, message: "AI analysis failed", error: error.message });
    }
};


export const faissStatus = async (req, res) => {
    // const status = {
    //     ntotal: index ? index.ntotal() : 0,
    //     documents: documentMap ? documentMap.size : 0,
    //     ready: index && index.ntotal() > 0,
    // };
    // res.json(status);

    const totalDocs = await FinanceDocument.countDocuments()

    res.json({
        success: true,
        indexedDocuments: totalDocs
    })
};


export const askDatabase = async (req, res) => {
    try {
        const { question } = req.body;
        // console.log("Question:", question);

        const validQuestion = checkPromptInjection(question)

        const schema = await buildSchemaContext();

        const aiQueryText = await generateMongoQuery(schema, question);
        // console.log("...aiQueryText...", aiQueryText);

        let clean = aiQueryText
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();

        const aiQuery = JSON.parse(clean);

        const validation = validateMongoQuery(aiQuery);
        if (!validation.safe) {
            const request = await aiQueryRequestModel.create({
                userId,
                question,
                aiQuery,
                status: "pending",
            });

            return res.send({ status: false, message: "Dangerous query detected. Sent for admin approval",});
        }

        const result = await mongoose.connection.db
            .collection(aiQuery.collection)
            .aggregate(aiQuery.pipeline)
            .toArray();

        const answer = await explainResult(question, result);

        return res.status(200).send({ status: true, answer, query: aiQuery, result });
    } catch (error) {
        console.log("...error...", error);
        return res.status(500).send({ status: false, message: "AI query failed", error: error.message });
    }
};


export const approveQuery = async (req, res) => {

    try {

        const { requestId } = req.body

        const request = await AIQueryRequest.findById(requestId)

        if (!request) {

            return res.status(404).json({
                error: "Request not found"
            })
        }

        const query = request.generatedQuery

        const result = await mongoose.connection.db
            .collection(query.collection)
            .aggregate(query.pipeline)
            .toArray()

        request.status = "approved"

        await request.save()

        res.json({
            success: true,
            result
        })

    } catch (error) {
        console.log("...error...", error);
        return res.status(500).send({ status: false, message: "Internal Server error...!", error: error.message })
    }
}
