const { GoogleGenAI } = require("@google/genai");
require('dotenv').config({ path: '.env.local' });

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function main() {
    try {
        console.log("Listing models...");
        const response = await ai.models.list();
        console.log("Models found:");
        // The response might be an async iterable or a simple object depending on version
        // But usually in this SDK it returns a list directly or in a property.
        // Based on error message "Call ListModels", let's try to just inspect the output.

        // If it's paginated, we just show the first page/batch.
        if (Array.isArray(response)) {
            response.forEach(m => console.log(m.name));
        } else if (response.models) {
            response.models.forEach(m => console.log(m.name || m));
        } else {
            console.log(response);
        }

    } catch (error) {
        console.error("Error listing models:", error);
    }
}

main();
