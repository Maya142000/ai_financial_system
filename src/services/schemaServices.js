import mongoose from "mongoose";

export const buildSchemaContext = async () => {
    const db = mongoose.connection.db;

    const collections = await db.listCollections().toArray();

    let schemaText = "";

    for (const col of collections) {
        const sample = await db.collection(col.name).findOne();

        if (!sample) continue;

        const fields = Object.keys(sample);

        schemaText += `Collection: ${col.name}Fields: ${fields.join(", ")}`;
    }

    return schemaText;
};

const dangerous = [
    "drop",
    "delete",
    "update",
    "insert",
    "remove",
    "createCollection",
];

export const validateMongoQuery = (query) => {
    const text = JSON.stringify(query).toLowerCase();

    for (const word of dangerous) {
        if (text.includes(word)) {
            return {
                safe: false,
            };
        }
    }

    return {
        safe: true,
    };
};
