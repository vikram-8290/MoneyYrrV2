require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const twilio = require('twilio');
const OpenAI = require('openai');
const redis = require('redis');
const cors = require('cors');

const app = express();

// Use express built-in middleware
app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Twilio Credentials
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
const TWILIO_WHATSAPP_NUMBER = 'whatsapp:+14155238886'; // Twilio Sandbox Number

// OpenAI Setup
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// Redis Setup for Caching
const redisClient = redis.createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379'
});
redisClient.connect().catch(console.error);

// MongoDB setup
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB connected"))
    .catch((err) => console.log("❌ MongoDB error:", err));

const expenseSchema = new mongoose.Schema({
    userId: String,
    amount: Number,
    category: String,
    description: String,
    date: { type: Date, default: Date.now }
});

const Expense = mongoose.model('Expense', expenseSchema);

// Function to process user messages via OpenAI
async function processMessage(query) {
    try {
        const prompt = `Analyze the following message and determine if it's an expense. If it is, extract the amount, category, and description. Respond in JSON format: {"isExpense": true/false, "amount": number, "category": "string", "description": "string"}

Message: "${query}"`;

        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            max_tokens: 150,
            temperature: 0.1,
        });

        const content = response.choices[0].message.content.trim();
        const parsed = JSON.parse(content);

        if (parsed.isExpense) {
            return { success: true, details: parsed };
        }

        return { success: false, message: "This message doesn't seem to be related to an expense." };
    } catch (error) {
        console.error("❌ OpenAI API error:", error);
        return { success: false, message: "❌ Unable to process the message." };
    }
}

// Twilio Webhook for Receiving Messages
app.post('/whatsapp', async (req, res) => {
    const { Body, From } = req.body;

    console.log(`📩 Received WhatsApp message from ${From}: ${Body}`);

    if (!Body || !From) {
        return res.status(400).send('Bad Request: Missing required fields.');
    }

    // Get AI response and check if the message is about an expense
    const aiResponse = await processMessage(Body);

    // Check if the message is an expense and save if successful
    if (aiResponse.success) {
        // Save expense to database
        const { amount, category, description } = aiResponse.details;
        await saveExpenseToDatabase(From, amount, category, description);
        aiResponse.message = `✅ Expense saved!\n💰 Amount: ₹${amount}\n📂 Category: ${category}\n📝 Description: ${description}`;
    }

    // Send the AI-generated response
    await client.messages.create({
        from: TWILIO_WHATSAPP_NUMBER,
        to: From,
        body: aiResponse.message || "❌ Error processing your request."
    });

    res.status(200).send('Response sent.');
});

// Helper function to save expense
async function saveExpenseToDatabase(userId, amount, category, description) {
    const expense = new Expense({ userId, amount, category, description });
    await expense.save();
    // Invalidate cache for reports
    await redisClient.del(`expenses:${userId}`);
}

// Endpoint to get expenses report with caching
app.get('/reports/:userId', async (req, res) => {
    const { userId } = req.params;
    const cacheKey = `expenses:${userId}`;

    try {
        // Check cache first
        const cached = await redisClient.get(cacheKey);
        if (cached) {
            return res.json(JSON.parse(cached));
        }

        // Fetch from DB
        const expenses = await Expense.find({ userId }).sort({ date: -1 });
        const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const categories = expenses.reduce((acc, exp) => {
            acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
            return acc;
        }, {});

        const report = { total, categories, expenses };

        // Cache for 10 minutes
        await redisClient.setEx(cacheKey, 600, JSON.stringify(report));

        res.json(report);
    } catch (error) {
        console.error("❌ Error generating report:", error);
        res.status(500).send('Error generating report');
    }
});

// Endpoint to add manual expense
app.post('/expenses', async (req, res) => {
    const { userId, amount, category, description } = req.body;

    if (!userId || !amount || !category) {
        return res.status(400).send('Missing required fields');
    }

    try {
        await saveExpenseToDatabase(userId, amount, category, description || '');
        // Invalidate cache
        await redisClient.del(`expenses:${userId}`);
        res.status(201).send('Expense added successfully');
    } catch (error) {
        console.error("❌ Error adding expense:", error);
        res.status(500).send('Error adding expense');
    }
});

// Start Express Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
