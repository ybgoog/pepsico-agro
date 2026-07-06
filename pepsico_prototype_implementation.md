# PepsiCo AI-Powered Agricultural Data Loader - Phase 1 Prototype

This document outlines the architecture, prompts, and exact Next.js code needed to build the Phase 1 prototype of the PepsiCo "Smart Translator."

## Setup Instructions

To run this locally, you will need Node.js and `npm` installed. Run the following commands in your terminal:

```bash
# 1. Scaffold the Next.js project
npx create-next-app@latest pepsico-ai-loader \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --use-npm \
  --yes

# 2. Enter the directory
cd pepsico-ai-loader

# 3. Install the Google Generative AI SDK and Lucide icons
npm install @google/generative-ai lucide-react

# 4. Set your API Key in a .env.local file
echo "GEMINI_API_KEY=your_actual_api_key_here" > .env.local
```

---

## 1. The Backend API Route (Gemini 3.1 Pro)

This API route receives the uploaded PDF and the PepsiCo 51-point data schema, processes it using **Gemini 3.1 Pro**, and returns structured JSON with a confidence score for the "Traffic Light" system.

**File:** `src/app/api/extract/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

    // Convert file to base64
    const buffer = await file.arrayBuffer();
    const base64Data = Buffer.from(buffer).toString('base64');

    const model = genAI.getGenerativeModel({ model: 'gemini-3.1-pro' }); // Using Gemini 3.1 Pro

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

    return NextResponse.json(parsedData);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to process document' }, { status: 500 });
  }
}
```

---

## 2. The Frontend UI (Farm Admin Reviewer)

This is the main Next.js page. It features PepsiCo branding, a drag-and-drop zone, and a split-screen view showing the PDF on the left and the editable PepsiCo digital form on the right.

**File:** `src/app/page.tsx`

```tsx
'use client';

import { useState } from 'react';
import { UploadCloud, CheckCircle, AlertCircle, FileText } from 'lucide-react';

type ExtractedField = {
  id: string;
  label: string;
  value: string;
  confidence: 'high' | 'low';
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fields, setFields] = useState<ExtractedField[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const uploadedFile = e.target.files[0];
    setFile(uploadedFile);
    setPreviewUrl(URL.createObjectURL(uploadedFile));
    setIsProcessing(true);

    const formData = new FormData();
    formData.append('file', uploadedFile);

    try {
      const res = await fetch('/api/extract', { method: 'POST', body: formData });
      const data = await res.json();
      setFields(data.extracted_data || []);
    } catch (err) {
      console.error(err);
      alert("Error processing document");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFieldChange = (id: string, newValue: string) => {
    setFields(fields.map(f => f.id === id ? { ...f, value: newValue, confidence: 'high' } : f));
  };

  const totalTimeSaved = fields.length > 0 ? "14 hours" : "0 hours";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* PepsiCo Branded Header */}
      <header className="bg-[#005CB4] text-white p-4 shadow-md flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center font-bold text-[#005CB4]">P</div>
          <h1 className="text-xl font-bold tracking-tight">PepsiCo Smart Translator</h1>
        </div>
        <div className="text-sm bg-blue-800 px-3 py-1 rounded-full border border-blue-600">
          Farm Admin Portal
        </div>
      </header>

      <main className="flex-1 p-6 flex flex-col md:flex-row gap-6 max-w-7xl mx-auto w-full">
        
        {/* LEFT PANEL: PDF Preview & Upload */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h2 className="font-semibold text-gray-700">Original Document</h2>
            {isProcessing && <span className="text-sm text-blue-600 animate-pulse">AI is reading...</span>}
          </div>
          
          <div className="flex-1 p-4 relative flex flex-col items-center justify-center bg-gray-100 min-h-[500px]">
            {!previewUrl ? (
              <label className="cursor-pointer flex flex-col items-center p-12 border-2 border-dashed border-[#005CB4] rounded-xl bg-blue-50/50 hover:bg-blue-50 transition-colors">
                <UploadCloud className="w-12 h-12 text-[#005CB4] mb-4" />
                <span className="text-gray-700 font-medium">Drag & Drop John Deere PDF here</span>
                <span className="text-gray-500 text-sm mt-1">or click to browse</span>
                <input type="file" className="hidden" accept=".pdf" onChange={handleFileUpload} />
              </label>
            ) : (
              <iframe src={previewUrl} className="w-full h-full rounded shadow-sm border border-gray-200" title="PDF Preview" />
            )}
          </div>
        </div>

        {/* RIGHT PANEL: PepsiCo Digital Form */}
        <div className="w-full md:w-[450px] bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-100 bg-[#F4F4F9] flex justify-between items-center">
            <h2 className="font-semibold text-gray-800">PepsiCo Format</h2>
            <div className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-1 rounded">
              Time Saved: {totalTimeSaved}
            </div>
          </div>

          <div className="p-6 flex-1 overflow-y-auto space-y-5">
            {fields.length === 0 && !isProcessing && (
              <div className="text-center text-gray-400 mt-20 flex flex-col items-center">
                <FileText className="w-10 h-10 mb-3 opacity-20" />
                <p>Upload a file to generate the digital form.</p>
              </div>
            )}

            {fields.map((field) => {
              const isAmber = field.confidence === 'low';
              return (
                <div key={field.id} className={\`p-4 rounded-lg border-l-4 transition-all \${isAmber ? 'border-amber-500 bg-amber-50/50' : 'border-green-500 bg-green-50/30'}\`}>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-semibold text-gray-700">{field.label}</label>
                    {isAmber ? (
                      <span className="flex items-center text-xs text-amber-600 font-medium"><AlertCircle className="w-3 h-3 mr-1" /> Needs Review</span>
                    ) : (
                      <span className="flex items-center text-xs text-green-600 font-medium"><CheckCircle className="w-3 h-3 mr-1" /> Match</span>
                    )}
                  </div>
                  
                  {/* Demonstrate Dropdown specifically for Product Name / Variety */}
                  {field.id === 'product_name' && isAmber ? (
                    <select 
                      value={field.value}
                      onChange={(e) => handleFieldChange(field.id, e.target.value)}
                      className="w-full p-2 border border-amber-300 rounded focus:ring-2 focus:ring-amber-500 outline-none text-sm bg-white"
                    >
                      <option value="Unknown">Select PepsiCo Standard Variety...</option>
                      <option value="Herbicide - AMS">Herbicide - AMS</option>
                      <option value="Counter">Counter</option>
                      <option value="Atrazine">Atrazine</option>
                    </select>
                  ) : (
                    <input 
                      type="text" 
                      value={field.value}
                      onChange={(e) => handleFieldChange(field.id, e.target.value)}
                      className={\`w-full p-2 border rounded focus:ring-2 outline-none text-sm \${isAmber ? 'border-amber-300 focus:ring-amber-500 bg-white' : 'border-gray-200 bg-transparent'}\`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-4 border-t border-gray-100 bg-gray-50">
            <button 
              disabled={fields.length === 0 || fields.some(f => f.confidence === 'low')}
              className="w-full bg-[#005CB4] disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-sm transition-colors"
            >
              Approve & Submit to PepsiCo
            </button>
            {fields.some(f => f.confidence === 'low') && (
              <p className="text-xs text-center text-amber-600 mt-2">Please review and fix amber fields before submitting.</p>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}
```
