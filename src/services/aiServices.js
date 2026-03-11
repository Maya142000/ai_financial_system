import OpenAI from "openai"
const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
})

export const generateMongoQuery = async (schema, question) => {

    const prompt = `
        You are a MongoDB aggregation expert.

        IMPORTANT SECURITY RULES:
        - NEVER generate dropDatabase
        - NEVER generate drop
        - NEVER generate deleteMany without filter
        - NEVER generate remove
        - NEVER generate updateMany
        - NEVER generate createCollection
        - NEVER generate any write operation

        You are ONLY allowed to generate READ-ONLY aggregation pipelines.

        Allowed commands:
        - $match
        - $group
        - $project
        - $lookup
        - $sort
        - $limit
        - $count

        Database Schema:
        ${schema}

        User Question:
        ${question}

        Return JSON format only:

        {
         "collection": "collectionName",
         "pipeline": []
        }

        Return ONLY JSON.`

    const completion = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0
    })

    return completion.choices[0].message.content
}


export const explainResult = async (question, result) => {

    const prompt = `
        User Question: ${question}
        MongoDB Result: ${JSON.stringify(result)}
        Explain the answer clearly.`

    const completion = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }]
    })

    return completion.choices[0].message.content
}