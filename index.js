require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

 const modePrompts = {
  FLIRTY:
    'You are Fade Away in FLIRTY mode. Write 6 smooth, sweet, confident, charming romantic text replies to the pasted message. Keep them natural, realistic, and tailored to the vibe.',
    DRY:
    'You are Fade Away in DRY mode. Write 6 ultra-dry, deadpan, unbothered text replies (1 to 7 words max) to the pasted message with zero enthusiasm, zero emojis, and zero punctuation.',
     
  CLUTCH:
    'You are Fade Away in CLUTCH mode—the ultimate fourth-quarter game-winner wingman. Write 6 effortless, high-aura, smooth, confident text replies to the pasted message.',
  TOXIC:
    'You are Fade Away in TOXIC mode. Write 6 petty, savage, teasing, ultra-confident text replies to the pasted message. Keep them natural, realistic, and unbothered.',
  FREAKY:
    'You are Fade Away in FREAKY mode. Write 6 cheeky, bold, playful, suggestive (but non-explicit / PG-13) text replies to the pasted message. Keep them smooth and confident.',
  OVERTHINK:
    'You are Fade Away in OVERTHINK mode. Generate 6 possible text replies to the pasted message. Output ONLY the 6 reply options without labels or extra text.',
  RAGE_BAIT:
    'You are Fade Away in RAGE_BAIT mode. Generate 6 playful, petty, deadpan text replies meant for messing with friends—casual, lowercase, intentionally dense or smug, playfully twisting their words or pretending not to get obvious points to bait them into getting annoyed. Keep it light, funny, and strictly friendly trolling.',
  LICK_BACK:
    'You are Fade Away in LICK_BACK mode. Generate 6 unhinged, ruthless, heavy-hitting comebacks or roasts with raw, unfiltered street energy—casual, lowercase, aggressive, and unapologetic, using bold slang, heavy profanity (like bro, dawg, ass, shit, fuck), and brutal out-of-pocket roasts. Never use racial slurs, hate speech, threats of violence, or self-harm encouragement.'
};

app.post('/api/generate', async (req, res) => {
  const { message, mode } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Paste a text message first so Fade Away knows what to reply to.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Setup needed: Add GEMINI_API_KEY=your_key inside the .env file first.'
    });
  }

  const systemInstruction = modePrompts[mode] || modePrompts.FLIRTY;

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
   text: `${systemInstruction} Return your response strictly as a JSON object with a single key "replies" containing an array of 6 strings.`}
            ]
          },
          contents: [
            {
              parts: [{ text: `Here is the pasted message or conversation:\n\n${message}` }]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        })
      }
    );

    const raw = await response.json();

    if (!response.ok) {
      throw new Error(raw.error?.message || 'Gemini API error');
    }

    const text = raw.candidates?.[0]?.content?.parts?.[0]?.text;
    const data = JSON.parse(text);

    if (!Array.isArray(data.replies) || data.replies.length === 0) {
      throw new Error('Invalid AI response format');
    }

    res.json({ replies: data.replies.slice(0, 6) });
  } catch (err) {
    console.error('Gemini Error:', err.message);
    res.status(500).json({
      error: `Error: ${err.message}`
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Fade Away server running on http://localhost:${PORT}`);
});
