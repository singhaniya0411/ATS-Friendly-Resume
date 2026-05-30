// app/api/list-models/route.js
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`
    )
    const data = await response.json()
    
    // Filter for models that support generateContent
    const supportedModels = data.models?.filter(model => 
      model.supportedGenerationMethods?.includes('generateContent')
    ) || []
    
    return NextResponse.json({
      allModels: data.models,
      supportedModels: supportedModels.map(m => m.name)
    })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}