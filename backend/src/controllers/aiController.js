import { GoogleGenAI } from '@google/genai';

export const analyzeComplaint = async (req, res) => {
  try {
    const { description } = req.body;

    if (typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Complaint description is required'
      });
    }
    if (description.trim().length > 3000) {
      return res.status(400).json({ success: false, message: 'Description must be 3000 characters or fewer.' });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ success: false, message: 'AI analysis is not configured on this server.' });
    }

    const prompt = `
You are an infrastructure complaint analysis assistant
for Jharkhand CivicGuard.

Analyze this citizen complaint:

${description}

Provide:
1. Category
2. Risk level (High, Medium, Low)
3. Urgency
4. Public impact
5. Recommended action
6. Responsible department

Be concise and practical.
Do not invent facts that are not present in the complaint.
Clearly mention uncertainty where necessary.
`;

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
      contents: prompt
    });

    res.status(200).json({
      success: true,
      analysis: response.text
    });

  } catch (error) {
    console.error('AI analysis failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'AI analysis failed'
    });
  }
};
