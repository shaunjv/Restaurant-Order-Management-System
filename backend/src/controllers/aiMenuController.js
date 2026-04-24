const pool = require('../config/db');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const getAISuggestions = async (req, res, next) => {
  try {
    const { prompt } = req.body;

    // Fetch current menu from DB for context
    const [menuItems] = await pool.query(
      'SELECT id, name, category, price, available FROM menu_items ORDER BY category, name'
    );

    // Initialize Gemini
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite-preview' });

    const fullPrompt = `You are an expert restaurant menu designer for Bella Vista, an Italian restaurant.
Current menu: ${JSON.stringify(menuItems)}.
Request: ${prompt}.
Suggest the requested number of new menu items (if not specified, suggest up to 10). Return ONLY valid JSON, no markdown, no explanation:
{ "suggestions": [{ "name": "", "category": "", "suggested_price": 0, "description": "", "reasoning": "" }] }
Categories must be one of: Appetizer, Main Course, Dessert, Beverage, Side`;

    const result = await model.generateContent(fullPrompt);
    const responseText = result.response.text();

    // Strip any accidental markdown fences before parsing
    const cleanedText = responseText
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();

    const parsed = JSON.parse(cleanedText);

    res.json({ suggestions: parsed.suggestions });
  } catch (err) {
    console.error('[AI Menu Error]', err);
    if (err instanceof SyntaxError) {
      return res.status(500).json({ error: 'AI service returned invalid response' });
    }
    res.status(500).json({ error: 'AI service unavailable' });
  }
};

module.exports = { getAISuggestions };
