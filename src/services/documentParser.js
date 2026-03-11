export const parseDocument = async (content, filename) => {

    const lower = content.toLowerCase()

    if (filename.includes("salary") || lower.includes("salary")) {
        return parseSalary(content)
    }

    if (filename.includes("expense") || lower.includes("expense")) {
        return parseExpense(content)
    }

    if (filename.includes("gst") || lower.includes("gst")) {
        return parseGST(content)
    }

    if (filename.includes("vendor") || lower.includes("invoice")) {
        return parseVendor(content)
    }

    return {
        type: "unknown"
    }
}

function parseSalary(content) {

    const numbers = content.match(/\d+/g) || []

    const total = numbers.reduce((a, b) => a + Number(b), 0)

    return {
        type: "salary",
        totalSalary: total
    }
}

function parseExpense(content) {

    return {
        type: "expense",
        raw: content
    }
}

function parseGST(content) {

    return {
        type: "gst",
        raw: content
    }
}

function parseVendor(content) {

    return {
        type: "vendor",
        raw: content
    }
}