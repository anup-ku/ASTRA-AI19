# JARVIS Voice Setup

This version supports **voice input and voice replies** using the browser's built-in speech APIs. No additional speech API key is required for local development.

## How to use
1. Start the backend on port 5000.
2. Start the frontend on port 5173.
3. Open the JARVIS app in current Google Chrome or Microsoft Edge.
4. Allow microphone access when prompted.
5. Click the **microphone** button.
6. Speak your command. JARVIS sends the transcript to `/api/chat`.
7. The AI response appears in the conversation and is spoken aloud automatically.

## Language
Use the language selector beside the speaker control:
- **EN** = English (India) `en-IN`
- **HI** = Hindi (India) `hi-IN`
- **US** = English (US) `en-US`

## Voice replies
The speaker button toggles automatic spoken replies. Voice-triggered commands always request a spoken reply.

## Online AI
Set `AI_PROVIDER=openai` and `OPENAI_API_KEY=...` in `backend/.env` to use the OpenAI-powered `/api/chat` endpoint. Keep the API key only on the backend.

## Browser limitations
SpeechRecognition availability varies by browser/OS. Chrome and Edge are recommended. SpeechSynthesis uses the voices installed/available in the browser/operating system.
