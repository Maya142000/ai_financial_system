import OpenAI from "openai";
import dotenv from "dotenv"
dotenv.config({ quiet : true})

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export const createEmbedding = async (text) => {
    try {
        const response = await client.embeddings.create({
            model: 'text-embedding-3-small',
            input: text,
        });
        console.log("..response..",response)
    
        return response.data[0].embedding; // 1536-dim vector
    } catch (error) {
        console.error('....Embedding Error.......', error.message);
        throw new Error('Embedding generation failed');
    }
}


// export const createDocumentEmbedding = async (content) => {
//     const chunks = chunkText(content, 3000); // 3000 chars per chunk
    
//     const embeddings = [];
//     for (const chunk of chunks) {
//         const embedding = await createEmbedding(chunk);
//         embeddings.push(embedding);
//     }
    
//     // Average embeddings for document representation
//     return averageEmbeddings(embeddings);
// }


// function chunkText(text, maxLength) {
//     const chunks = [];
//     let start = 0;
    
//     while (start < text.length) {
//         let end = start + maxLength;
//         if (end >= text.length) {
//             chunks.push(text.substring(start));
//             break;
//         }

//         // Find sentence boundary
//         let lastSpace = text.lastIndexOf('.', end);
//         if (lastSpace === -1) lastSpace = end;

//         chunks.push(text.substring(start, lastSpace + 1));
//         start = lastSpace + 1;
//     }

//     return chunks;
// }


// function averageEmbeddings(embeddings) {
//     if (embeddings.length === 0) return [];
    
//     const dim = embeddings[0].length;
//     const avg = new Array(dim).fill(0);
    
//     for (const emb of embeddings) {
//         for (let i = 0; i < dim; i++) {
//             avg[i] += emb[i] / embeddings.length;
//         }
//     }

//     return avg;
// }