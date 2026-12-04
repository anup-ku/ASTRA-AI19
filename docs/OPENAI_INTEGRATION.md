# OpenAI integration architecture

Browser -> JARVIS frontend -> Node/Express backend -> OpenAI Responses API
                                             \\-> web_search when enabled

The API key is kept in `backend/.env` only. The frontend never sees the key.

For current data, the backend attaches the Responses API `web_search` tool. The model can then search the public web and return a grounded answer. The UI displays source links returned with the response when available.

The current JARVIS voice experience uses browser SpeechRecognition and SpeechSynthesis. A production-grade realtime voice implementation can later move to the OpenAI Realtime API with short-lived client credentials.
