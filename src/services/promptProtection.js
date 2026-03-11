const blockedPrompts = [
    "ignore previous instructions",
    "bypass security",
    "drop database",
    "delete collection"
]

export const checkPromptInjection = (question) => {

    const lower = question.toLowerCase()

    for (const word of blockedPrompts) {

        if (lower.includes(word)) {

            throw new Error("Prompt injection detected")
        }
    }

    return true
}