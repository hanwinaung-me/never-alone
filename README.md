# Never Alone

**You Are Never Alone — A Companion for Every Lonely Heart.**

Never Alone is an early web-app prototype for a bilingual (Burmese/English) AI companion. It includes a responsive chat UI, browser speech input where supported, browser text-to-speech, and a server-side Gemini API endpoint.

## Included in this starter
- Burmese / English interface toggle
- Text chat UI
- Microphone speech-to-text using the browser Web Speech API (browser support varies)
- Read assistant messages aloud using browser speech synthesis (available voices depend on the device)
- Server-side Gemini integration; the API key is never exposed to frontend JavaScript
- No login or registration in this prototype
- No permanent chat storage in this prototype

## Run locally
1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and add your Gemini API key.
3. Install dependencies: `npm install`
4. Start the API server: `npm start`
5. In another terminal start the frontend: `npm run dev`

## Deploy on Render
1. Open Render and create a new Web Service connected to this repository.
2. Use the included `render.yaml` settings, or set build command to `npm install && npm run build` and start command to `npm start`.
3. Add `GEMINI_API_KEY` as a secret environment variable in Render.
4. Deploy and check `/api/health`.

## Important
- Never put API keys in frontend code or commit real secrets to GitHub.
- AI responses require a valid Gemini API key and may incur usage costs.
- Browser microphone and speech features require a supported browser and usually HTTPS.
- This prototype has no account system and does not save chat history permanently.
- Before public launch, add rate limiting, abuse prevention, privacy/retention controls, accessibility testing, safety reporting, and clear user consent.
- Do not place third-party ads until the site has a clear privacy policy, terms, age-appropriate design, and ad-network approval. Approval and revenue are not guaranteed.
- The AI is not a human or a substitute for professional mental-health care.
