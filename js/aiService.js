// js/aiService.js

/**
 * AI Service for GoBARDHAN NPK using Google Gemini API
 */

const AIService = (() => {

    async function ask(promptData) {
        const apiKey = window.CONFIG?.AI?.apiKey || window.CONFIG?.AI_API_KEY;

        if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY') {
            return `**API Key Missing!**\nTo use the Gemini AI features, you need a free API key from Google.\n\n1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey). \n2. Create an API Key.\n3. Open \`js/config.js\` and paste it in the \`CONFIG.AI.apiKey\` field.\n\nOnce added, this dashboard will provide smart, AI-driven crop suggestions based on your sensor data!`;
        }

        // Construct the prompt
        let prompt = `Act as an expert agricultural scientist analyzing Biogas Slurry for crop application.
Analyze the following NPK data:
- Nitrogen (N): ${promptData.npk?.nitrogen || 0} mg/kg
- Phosphorus (P): ${promptData.npk?.phosphorus || 0} mg/kg
- Potassium (K): ${promptData.npk?.potassium || 0} mg/kg
`;

        if (promptData.crop) {
            prompt += `\nThe target crop is ${promptData.crop.name}. `;
        }

        if (promptData.question) {
            prompt += `\nUser question: ${promptData.question}`;
        }

        prompt += `\nPlease provide a short, clear, and actionable suggestion on whether this slurry is sufficient, and what supplements (if any) are needed. Use simple language suitable for a farmer.`;

        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }]
                })
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error?.message || "Unknown API Error");
            }

            const data = await response.json();
            return data.candidates[0].content.parts[0].text;

        } catch (e) {
            console.error("AI Service Error:", e);
            if (e.message.includes("API_KEY_INVALID")) {
                return "Error: Your Gemini API Key is invalid. Please check js/config.js.";
            }
            return `Failed to get AI response: ${e.message}`;
        }
    }

    return { ask };
})();

window.AIService = AIService;
