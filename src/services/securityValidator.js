const blockedKeywords = [
    "drop",
    "delete",
    "remove",
    "update",
    "insert",
    "createcollection"
]

export const validateMongoQuery = (query) => {

    const text = JSON.stringify(query).toLowerCase()

    for (const keyword of blockedKeywords) {

        if (text.includes(keyword)) {

            return {
                safe: false,
                reason: keyword
            }
        }
    }

    return { safe: true }
}