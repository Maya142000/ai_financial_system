import faiss from "faiss-node"
import { createEmbedding } from "./embedding.js";
import { financeDocumentModel } from "../api/v1/components/Finance/financeModel.js";

export const index = new faiss.IndexFlatL2(1536);
export let documentMap = new Map()

export const addToFAISS = async (embedding, docId, parsedData) => {
    const vector = Float32Array.from(embedding);

    index.add(vector);

    const position = index.ntotal() - 1;

    documentMap.set(position, {
        docId,
        parsedData,
    });

    return {
        success: true,
        docId,
        total: index.ntotal(),
        type: parsedData.type,
    };
}


export const loadFaissFromDB = async () => {
    console.log("Loading FAISS from MongoDB...");

        const docs = await financeDocumentModel.find({
            embedding: { $exists: true, $ne: [] },
        });

    for (const doc of docs) {
        const vector = Float32Array.from(doc.embedding);
        console.log("...doc.embedding.length...", doc.embedding.length);
        
        // index.add(vector);
        index.add([vector]);
        // index.add(Array.from(doc.embedding));

        const position = index.ntotal() - 1;

        documentMap.set(position, {
            docId: doc._id.toString(),
            parsedData: doc.parsedData,
        });
    }

    console.log(`FAISS Loaded: ${index.ntotal()} vectors`);
};


export const searchFAISS = async (question, k = 3) => {
    console.log(`...FAISS search => ntotal=${index.ntotal()}`);

    if (index.ntotal() === 0) {
        console.log("no documnets in fass, plase add first")
        return [];
    }
    
    const questionEmbedding = await createEmbedding(question);

    const vector = Array.from(questionEmbedding)

    const actualK = Math.min(k, index.ntotal());

    const results = index.search(vector, actualK)
    console.log("..results...",results)

    const matches = [];

    for (let i = 0; i < results.labels.length; i++) {

        const label = results.labels[i];
        
        const docInfo = documentMap.get(label);
        
        if (docInfo) {
            matches.push({
                ...docInfo,
                score: results.distances[i],
            });
        }
    }
    
    console.log(`...matchs...${matches.length}`);
    return matches
};



