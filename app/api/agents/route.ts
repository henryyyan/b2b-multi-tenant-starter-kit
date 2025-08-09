import { NextRequest, NextResponse } from 'next/server'
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'

export async function POST(request: NextRequest) {
  try {
    const { name, prompt, firstMessage, apiKey, voiceId } = await request.json()

    if (!name || !prompt || !firstMessage || !apiKey) {
      return NextResponse.json(
        { error: 'Missing required fields: name, prompt, firstMessage, apiKey' },
        { status: 400 }
      )
    }

    const client = new ElevenLabsClient({
      apiKey: apiKey
    })

    // Test the API connection by listing available voices
    const voices = await client.voices.getAll()
    const defaultVoiceId = voiceId || (voices.voices?.[0]?.voice_id) || 'pNInz6obpgDQGcFmaJgB'

    // Generate initial audio for the first message to test the setup
    const audio = await client.textToSpeech.convert(defaultVoiceId, {
      text: firstMessage,
      model_id: "eleven_multilingual_v2"
    })

    // Store agent configuration (in a real app, you'd save this to a database)
    const agentId = `agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    return NextResponse.json({
      success: true,
      agent: {
        id: agentId,
        name,
        prompt,
        firstMessage,
        voiceId: defaultVoiceId,
        createdAt: new Date().toISOString(),
        audioGenerated: true
      }
    })

  } catch (error) {
    console.error('Error creating agent:', error)
    
    return NextResponse.json(
      { 
        error: 'Failed to create agent', 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}