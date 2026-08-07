const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function suggestSubject(title, description) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const prompt = `Based on this student doubt, suggest ONE short subject category (2-4 words max, like "Data Structures", "Web Development", "Database Management", "Operating Systems", etc.). Only respond with the subject name, nothing else.

Title: ${title}
Description: ${description}`;

    const result = await model.generateContent(prompt);
    const response = result.response.text().trim();

    console.log('Gemini raw response:', response);

    return response;
  } catch (error) {
    console.error('Gemini API error:', error.message);
    console.error('Full error:', error);
    return null;
  }
}

module.exports = { suggestSubject };