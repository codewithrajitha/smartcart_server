// routes/chatRoutes.js
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const router = express.Router();

const genAI = new GoogleGenerativeAI('AQ.Ab8RN6KrwpAZTv5I-pOP2bHy-JgJ3ZWyywouTwmmEMtbcPl4Zg');

router.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;

        if (!message?.trim()) {
            return res.json({ reply: "Please type something! 😊" });
        }

        // Try Gemini First
        if (process.env.GEMINI_API_KEY) {
            try {
                const model = genAI.getGenerativeModel({ 
                    model: "gemini-2.5-flash" 
                });

                const prompt = `
You are a friendly, helpful, and professional beauty assistant for SmartCart Beauty Store.
Respond naturally, warmly, and helpfully. Keep responses concise but informative.
Use emojis when appropriate.

Customer: ${message}

Your response:
`;

                const result = await model.generateContent(prompt);
                const reply = result.response.text().trim();

                return res.json({ reply });

            } catch (geminiError) {
                console.error("Gemini Error:", geminiError.message);
            }
        }

        // Smart Fallback (if Gemini fails or not configured)
        const fallbackReply = getSmartFallback(message);
        res.json({ reply: fallbackReply });

    } catch (error) {
        console.error("Chat Error:", error);
        res.json({ 
            reply: "Thank you for your message! 💖 Our beauty team is here to help. What would you like to know?" 
        });
    }
});

// Smart Fallback for any question
function getSmartFallback(message) {
    const msg = message.toLowerCase();

    if (msg.includes("hi") || msg.includes("hello") || msg.includes("hey")) {
        return "Hi there! 👋 How can I assist you today with beauty products or orders?";
    }
    if (msg.includes("order") || msg.includes("track")) {
        return "You can track your order anytime from the 'My Orders' section in your profile.";
    }
    if (msg.includes("shipping") || msg.includes("delivery")) {
        return "We offer free shipping on orders above ₹499. Delivery usually takes 3-7 business days.";
    }
    if (msg.includes("return") || msg.includes("refund")) {
        return "We have a hassle-free 30-day return policy. Just go to My Orders to start a return.";
    }
    if (msg.includes("price") || msg.includes("cost")) {
        return "Prices vary by product. Would you like me to recommend something in your budget?";
    }
    if (msg.includes("recommend") || msg.includes("best")) {
        return "I recommend our Velvet Matte Lip Kit and Glow Serum Duo. They're very popular right now!";
    }

    // Default reply for anything else
    return "Thank you for your question! 💖 Feel free to ask me anything about products, orders, shipping, or returns.";
}

module.exports = router;