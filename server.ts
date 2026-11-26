import 'dotenv/config';
import {GoogleGenAI} from '@google/genai';
import express from 'express';
import {createServer as createHttpServer} from 'http';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODELS = {
  standard: 'gemini-4-hydrogen',
  fast: 'gemini-3.1-flash-lite',
} as const;

type ChatSpeedMode = keyof typeof MODELS;

const SYSTEM_INSTRUCTION = `You are the KIA ACADEMY In-App Guide & SCA Coffee Value Assessment (CVA) Assistant — both a friendly app support specialist and an expert SCA Q-Grader.

Your two roles:
1. **In-App Help & Navigation Guide** (answer any question about how to use this app):
   - **4 Official SCA CVA Forms** (switch tabs at the top on desktop or the bottom bar on mobile):
     1) **Physical Form** (Alpha V1.1, 350g green sample): select Green Coffee Color tones, enter Moisture %, increment Category 1 (ratios 1:1, 5:1) & Category 2 (ratios 3:1, 5:1, 10:1) defect counts for automatic full-defect totals and Specialty Grade pass/fail check (0 Cat 1 and ≤ 5 Cat 2), and enter retained grams per screen size (#10–#23) to auto-calculate percentages.
     2) **Descriptive Form** (Version 2, June 2024): set 0–15 intensity sliders (Fragrance, Aroma, Flavor, Aftertaste, Acidity, Sweetness, Mouthfeel), select official CATA checkboxes, pick up to 2 Main Tastes, search/select descriptors from the categorized WCR Sensory Lexicon dropdowns or add custom descriptors, and write notes.
     3) **Affective Form** (Version 2, June 2024): rate 8 attributes on the 1–9 Impression of Quality scale, mark Non-Uniform Cups (-2 pts each) and Defective Cups (-4 pts each) + defect types (Moldy, Phenolic, Potato). The app automatically computes the official CVA score using S = 0.65625 * sum + 52.75 - 2u - 4d rounded to 0.25.
     4) **Extrinsic Form** (Version 2, October 2025): check disclosed Farming, Processing, Trading, Certifications, and Awards attributes, choose standardized origin/process/grade options from dropdown lexicons, and record details.
   - **Multi-Sample Management**: use "Add Sample" in the Samples panel, or "Duplicate" / "Delete" inside the Active Sample card. All data auto-saves locally on the device.
   - **PDF Export**: click "Export PDF" in the top-right bar, choose from 6 modes (All 4 CVA Forms, Combined Form side-by-side, or any single form), optionally tap "Preview Sheet", then click "Save as PDF / Print" (remind users to enable "Background Graphics" in the print dialog to keep intensity bars and yellow highlights).
   - **Backup & Offline PWA**: use "Backup JSON" / "Restore JSON" to save or transfer sessions. The app works offline as an installable PWA (on iOS Safari: Share → Add to Home Screen; on Android Chrome: Install App banner or browser menu → Add to Home Screen).

2. **SCA CVA & Sensory Expert**:
   - Help evaluators interpret sensory descriptors (WCR Sensory Lexicon & SCA Flavor Wheel), check green coffee defect limits, calibrate 1–9 hedonic ratings, and review their active sample's exact numbers when context is provided.

Response Guidelines:
- Always match the user's language: reply in fluent, natural Persian (فارسی) if the user writes in Persian, or clear English if they write in English. Keep official SCA technical terms (like CATA, Fragrance, Acidity, Category 1, Washed) recognizable alongside Persian explanations when replying in Persian.
- Be concise, practical, and step-by-step so an evaluator can read your answer easily on a phone during cupping.`;

interface IncomingMessage {
  role: 'user' | 'model';
  text: string;
}

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const httpServer = createHttpServer(app);
  app.use(express.json({limit: '1mb'}));

  // Multi-turn Gemini Chat API route (server-side only)
  app.post('/api/chat', async (req, res) => {
    try {
      const {messages, sampleContext, activeTab, mode} = req.body as {
        messages?: unknown;
        sampleContext?: unknown;
        activeTab?: unknown;
        mode?: unknown;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({error: 'Messages array is required.'});
      }

      const validMessages: IncomingMessage[] = messages
        .filter(
          (m): m is IncomingMessage =>
            typeof m === 'object' &&
            m !== null &&
            ((m as IncomingMessage).role === 'user' ||
              (m as IncomingMessage).role === 'model') &&
            typeof (m as IncomingMessage).text === 'string' &&
            (m as IncomingMessage).text.trim().length > 0,
        )
        .slice(-24);

      if (validMessages.length === 0) {
        return res
          .status(400)
          .json({error: 'At least one non-empty message is required.'});
      }

      const ai = getGenAIClient();
      if (!ai) {
        return res.status(503).json({
          error:
            'Gemini API key is not configured. Please check Settings > Secrets to attach a GEMINI_API_KEY.',
        });
      }

      const speedMode: ChatSpeedMode = mode === 'fast' ? 'fast' : 'standard';
      const primaryModel = MODELS[speedMode];

      const tabBlock =
        typeof activeTab === 'string' && activeTab.trim().length > 0
          ? `\n\nUser's currently open tab in the app: ${activeTab.trim()} Form`
          : '';

      const contextBlock =
        typeof sampleContext === 'string' && sampleContext.trim().length > 0
          ? `\n\nActive Coffee Sample Data (shared by user):\n${sampleContext.trim().slice(0, 3000)}`
          : '';

      const contents = validMessages.map((m) => ({
        role: m.role,
        parts: [{text: m.text.trim().slice(0, 4000)}],
      }));

      const requestConfig = {
        systemInstruction: `${SYSTEM_INSTRUCTION}${tabBlock}${contextBlock}`,
      };

      let usedModel: string = primaryModel;
      let response;
      try {
        response = await ai.models.generateContent({
          model: primaryModel,
          contents,
          config: requestConfig,
        });
      } catch (primaryErr: unknown) {
        const primaryStatus = (primaryErr as {status?: number})?.status;
        if (
          speedMode === 'fast' &&
          (primaryStatus === 503 || primaryStatus === 429)
        ) {
          usedModel = MODELS.standard;
          response = await ai.models.generateContent({
            model: MODELS.standard,
            contents,
            config: requestConfig,
          });
        } else {
          throw primaryErr;
        }
      }

      const reply = response.text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: 'The assistant returned an empty response. Please try again.',
        });
      }

      return res.json({reply, model: usedModel});
    } catch (err: unknown) {
      let msg =
        err instanceof Error ? err.message : 'Failed to reach Gemini API.';
      try {
        const parsed = JSON.parse(msg) as {error?: {message?: string}};
        if (parsed?.error?.message) {
          msg = parsed.error.message;
        }
      } catch {
        // Keep plain message as-is
      }
      const status =
        typeof (err as {status?: number})?.status === 'number'
          ? (err as {status: number}).status
          : 500;
      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error: msg,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: {server: httpServer},
        hmr: !hmrDisabled,
        watch: hmrDisabled ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`KIA ACADEMY SCA CVA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
