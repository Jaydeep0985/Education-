import 'dotenv/config';
import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/notes/expand', async (req, res) => {
    try {
      const { titleGu, titleEn, period, era } = req.body ?? {};
      if (!titleGu || typeof titleGu !== 'string') {
        res.status(400).json({ error: 'વિષયનું નામ આવશ્યક છે.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY સેટ કરેલ નથી. Settings > Secrets માં તપાસો.',
        });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'તમે ભારતના ટોચના UPSC CSE ઇતિહાસ શિક્ષક છો. હંમેશા શુદ્ધ, સરળ અને પરીક્ષાલક્ષી ગુજરાતીમાં તથ્ય આધારિત જવાબ આપો. બિનજરૂરી લખાણ ટાળો.',
        input: `UPSC Prelims + Mains માટે નીચેના ઇતિહાસ વિષય પર વધારાની ઊંડાણપૂર્વકની નોંધ તૈયાર કરો:
વિષય: ${titleGu} (${titleEn || ''})
કાળ: ${period || ''}
વિભાગ: ${era || ''}

કૃપા કરીને આપો:
1. extraPrelimsFacts: 4 અત્યંત મહત્વપૂર્ણ અને અનોખા Prelims MCQ તથ્યો (array of strings)
2. mainsModelAnswer: 140-180 શબ્દોનો સ્પષ્ટ, માળખાગત Mains મોડેલ જવાબ (પરિચય, મુખ્ય મુદ્દાઓ, નિષ્કર્ષ)
3. gujaratLink: ગુજરાતના ઇતિહાસ/વારસા સાથેનું જોડાણ (2-3 વાક્યો)
4. currentRelevance: વર્તમાન પ્રવાહો અથવા આધુનિક ભારત સાથે પ્રાસંગિકતા (2-3 વાક્યો)
5. memoryTrick: યાદ રાખવાની સરળ શોર્ટકટ/ટ્રિક (1-2 વાક્યો)`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              extraPrelimsFacts: {
                type: 'array',
                items: { type: 'string' },
              },
              mainsModelAnswer: { type: 'string' },
              gujaratLink: { type: 'string' },
              currentRelevance: { type: 'string' },
              memoryTrick: { type: 'string' },
            },
            required: [
              'extraPrelimsFacts',
              'mainsModelAnswer',
              'gujaratLink',
              'currentRelevance',
              'memoryTrick',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI વિશ્લેષણમાં ભૂલ આવી.';
      res.status(500).json({ error: msg });
    }
  });

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((e) => {
  console.error(e);
  process.exit(1);
});
