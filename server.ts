import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

interface StoryRequestBody {
  topicTitle?: string;
  question?: string;
  eraLabel?: string;
}

interface HistorianStoryResponse {
  title: string;
  narrative: string;
  takeaway: string;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/story', async (req, res) => {
    const body = (req.body ?? {}) as StoryRequestBody;
    const topicTitle = typeof body.topicTitle === 'string' ? body.topicTitle.trim() : '';
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    const eraLabel = typeof body.eraLabel === 'string' ? body.eraLabel.trim() : '';

    if (!topicTitle && !question) {
      res.status(400).json({ error: 'Please select a topic or enter a historical question.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Add a Gemini API key in Settings > Secrets to ask the AI Historian.',
      });
      return;
    }

    const userPrompt = [
      eraLabel ? `Current atlas era focus: ${eraLabel}.` : '',
      topicTitle ? `Topic: ${topicTitle}.` : '',
      question ? `Reader question: ${question}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are a concise, scholarly Vienna & Austrian historian explaining how the House of Habsburg shaped Central Europe and how modern Austria transitioned into a democratic neutral republic. Ground every answer in real dates, Vienna places, and constitutional turning points (such as 1278 Marchfeld, 1683 Siege of Vienna, Maria Theresa, 1848 & 1867 Compromise, November 12, 1918 First Republic, Red Vienna, 1938 Anschluss, 1945–1955 Four-Power Occupation, and the 1955 State Treaty). Keep narrative to 2 vivid, factual paragraphs (roughly 110–160 words total), and takeaway to 1 crisp sentence.',
        input: userPrompt,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              narrative: { type: 'string' },
              takeaway: { type: 'string' },
            },
            required: ['title', 'narrative', 'takeaway'],
          },
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'The AI Historian returned an empty response.' });
        return;
      }

      let parsed: HistorianStoryResponse;
      try {
        const json = JSON.parse(rawText) as Partial<HistorianStoryResponse>;
        parsed = {
          title:
            typeof json.title === 'string' && json.title.trim()
              ? json.title.trim()
              : topicTitle || 'Vienna Historical Chronicle',
          narrative:
            typeof json.narrative === 'string' && json.narrative.trim()
              ? json.narrative.trim()
              : rawText,
          takeaway:
            typeof json.takeaway === 'string' ? json.takeaway.trim() : '',
        };
      } catch {
        parsed = {
          title: topicTitle || 'Vienna Historical Chronicle',
          narrative: rawText,
          takeaway: '',
        };
      }

      res.json(parsed);
    } catch (err: unknown) {
      const status =
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        typeof (err as { status?: unknown }).status === 'number'
          ? (err as { status: number }).status
          : 502;
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach the Gemini AI Historian right now.';
      res.status(status >= 400 && status < 600 ? status : 502).json({ error: message });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vindobona to Vienna server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
