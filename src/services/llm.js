import OpenAI from "openai";
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export const analyzeFinancialData = async (question, docs) => {
    const context = docs.map(d => 
        `File: ${d.parsedData.type}\nData: ${JSON.stringify(d.parsedData)}`
    ).join('\n\n');

    const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
            {
                role: 'system',
                content: `You are Indian SME financial analyst. Analyze salary/expense/GST/vendor docs. 
                Give profit/loss, tax estimates, fraud alerts, cashflow advice. Use ₹ symbol.`
            },
            {
                role: 'user',
                content: `Question: ${question}\n\nContext:\n${context}`
            }
        ]
    });

    return response.choices[0].message.content;
}