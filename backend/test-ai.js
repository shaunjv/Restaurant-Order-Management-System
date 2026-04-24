const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function test() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite-preview' });
    const fullPrompt = 'Suggest 1 new menu item. Return ONLY valid JSON: { "suggestions": [{ "name": "", "category": "", "suggested_price": 0, "description": "", "reasoning": "" }] } Categories must be one of: Appetizer, Main Course, Dessert, Beverage, Side';
    const result = await model.generateContent(fullPrompt);
    const responseText = result.response.text();
    console.log('ResponseText:', responseText);
  } catch (e) {
    console.error('Error:', e);
  }
}
test();
