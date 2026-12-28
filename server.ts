import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Create Gemini SDK clients lazily / safely so missing key returns clean HTTP errors
function getApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return key;
}

function getAiClients() {
  const apiKey = getApiKey();
  if (!apiKey) return null;
  const headers = { 'User-Agent': 'aistudio-build' };
  const ai = new GoogleGenAI({ apiKey, httpOptions: { headers } });
  const v1betaAi = new GoogleGenAI({ apiKey, apiVersion: 'v1beta', httpOptions: { headers } });
  const imageBetaAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: { headers, timeout: 300_000 },
  });
  return { ai, v1betaAi, imageBetaAi };
}

function extractInteractionText(interaction: any): string {
  if (!interaction) return '';
  if (typeof interaction.output_text === 'string' && interaction.output_text.trim()) {
    return interaction.output_text;
  }
  const outputs = interaction.outputs;
  if (Array.isArray(outputs)) {
    const parts: string[] = [];
    for (const out of outputs) {
      if (out?.type === 'text' && typeof out.text === 'string') {
        parts.push(out.text);
      } else if (Array.isArray(out?.content)) {
        for (const block of out.content) {
          if (block?.type === 'text' && typeof block.text === 'string') {
            parts.push(block.text);
          }
        }
      }
    }
    if (parts.length > 0) return parts.join('\n\n');
  }
  // Check step history for deep research / agent interactions
  const steps = interaction.steps;
  if (Array.isArray(steps)) {
    const parts: string[] = [];
    for (const step of steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const block of step.content) {
          if (block?.type === 'text' && typeof block.text === 'string') {
            parts.push(block.text);
          }
        }
      }
    }
    if (parts.length > 0) return parts.join('\n\n');
  }
  return '';
}

function formatApiError(err: any): { status: number; message: string; code?: string } {
  const status =
    typeof err?.status === 'number' && err.status >= 400 && err.status < 600
      ? err.status
      : typeof err?.statusCode === 'number'
      ? err.statusCode
      : 500;
  const rawMessage = err?.message || String(err) || 'Unexpected server error';
  return {
    status,
    message: rawMessage.slice(0, 600),
    code: err?.code,
  };
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

const ALLOWED_DOC_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
]);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Health & config status (never exposes secret values)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(getApiKey()),
      models: {
        assistant: 'gemini-helium',
        decisions: 'gemini-decision-2',
        svgLayering: 'gemini-nano-banana-3',
        embeddings: 'gemini-embedding-2',
        deepResearch: 'deep-research-preview-04-2026',
        liveWorld: 'models/genie-4',
      },
    });
  });

  // 1. Personal AI Assistant (gemini-helium)
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const { prompt, mode = 'advanced', language = 'ar', context = '', history = [] } = req.body ?? {};
    if (typeof prompt !== 'string' || !prompt.trim()) {
      res.status(400).json({ error: 'Prompt is required.' });
      return;
    }

    const modeInstructions: Record<string, string> = {
      basic:
        language === 'ar'
          ? 'أجب باختصار ووضوح وخطوات عملية مباشرة دون إطالة.'
          : 'Respond concisely with clear, direct actionable steps.',
      advanced:
        language === 'ar'
          ? 'تصرف كمخطط استراتيجي شخصي ذكي داخل نظام الظل. حلل المهام والأهداف والوقت واكشف التعارضات واقترح خطة عملية واضحة.'
          : 'Act as a smart personal strategic planner inside Shadow System. Analyze tasks, goals, schedule conflicts, and propose actionable plans.',
      strategic:
        language === 'ar'
          ? 'تصرف كمستشار استراتيجي عميق. قسّم المهارات والأهداف الكبرى إلى مراحل أسبوعية، حلل المخاطر والأنماط المتكررة للمهام المؤجلة، واقترح تحسينات طويلة المدى.'
          : 'Act as a deep strategic advisor. Break major goals into weekly milestones, identify recurring procrastination patterns, and design sustainable long-term systems.',
    };

    const thinkingLevel = mode === 'basic' ? 'low' : mode === 'strategic' ? 'high' : 'medium';

    const historyText = Array.isArray(history)
      ? history
          .slice(-8)
          .map((m: any) => `${m?.role === 'user' ? 'USER' : 'ASSISTANT'}: ${String(m?.content ?? '').slice(0, 600)}`)
          .join('\n')
      : '';

    const fullPrompt = [
      `System Role: ${modeInstructions[mode] ?? modeInstructions.advanced}`,
      language === 'ar'
        ? 'اللغة المطلوبة: العربية الفصحى المبسطة والاحترافية.'
        : 'Required language: Clear, professional English.',
      context ? `User Context Snapshot:\n${String(context).slice(0, 3500)}` : '',
      historyText ? `Recent Conversation:\n${historyText}` : '',
      `User Request:\n${prompt.trim().slice(0, 4000)}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const interaction = await (clients.ai as any).interactions.create({
        model: 'gemini-helium',
        input: fullPrompt,
        generation_config: { thinking_level: thinkingLevel },
      });
      const text = extractInteractionText(interaction);
      res.json({
        text,
        model: 'gemini-helium',
        mode,
        interactionId: interaction?.id ?? null,
      });
    } catch (err: any) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  // 2. Document & File Analysis (gemini-helium)
  app.post('/api/ai/analyze-doc', upload.single('file'), async (req: Request, res: Response) => {
    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const file = req.file;
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const language = req.body?.language === 'en' ? 'en' : 'ar';

    if (!file) {
      res.status(400).json({ error: 'No file uploaded.' });
      return;
    }

    const ext = path.extname(file.originalname).toLowerCase();
    const mimeByExt: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      '.txt': 'text/plain',
      '.md': 'text/markdown',
      '.csv': 'text/csv',
      '.json': 'application/json',
    };
    const mimeType = ALLOWED_DOC_MIMES.has(file.mimetype)
      ? file.mimetype
      : mimeByExt[ext] || '';

    if (!mimeType) {
      res.status(400).json({
        error: `Unsupported file type: ${file.mimetype || ext}. Allowed: PDF, DOCX, XLSX, PPTX, TXT, MD, CSV, JSON.`,
      });
      return;
    }

    const defaultPrompt =
      language === 'ar'
        ? 'حلل هذا المستند بدقة: قدم ملخصاً تنفيذياً، أهم النقاط والبيانات المستخرجة، وأي مهام أو خطوات عملية مقترحة، واستشهد بأرقام الصفحات أو الأقسام إن وجدت.'
        : 'Analyze this document thoroughly: provide an executive summary, key extracted facts/data, actionable tasks or next steps, and cite section/page references where available.';

    const promptText = question || defaultPrompt;

    try {
      const isText = mimeType.startsWith('text/') || mimeType === 'application/json';
      let input: any;
      if (isText) {
        const textContent = file.buffer.toString('utf-8').slice(0, 60000);
        input = `${promptText}\n\n--- Document (${file.originalname}) ---\n${textContent}`;
      } else {
        const base64Data = file.buffer.toString('base64');
        input = [
          { type: 'text', text: promptText },
          {
            type: 'document',
            data: base64Data,
            mime_type: mimeType,
          },
        ];
      }

      const interaction = await (clients.ai as any).interactions.create({
        model: 'gemini-helium',
        input,
        generation_config: { thinking_level: 'medium' },
      });

      res.json({
        text: extractInteractionText(interaction),
        fileName: file.originalname,
        mimeType,
        sizeBytes: file.size,
        model: 'gemini-helium',
      });
    } catch (err: any) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  // 3. Fast Decisions & Rubric Scoring (gemini-decision-2 on v1beta)
  app.post('/api/ai/decide', async (req: Request, res: Response) => {
    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const { content, decisions } = req.body ?? {};
    if (typeof content !== 'string' || !content.trim()) {
      res.status(400).json({ error: 'Content to evaluate is required.' });
      return;
    }
    if (!Array.isArray(decisions) || decisions.length === 0) {
      res.status(400).json({ error: 'At least one decision definition is required.' });
      return;
    }

    try {
      const result = await (clients.v1betaAi as any).decisions.create({
        model: 'gemini-decision-2',
        input: content.trim().slice(0, 6000),
        decisions: decisions.slice(0, 6),
      });
      res.json({
        result,
        model: 'gemini-decision-2',
      });
    } catch (err: any) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  // 4. Semantic Search & Match (gemini-embedding-2)
  app.post('/api/ai/embed-search', async (req: Request, res: Response) => {
    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const { query, items } = req.body ?? {};
    if (typeof query !== 'string' || !query.trim()) {
      res.status(400).json({ error: 'Search query is required.' });
      return;
    }
    if (!Array.isArray(items) || items.length === 0) {
      res.json({ matches: [], model: 'gemini-embedding-2' });
      return;
    }

    const cappedItems = items.slice(0, 40).map((it: any) => ({
      id: String(it.id),
      type: String(it.type || 'item'),
      title: String(it.title || '').slice(0, 180),
      text: String(it.text || '').slice(0, 500),
    }));

    try {
      const contents = [
        query.trim().slice(0, 500),
        ...cappedItems.map((it) => `${it.title}\n${it.text}`),
      ];
      const resp = await (clients.ai as any).models.embedContent({
        model: 'gemini-embedding-2',
        contents,
      });

      const embeddings: number[][] = Array.isArray(resp?.embeddings)
        ? resp.embeddings.map((e: any) => e?.values ?? [])
        : [];

      const queryVec = embeddings[0] ?? [];
      if (queryVec.length === 0) {
        res.status(502).json({ error: 'Embedding model returned empty vector.' });
        return;
      }

      const matches = cappedItems
        .map((it, idx) => {
          const vec = embeddings[idx + 1] ?? [];
          const score = vec.length ? cosineSimilarity(queryVec, vec) : 0;
          return { ...it, score: Math.round(score * 1000) / 1000 };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 15);

      res.json({ matches, model: 'gemini-embedding-2' });
    } catch (err: any) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  // 5. Editable SVG Layering (gemini-nano-banana-3 on v1beta)
  app.post('/api/ai/svg-layers', async (req: Request, res: Response) => {
    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const { prompt } = req.body ?? {};
    if (typeof prompt !== 'string' || !prompt.trim()) {
      res.status(400).json({ error: 'Design prompt is required.' });
      return;
    }

    try {
      const interaction = await (clients.imageBetaAi as any).interactions.create({
        model: 'gemini-nano-banana-3',
        input: prompt.trim().slice(0, 1200),
        generation_config: {
          image_config: { task: 'svg_layering' },
          thinking_level: 'medium',
        },
      });

      const outputs = Array.isArray(interaction?.outputs) ? interaction.outputs : [];
      let svgText = '';
      for (const out of outputs) {
        if (out?.mime_type === 'image/svg+xml' && typeof out.data === 'string') {
          svgText = Buffer.from(out.data, 'base64').toString('utf-8');
          break;
        }
        if (Array.isArray(out?.content)) {
          for (const block of out.content) {
            if (block?.mime_type === 'image/svg+xml' && typeof block.data === 'string') {
              svgText = Buffer.from(block.data, 'base64').toString('utf-8');
              break;
            }
          }
        }
        if (svgText) break;
      }

      // Some responses may place raw svg markup in text output
      if (!svgText) {
        const raw = extractInteractionText(interaction);
        const match = raw.match(/<svg[\s\S]*<\/svg>/i);
        if (match) svgText = match[0];
      }

      if (!svgText) {
        res.status(502).json({
          error: 'No SVG layer output was returned by the model.',
        });
        return;
      }

      res.json({
        svg: svgText,
        model: 'gemini-nano-banana-3',
        interactionId: interaction?.id ?? null,
      });
    } catch (err: any) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  // 6. Deep Research Agent (deep-research-preview-04-2026)
  app.post('/api/ai/deep-research', async (req: Request, res: Response) => {
    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const { topic, collaborative = false, language = 'ar' } = req.body ?? {};
    if (typeof topic !== 'string' || !topic.trim()) {
      res.status(400).json({ error: 'Research topic is required.' });
      return;
    }

    const instruction =
      language === 'ar'
        ? `${topic.trim().slice(0, 2000)}\n\nاكتب التقرير النهائي باللغة العربية مع ذكر المصادر والروابط.`
        : topic.trim().slice(0, 2000);

    try {
      const payload: any = {
        agent: 'deep-research-preview-04-2026',
        input: instruction,
        background: true,
      };
      if (collaborative) {
        payload.agent_config = {
          type: 'deep_research',
          collaborative_planning: true,
        };
      }
      const interaction = await (clients.ai as any).interactions.create(payload);
      res.json({
        interactionId: interaction?.id,
        status: interaction?.status ?? 'in_progress',
        agent: 'deep-research-preview-04-2026',
      });
    } catch (err: any) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  app.get('/api/ai/deep-research/:id', async (req: Request, res: Response) => {
    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const id = String(req.params.id || '').trim();
    if (!id) {
      res.status(400).json({ error: 'Missing interaction id.' });
      return;
    }

    try {
      const interaction = await (clients.ai as any).interactions.get(id);
      res.json({
        interactionId: interaction?.id ?? id,
        status: interaction?.status ?? 'unknown',
        text: extractInteractionText(interaction),
        stepsCount: Array.isArray(interaction?.steps) ? interaction.steps.length : 0,
      });
    } catch (err: any) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  // 7. Genie 4 Playable Live World (v1beta WebRTC ephemeral authToken)
  app.post('/api/ai/genie/start', async (_req: Request, res: Response) => {
    const clients = getAiClients();
    if (!clients) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    try {
      const interaction = await (clients.v1betaAi as any).interactions.create({
        model: 'models/genie-4',
        api_version: 'v1beta',
      });
      const tokenResp = await (clients.v1betaAi as any).interactions.authTokens.create(
        interaction.id,
        { api_version: 'v1beta' }
      );
      const authToken = tokenResp?.token ?? tokenResp?.auth_token ?? tokenResp?.authToken ?? tokenResp;
      res.json({
        interactionId: interaction.id,
        authToken: typeof authToken === 'string' ? authToken : authToken?.value ?? '',
        model: 'models/genie-4',
      });
    } catch (err: any) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  // Mount Vite middleware in dev or static dist in prod
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get(/.*/, (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shadow System server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
