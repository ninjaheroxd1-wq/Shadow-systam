import React, { useEffect, useMemo, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import { GoogleGenAI } from '@google/genai';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Layers,
  Loader2,
  Play,
  Square,
  Upload,
} from 'lucide-react';
import { useShadow } from '../store/ShadowContext';

type StudioTab = 'docs' | 'svg' | 'research' | 'genie';

interface SvgLayerItem {
  id: string;
  label: string;
  visible: boolean;
  html: string;
}

function parseSvgLayers(rawSvg: string): { attrs: string; viewBox: string; layers: SvgLayerItem[] } {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
  const svgEl = doc.querySelector('svg');
  if (!svgEl) return { attrs: '', viewBox: '0 0 800 500', layers: [] };
  const viewBox = svgEl.getAttribute('viewBox') || '0 0 800 500';
  const groups = Array.from(svgEl.children).filter((el) => el.tagName.toLowerCase() === 'g');
  const sourceEls = groups.length > 0 ? groups : Array.from(svgEl.children);
  const layers: SvgLayerItem[] = sourceEls.map((el, i) => ({
    id: el.getAttribute('id') || `layer_${i + 1}`,
    label: el.getAttribute('id') || el.getAttribute('data-name') || `Layer ${i + 1}`,
    visible: true,
    html: el.outerHTML,
  }));
  return { attrs: '', viewBox, layers };
}

export const AiStudioView: React.FC = () => {
  const { state } = useShadow();
  const lang = state.settings.language;

  const [tab, setTab] = useState<StudioTab>('docs');

  // Document Analyst state (gemini-helium)
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docQuestion, setDocQuestion] = useState('');
  const [docResult, setDocResult] = useState('');
  const [docLoading, setDocLoading] = useState(false);
  const [docError, setDocError] = useState('');

  // SVG Layering state (gemini-nano-banana-3)
  const [svgPrompt, setSvgPrompt] = useState('');
  const [svgViewBox, setSvgViewBox] = useState('0 0 800 500');
  const [svgLayers, setSvgLayers] = useState<SvgLayerItem[]>([]);
  const [svgLoading, setSvgLoading] = useState(false);
  const [svgError, setSvgError] = useState('');

  // Deep Research state (deep-research-preview-04-2026)
  const [researchTopic, setResearchTopic] = useState('');
  const [researchCollab, setResearchCollab] = useState(false);
  const [researchId, setResearchId] = useState('');
  const [researchStatus, setResearchStatus] = useState('');
  const [researchReport, setResearchReport] = useState('');
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState('');

  // Genie 4 Live World state (models/genie-4 WebRTC)
  const [worldPrompt, setWorldPrompt] = useState(
    'A moody dark fantasy obsidian courtyard beneath a glowing violet moon with ancient stone arches and floating embers.'
  );
  const [genieStatus, setGenieStatus] = useState<'idle' | 'connecting' | 'live' | 'error'>('idle');
  const [genieError, setGenieError] = useState('');
  const [genieSeconds, setGenieSeconds] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const genieSessionRef = useRef<any>(null);
  const genieTimerRef = useRef<number | null>(null);

  // Always close Genie 4 session on unmount
  useEffect(() => {
    return () => {
      if (genieTimerRef.current) window.clearInterval(genieTimerRef.current);
      if (genieSessionRef.current?.complete) {
        genieSessionRef.current.complete().catch(() => {});
      }
    };
  }, []);

  // Poll Deep Research status
  useEffect(() => {
    if (!researchId || researchStatus === 'completed' || researchStatus === 'failed') return;
    const t = window.setInterval(async () => {
      try {
        const resp = await fetch(`/api/ai/deep-research/${encodeURIComponent(researchId)}`);
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Polling error');
        setResearchStatus(data.status);
        if (data.text) setResearchReport(data.text);
        if (data.status === 'completed' || data.status === 'failed') {
          setResearchLoading(false);
        }
      } catch (err: any) {
        setResearchError(err?.message);
        setResearchLoading(false);
      }
    }, 5000);
    return () => window.clearInterval(t);
  }, [researchId, researchStatus]);

  const handleAnalyzeDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile) return;
    setDocLoading(true);
    setDocError('');
    setDocResult('');
    try {
      const fd = new FormData();
      fd.append('file', docFile);
      fd.append('question', docQuestion);
      fd.append('language', lang);
      const resp = await fetch('/api/ai/analyze-doc', { method: 'POST', body: fd });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Document analysis failed');
      setDocResult(data.text || '');
    } catch (err: any) {
      setDocError(err?.message || 'Error analyzing document');
    } finally {
      setDocLoading(false);
    }
  };

  const handleGenerateSvg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!svgPrompt.trim()) return;
    setSvgLoading(true);
    setSvgError('');
    try {
      const resp = await fetch('/api/ai/svg-layers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: svgPrompt.trim() }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'SVG generation failed');
      const clean = DOMPurify.sanitize(data.svg, { USE_PROFILES: { svg: true } });
      const parsed = parseSvgLayers(clean);
      setSvgViewBox(parsed.viewBox);
      setSvgLayers(parsed.layers);
    } catch (err: any) {
      setSvgError(err?.message || 'SVG error');
    } finally {
      setSvgLoading(false);
    }
  };

  const composedSvg = useMemo(() => {
    if (svgLayers.length === 0) return '';
    const inner = svgLayers
      .filter((l) => l.visible)
      .map((l) => l.html)
      .join('\n');
    return DOMPurify.sanitize(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${svgViewBox}" width="100%" height="100%">${inner}</svg>`,
      { USE_PROFILES: { svg: true } }
    );
  }, [svgLayers, svgViewBox]);

  const moveLayer = (idx: number, dir: -1 | 1) => {
    setSvgLayers((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const exportSvgFile = () => {
    if (!composedSvg) return;
    const blob = new Blob([composedSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shadow-layered-art.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStartResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!researchTopic.trim()) return;
    setResearchLoading(true);
    setResearchError('');
    setResearchReport('');
    setResearchStatus('starting');
    try {
      const resp = await fetch('/api/ai/deep-research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: researchTopic.trim(),
          collaborative: researchCollab,
          language: lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to launch deep research');
      setResearchId(data.interactionId);
      setResearchStatus(data.status || 'in_progress');
    } catch (err: any) {
      setResearchError(err?.message);
      setResearchLoading(false);
    }
  };

  const stopGenieWorld = async () => {
    if (genieTimerRef.current) {
      window.clearInterval(genieTimerRef.current);
      genieTimerRef.current = null;
    }
    try {
      if (genieSessionRef.current?.complete) {
        await genieSessionRef.current.complete();
      }
    } catch {
      // ignore teardown errors
    }
    genieSessionRef.current = null;
    setGenieStatus('idle');
    setGenieSeconds(0);
  };

  const startGenieWorld = async () => {
    setGenieStatus('connecting');
    setGenieError('');
    try {
      const resp = await fetch('/api/ai/genie/start', { method: 'POST' });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Could not initialize Genie 4 session');
      if (!data.interactionId || !data.authToken) {
        throw new Error('Server did not return interactionId / authToken.');
      }

      const client = new GoogleGenAI({ apiKey: data.authToken, apiVersion: 'v1beta' });
      const session = await (client as any).interactions.connect(data.interactionId, {
        transport: 'webrtc',
      });
      genieSessionRef.current = session;

      if (videoRef.current && session?.mediaStream) {
        videoRef.current.srcObject = session.mediaStream;
        await videoRef.current.play().catch(() => {});
      }

      if (typeof session?.send === 'function') {
        await session.send({
          type: 'world_setup',
          world_prompt: { text: worldPrompt.trim().slice(0, 600) },
        });
      }

      setGenieStatus('live');
      setGenieSeconds(0);
      genieTimerRef.current = window.setInterval(() => {
        setGenieSeconds((s) => {
          if (s >= 118) {
            stopGenieWorld();
            return 120;
          }
          return s + 1;
        });
      }, 1000);
    } catch (err: any) {
      setGenieError(err?.message || 'Live world connection failed.');
      setGenieStatus('error');
    }
  };

  const steerWorld = (direction: 'forward' | 'back' | 'left' | 'right') => {
    if (genieStatus !== 'live' || !genieSessionRef.current) return;
    try {
      genieSessionRef.current.steerWorld?.({ direction });
    } catch {
      // fallback ignore
    }
  };

  useEffect(() => {
    if (genieStatus !== 'live') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'w' || e.key === 'ArrowUp') steerWorld('forward');
      if (e.key === 's' || e.key === 'ArrowDown') steerWorld('back');
      if (e.key === 'a' || e.key === 'ArrowLeft') steerWorld('left');
      if (e.key === 'd' || e.key === 'ArrowRight') steerWorld('right');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [genieStatus]);

  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  if (!state.settings.aiEnabled) {
    return (
      <div className={`${cardCls} p-10 text-center space-y-2`}>
        <p className="text-base font-semibold">{lang === 'ar' ? 'تم إيقاف أدوات الذكاء يدوياً' : 'AI tools are paused'}</p>
        <p className="text-xs text-[var(--shadow-muted)]">
          {lang === 'ar' ? 'يمكنك إعادة التفعيل من صفحة المساعد الذكي أو الإعدادات.' : 'Re-enable AI in AI Assistant or Settings.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {([
          { id: 'docs', label: lang === 'ar' ? 'تحليل الملفات' : 'Analyze Docs', Icon: FileText },
          { id: 'svg', label: lang === 'ar' ? 'طبقات SVG قابلة للتعديل' : 'Editable Layers', Icon: Layers },
          { id: 'research', label: lang === 'ar' ? 'البحث العميق' : 'Deep Research', Icon: Globe },
          { id: 'genie', label: lang === 'ar' ? 'عوالم حية (Genie 4)' : 'Playable Worlds', Icon: Play },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs rounded-lg border ${
              tab === t.id
                ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] font-semibold'
                : 'border-[var(--shadow-border)] text-[var(--shadow-muted)] hover:text-white'
            }`}
          >
            <t.Icon className="w-3.5 h-3.5" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* 1. Document Analyst */}
      {tab === 'docs' && (
        <div className={`${cardCls} p-5 space-y-4`}>
          <div>
            <h3 className="text-base font-bold">{lang === 'ar' ? 'محلل المستندات والملفات' : 'Document & File Analyst'}</h3>
            <p className="text-xs text-[var(--shadow-muted)] mt-1">
              {lang === 'ar' ? 'ارفع PDF أو DOCX أو XLSX أو PPTX أو TXT لاستخلاص الملخصات والمهام.' : 'Upload PDF, DOCX, XLSX, PPTX, TXT, or CSV to extract grounded summaries and tasks.'}
            </p>
          </div>
          <form onSubmit={handleAnalyzeDoc} className="space-y-3">
            <label className="flex flex-col items-center justify-center border border-dashed border-[var(--shadow-border-strong)] rounded-xl py-8 px-4 cursor-pointer hover:bg-white/5">
              <Upload className="w-6 h-6 text-[var(--shadow-accent)] mb-2" />
              <span className="text-xs font-medium">
                {docFile ? `${docFile.name} (${Math.round(docFile.size / 1024)} KB)` : lang === 'ar' ? 'اختر ملفاً للتحليل' : 'Select a document to analyze'}
              </span>
              <input
                type="file"
                accept=".pdf,.docx,.xlsx,.pptx,.txt,.md,.csv,.json"
                className="hidden"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              />
            </label>
            <input
              value={docQuestion}
              onChange={(e) => setDocQuestion(e.target.value)}
              placeholder={lang === 'ar' ? 'سؤال محدد حول المستند (اختياري)...' : 'Specific question about this document (optional)...'}
              className="w-full px-3.5 py-2.5 text-sm bg-black/25 border border-[var(--shadow-border)] rounded-xl"
            />
            <button
              type="submit"
              disabled={!docFile || docLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl bg-[var(--shadow-accent)] text-white disabled:opacity-40"
            >
              {docLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{lang === 'ar' ? 'تحليل المستند' : 'Analyze Document'}</span>
            </button>
          </form>
          {docError && <div className="p-3 text-xs rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-300">{docError}</div>}
          {docResult && (
            <div className="p-4 rounded-xl bg-black/25 border border-[var(--shadow-border)] text-sm whitespace-pre-wrap leading-relaxed">
              {docResult}
            </div>
          )}
        </div>
      )}

      {/* 2. Editable SVG Layering */}
      {tab === 'svg' && (
        <div className={`${cardCls} p-5 space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold">{lang === 'ar' ? 'مولد الطبقات القابلة للتعديل (SVG)' : 'Editable Layered SVG Studio'}</h3>
              <p className="text-xs text-[var(--shadow-muted)] mt-0.5">
                {lang === 'ar' ? 'توليد رسومات متجهة بطبقات منفصلة يمكنك إخفاؤها أو ترتيبها وتصديرها.' : 'Generate layered vector art with visibility toggles, reordering, and clean SVG export.'}
              </p>
            </div>
            {composedSvg && (
              <button onClick={exportSvgFile} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[var(--shadow-border)] rounded-lg hover:bg-white/5">
                <Download className="w-3.5 h-3.5" />
                <span>Export .SVG</span>
              </button>
            )}
          </div>
          <form onSubmit={handleGenerateSvg} className="flex flex-wrap gap-2">
            <input
              value={svgPrompt}
              onChange={(e) => setSvgPrompt(e.target.value)}
              placeholder={lang === 'ar' ? 'مثال: شعار قلعة ظل قمرية بطبقات ذهبية وبنفسجية' : 'e.g. Layered dark crescent citadel emblem in violet and gold'}
              className="flex-1 min-w-[220px] px-3.5 py-2.5 text-sm bg-black/25 border border-[var(--shadow-border)] rounded-xl"
            />
            <button
              type="submit"
              disabled={svgLoading || !svgPrompt.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl bg-[var(--shadow-accent)] text-white disabled:opacity-40"
            >
              {svgLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{lang === 'ar' ? 'توليد الطبقات' : 'Generate Layers'}</span>
            </button>
          </form>
          {svgError && <div className="p-3 text-xs rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-300">{svgError}</div>}

          {svgLayers.length > 0 && (
            <div className="grid lg:grid-cols-3 gap-4">
              <div
                className="lg:col-span-2 aspect-[16/10] bg-[#07070d] border border-[var(--shadow-border)] rounded-xl p-4 flex items-center justify-center overflow-hidden"
                dangerouslySetInnerHTML={{ __html: composedSvg }}
              />
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {svgLayers.map((layer, idx) => (
                  <div key={layer.id + idx} className="p-2.5 rounded-lg bg-black/25 border border-[var(--shadow-border)] flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-mono-num">{layer.label}</span>
                    <div className="flex items-center gap-1">
                      <button onClick={() => moveLayer(idx, -1)} className="p-1 hover:text-white text-[var(--shadow-muted)]"><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button onClick={() => moveLayer(idx, 1)} className="p-1 hover:text-white text-[var(--shadow-muted)]"><ArrowDown className="w-3.5 h-3.5" /></button>
                      <button
                        onClick={() => setSvgLayers((prev) => prev.map((x, i) => (i === idx ? { ...x, visible: !x.visible } : x)))}
                        className="p-1 hover:text-[var(--shadow-accent)]"
                      >
                        {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-[var(--shadow-muted)]" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Deep Research Agent */}
      {tab === 'research' && (
        <div className={`${cardCls} p-5 space-y-4`}>
          <div>
            <h3 className="text-base font-bold">{lang === 'ar' ? 'وكيل البحث العميق' : 'Deep Research Agent'}</h3>
            <p className="text-xs text-[var(--shadow-muted)] mt-1">
              {lang === 'ar' ? 'يُجري بحثاً موسعاً بالخلفية ويعود بتقرير موثق بالمصادر.' : 'Runs autonomous background investigation and compiles a cited report.'}
            </p>
          </div>
          <form onSubmit={handleStartResearch} className="space-y-3">
            <textarea
              rows={3}
              value={researchTopic}
              onChange={(e) => setResearchTopic(e.target.value)}
              placeholder={lang === 'ar' ? 'أدخل موضوع البحث المطلوب...' : 'Enter a research topic to investigate deeply...'}
              className="w-full px-3.5 py-2.5 text-sm bg-black/25 border border-[var(--shadow-border)] rounded-xl"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-[var(--shadow-muted)]">
                <input type="checkbox" checked={researchCollab} onChange={(e) => setResearchCollab(e.target.checked)} />
                <span>{lang === 'ar' ? 'تخطيط تعاوني' : 'Collaborative planning'}</span>
              </label>
              <button
                type="submit"
                disabled={researchLoading || !researchTopic.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl bg-[var(--shadow-accent)] text-white disabled:opacity-40"
              >
                {researchLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{lang === 'ar' ? 'بدء البحث' : 'Start Research'}</span>
              </button>
            </div>
          </form>
          {researchStatus && (
            <div className="text-xs text-[var(--shadow-muted)]">
              Status: <strong className="text-[var(--shadow-accent)]">{researchStatus}</strong>
            </div>
          )}
          {researchError && <div className="p-3 text-xs rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-300">{researchError}</div>}
          {researchReport && (
            <div className="p-4 rounded-xl bg-black/25 border border-[var(--shadow-border)] text-sm whitespace-pre-wrap leading-relaxed max-h-[500px] overflow-y-auto">
              {researchReport}
            </div>
          )}
        </div>
      )}

      {/* 4. Genie 4 Playable Live World */}
      {tab === 'genie' && (
        <div className={`${cardCls} p-5 space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold">{lang === 'ar' ? 'عوالم Genie 4 التفاعلية الحية' : 'Genie 4 Live Playable World'}</h3>
              <p className="text-xs text-[var(--shadow-muted)] mt-0.5">
                {lang === 'ar' ? 'تحرك باستخدام WASD أو الأسهم داخل عالم حي (الحد الأقصى للجلسة 120 ثانية).' : 'Real-time WebRTC world steered with WASD / Arrow keys (120s session cap).'}
              </p>
            </div>
            {genieStatus === 'live' && (
              <span className="font-mono-num text-xs text-emerald-400">{genieSeconds}s / 120s</span>
            )}
          </div>

          <textarea
            rows={2}
            value={worldPrompt}
            onChange={(e) => setWorldPrompt(e.target.value)}
            disabled={genieStatus === 'live' || genieStatus === 'connecting'}
            className="w-full px-3.5 py-2.5 text-sm bg-black/25 border border-[var(--shadow-border)] rounded-xl"
          />

          <div className="flex flex-wrap gap-2">
            {genieStatus !== 'live' ? (
              <button
                onClick={startGenieWorld}
                disabled={genieStatus === 'connecting'}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl bg-[var(--shadow-accent)] text-white disabled:opacity-40"
              >
                {genieStatus === 'connecting' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>{lang === 'ar' ? 'تشغيل العالم الحي' : 'Launch Live World'}</span>
              </button>
            ) : (
              <button
                onClick={stopGenieWorld}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl bg-rose-600 text-white"
              >
                <Square className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إيقاف الجلسة' : 'Stop Session'}</span>
              </button>
            )}
          </div>

          {genieError && <div className="p-3 text-xs rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-300">{genieError}</div>}

          <div className="relative aspect-video bg-[#05050a] border border-[var(--shadow-border)] rounded-xl overflow-hidden flex items-center justify-center">
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            {genieStatus === 'idle' && (
              <span className="absolute text-xs text-[var(--shadow-muted)]">
                {lang === 'ar' ? 'اضغط "تشغيل العالم الحي" لبدء البث التفاعلي' : 'Press Launch Live World to begin streaming'}
              </span>
            )}
            {genieStatus === 'live' && (
              <div className="absolute bottom-3 inset-x-3 flex justify-center gap-2">
                {(['left', 'forward', 'back', 'right'] as const).map((dir) => (
                  <button
                    key={dir}
                    onClick={() => steerWorld(dir)}
                    className="px-3 py-1.5 text-xs bg-black/65 border border-white/20 rounded-lg text-white capitalize"
                  >
                    {dir}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
