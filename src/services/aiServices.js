import OpenAI from "openai"
const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
})

export const generateMongoQuery = async (schema, question) => {

    const prompt = `
        You are a MongoDB expert.
        Database Schema: ${schema}
        User Question: ${question}
        Return JSON like this:
            {
                "collection": "collectionName",
                "pipeline": [MongoDB aggregation pipeline]
            }
        Return only JSON.`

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