import { GoogleGenerativeAI } from '@google/generative-ai';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Inicializar Gemini
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.5-flash-lite'
    });

    // Prompt para generar un dad joke en español
    const prompt = "Cuéntame un chiste corto de papá en español. Solo el chiste, nada más. Que sea apropiado para toda la familia y gracioso.";

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const joke = response.text();

    return res.status(200).json({ joke: joke.trim() });

  } catch (error) {
    console.error('Error calling Gemini:', error);
    return res.status(500).json({
      error: 'Error generating joke'
    });
  }
}
