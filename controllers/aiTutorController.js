const AIChatHistory = require('../models/AIChatHistory');
const UserPerformance = require('../models/UserPerformance');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { solveVedic } = require('../services/vedicSolver');

// @desc    Ask the AI Tutor
// @route   POST /api/ai-tutor
// @access  Private
exports.askTutor = async (req, res) => {
    console.log(`[AI Tutor] Request from user ${req.user.id}: "${req.body.message}"`);
    try {
        const { message } = req.body;
        const userId = req.user.id;

        if (!message) return res.status(400).json({ message: 'Message is required' });

        // 1. Prepare Improved Intelligent Prompt
        const prompt = `You are an intelligent Vedic Mathematics tutor.
You can:
- Solve numerical problems step-by-step
- Explain Vedic sutras and concepts clearly
- Answer any math-related doubt
- Give examples when needed

If user asks for explanation:
→ explain concept in simple terms

If user asks calculation:
→ solve step-by-step and give final answer

Always give clear, helpful, and complete responses.

User Query: ${message}`;

        let reply = "";
        const apiKey = process.env.GEMINI_API_KEY;
        
        try {
            if (!apiKey || apiKey === 'dummy_key' || apiKey === 'your_actual_api_key') {
                throw new Error("Missing or invalid API Key");
            }

            const genAI = new GoogleGenerativeAI(apiKey);
            const modelsToTry = ["gemini-2.0-flash", "gemini-flash-latest", "gemini-pro-latest"];
            let success = false;

            for (const modelName of modelsToTry) {
                try {
                    console.log(`[AI Tutor] Calling Gemini API with model: ${modelName}...`);
                    const model = genAI.getGenerativeModel({ model: modelName });
                    const result = await model.generateContent(prompt);
                    const response = await result.response;
                    reply = response.text();
                    success = true;
                    break;
                } catch (apiErr) {
                    console.error(`[AI Tutor] API Error with ${modelName}:`, apiErr.message);
                    if (apiErr.message.includes("429") || apiErr.message.includes("404")) {
                        continue;
                    }
                    throw apiErr;
                }
            }

            if (!success) {
                reply = "AI service temporarily unavailable (Quota or Model issue)";
            }
        } catch (apiErr) {
            console.error("[AI Tutor] Final API Error:", apiErr.message);
            reply = "AI service temporarily unavailable";
        }

        
        console.log(`[AI Tutor] Response generated (${reply.length} chars)`);

        // 2. Save History
        const chat = new AIChatHistory({
            userId,
            message,
            reply
        });
        await chat.save();

        // 3. Return dynamic response
        res.json({ 
            reply: reply
        });

    } catch (err) {
        console.error("[AI Tutor] Controller Error:", err);
        res.json({ 
            reply: "Sorry, I couldn't process your request. Please try again." 
        });
    }
};

// @desc    Get Chat History
// @route   GET /api/ai-tutor/history
// @access  Private
exports.getChatHistory = async (req, res) => {
    try {
        const history = await AIChatHistory.find({ userId: req.user.id }).sort({ createdAt: 1 }).limit(50);
        res.json({ success: true, data: history });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get Performance Insights
// @route   GET /api/performance/insights
// @access  Private
exports.getPerformanceInsights = async (req, res) => {
    try {
        const performance = await UserPerformance.find({ userId: req.user.id });
        const weakAreas = [...new Set(performance.flatMap(p => p.weakAreas))];
        const strongAreas = [...new Set(performance.flatMap(p => p.strongAreas))];
        
        let recommendation = "You're doing great! Try the Hard level quizzes to push your limits.";
        if (weakAreas.length > 0) {
            recommendation = `Focus more on **${weakAreas[0]}**. Try asking me for a step-by-step example!`;
        }

        res.json({
            success: true,
            data: {
                weakAreas,
                strongAreas,
                recommendation,
                totalAttempts: performance.reduce((acc, p) => acc + p.attempts, 0)
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
