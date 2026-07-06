import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set. Running in Demo Mode with mock agronomist data.");
      // Return realistic mock data for the demo
      return NextResponse.json({
        isDemo: true,
        extracted_data: [
          { id: "field_name", label: "Field Name", value: "North Oak Field 4", confidence: "high" },
          { id: "crop_season", label: "Crop Season", value: "2025", confidence: "high" },
          { id: "application_rate", label: "Application Rate", value: "12.5 gal/ac", confidence: "high" },
          { id: "total_products", label: "Total Products", value: "550 gal", confidence: "high" },
          { id: "product_name", label: "Product Name", value: "Atrazine", confidence: "low" },
          { id: "pepsico_agronomist", label: "PepsiCo Agronomist", value: "Dr. Sarah Jenkins", confidence: "high" }
        ]
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    // Convert file to base64
    const buffer = await file.arrayBuffer();
    const base64Data = Buffer.from(buffer).toString('base64');

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' }); // Stable Gemini 1.5 Pro

    const prompt = `
      You are an expert agronomist data translator for PepsiCo. 
      Read the attached John Deere agricultural PDF report (Application, Seeding, or Harvest).
      Extract the data and map it EXACTLY to the following PepsiCo JSON schema.
      For each field, return the "value", and a "confidence" string ("high" for 100% match, "low" if unsure/amber).

      PepsiCo Target Fields to extract:
      1. "field_name": (Field ID or name)
      2. "crop_season": (Year YYYY)
      3. "application_rate": (Application rate for liquids/dry in gal/ac or kg/ha)
      4. "total_products": (Total amount applied)
      5. "product_name": (Name of the chemical or seed variety)
      6. "pepsico_agronomist": (Leave blank if not found)

      Respond ONLY in valid JSON format matching this structure:
      {
        "extracted_data": [
          { "id": "field_name", "label": "Field Name", "value": "...", "confidence": "high" },
          { "id": "product_name", "label": "Product Name", "value": "...", "confidence": "low" }
        ]
      }
    `;

    const result = await model.generateContent([
      {
        inlineData: {
          data: base64Data,
          mimeType: file.type || 'application/pdf',
        },
      },
      prompt,
    ]);

    const text = result.response.text();
    const jsonString = text.replace(/```json\n?|\n?```/g, ''); // Clean markdown formatting
    const parsedData = JSON.parse(jsonString);

    return NextResponse.json({
      isDemo: false,
      ...parsedData
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to process document' }, { status: 500 });
  }
}

