import { useState } from 'react';
import {
  CameraFocusId,
  EraId,
  HISTORICAL_ERAS,
  HistoricalEra,
  NAME_EVOLUTION,
  SCHONBRUNN_TIMELINE,
} from '../data/historyData';
import {
  ANTIQUE_STREETS,
  HISTORIC_BUILDINGS,
} from '../data/historicalRides';
import {
  AI_HISTORIAN_TOPICS,
  HABSBURG_REPUBLIC_CHAPTERS,
} from '../data/habsburgRepublicData';
import { ChatMessage } from '../utils/chatFeedRules';
import {
  formatAreaGrowthBadge,
  getLogFootprintPercent,
  getRelevantSchonbrunnPhase,
} from '../utils/historyRules';
import { Crown, Landmark, Loader2, MapPin, MessageSquarePlus, Send, Signpost, Sparkles, X } from 'lucide-react';

export type ChronicleTab =
  | 'habsburg'
  | 'story'
  | 'streets'
  | 'buildings'
  | 'facts'
  | 'schonbrunn'
  | 'size';

interface ChronicleSheetProps {
  era: HistoricalEra;
  open: boolean;
  onClose: () => void;
  onJumpToEra: (eraId: EraId, focus?: CameraFocusId) => void;
  onFocusStreet?: (streetId: string) => void;
  onFocusBuilding?: (buildingId: string) => void;
  onPostChatMessage?: (msg: ChatMessage) => void;
  activeTab: ChronicleTab;
  onChangeTab: (tab: ChronicleTab) => void;
}

interface AiStoryState {
  loading: boolean;
  error: string | null;
  title: string;
  narrative: string;
  takeaway: string;
}

export function ChronicleSheet({
  era,
  open,
  onClose,
  onJumpToEra,
  onFocusStreet,
  onFocusBuilding,
  onPostChatMessage,
  activeTab,
  onChangeTab,
}: ChronicleSheetProps) {
  const [hoveredFact, setHoveredFact] = useState<number | null>(null);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiStory, setAiStory] = useState<AiStoryState | null>(null);

  if (!open) return null;

  const currentSchonPhase = getRelevantSchonbrunnPhase(era.id);

  async function askHistorianAi(topicTitle: string, promptQuestion: string) {
    setAiStory({
      loading: true,
      error: null,
      title: topicTitle || 'Historian AI Dispatch',
      narrative: '',
      takeaway: '',
    });

    try {
      const response = await fetch('/api/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle,
          question: promptQuestion,
          eraLabel: `${era.shortLabel} (${era.cityName})`,
        }),
      });
      const payload = (await response.json()) as {
        title?: string;
        narrative?: string;
        takeaway?: string;
        error?: string;
      };

      if (!response.ok) {
        setAiStory({
          loading: false,
          error: payload.error || `Story service error (${response.status}).`,
          title: topicTitle || 'Historian AI Unavailable',
          narrative: '',
          takeaway: '',
        });
        return;
      }

      setAiStory({
        loading: false,
        error: null,
        title: payload.title || topicTitle || 'Habsburg & Republic Chronicle',
        narrative: payload.narrative || '',
        takeaway: payload.takeaway || '',
      });
    } catch {
      setAiStory({
        loading: false,
        error: 'Unable to reach the AI Historian server route right now.',
        title: topicTitle || 'Historian AI Unavailable',
        narrative: '',
        takeaway: '',
      });
    }
  }

  const tabs: { id: ChronicleTab; label: string }[] = [
    { id: 'habsburg', label: 'Habsburgs & Republic' },
    { id: 'story', label: 'Era & Name' },
    { id: 'streets', label: 'Antique Streets' },
    { id: 'buildings', label: 'Buildings' },
    { id: 'facts', label: 'Hidden Facts' },
    { id: 'schonbrunn', label: 'Schönbrunn' },
    { id: 'size', label: 'Size & Villages' },
  ];

  return (
    <section
      aria-label="Vienna historical chronicle"
      className="pointer-events-auto fixed bottom-[188px] left-1/2 z-30 flex max-h-[min(52vh,430px)] w-[min(920px,94vw)] -translate-x-1/2 flex-col overflow-hidden rounded-xl border border-white/14 shadow-2xl md:bottom-[196px]"
      style={{ backgroundColor: 'rgba(18, 23, 29, 0.95)' }}
    >
      {/* Top tab header */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 md:px-6">
        <div
          role="tablist"
          aria-label="Chronicle sections"
          className="flex items-center gap-1 overflow-x-auto"
        >
          {tabs.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTab(tab.id)}
                className={`h-9 shrink-0 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154] ${
                  active
                    ? 'bg-[#d8b154] text-[#13181e]'
                    : 'text-[#f4f1ea]/72 hover:bg-white/8 hover:text-[#f4f1ea]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close chronicle panel"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#f4f1ea]/70 transition-colors hover:bg-white/10 hover:text-[#f4f1ea] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Body content */}
      <div className="chronicle-scroll flex-1 overflow-y-auto px-5 py-4 md:px-6 md:py-5">
        {activeTab === 'habsburg' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#d8b154]">
                  <Crown className="h-3.5 w-3.5" />
                  <span>1278–2026 Dynasty to Democracy</span>
                </div>
                <h2
                  className="mt-0.5 text-2xl font-semibold text-[#f4f1ea]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  The Habsburgs &amp; How Modern Austria Became a Republic
                </h2>
              </div>
              <span className="text-xs text-[#f4f1ea]/58">
                Curated chapters + optional AI Historian
              </span>
            </div>

            {/* Curated 6-chapter Habsburg to Republic arc */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {HABSBURG_REPUBLIC_CHAPTERS.map((ch) => (
                <article
                  key={ch.id}
                  className="flex flex-col justify-between rounded-lg border border-white/10 bg-white/3 p-4 transition-colors hover:border-[#d8b154]/45"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#d8b154] tabular-nums">
                        {ch.years}
                      </span>
                      <span className="truncate text-[10.5px] text-[#7fc7e3]">
                        {ch.viennaMilestone}
                      </span>
                    </div>
                    <h3 className="mt-1 text-[15px] font-semibold leading-snug text-[#f4f1ea]">
                      {ch.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] italic text-[#f4f1ea]/58">{ch.subtitle}</p>
                    <p className="mt-2 text-xs leading-relaxed text-[#f4f1ea]/82">{ch.story}</p>
                    <p className="mt-2 text-[11px] leading-snug text-[#f5df9c]/88">
                      <strong>Turning point:</strong> {ch.turningPoint}
                    </p>
                    <p className="mt-1 text-[10.5px] text-[#f4f1ea]/55">{ch.keyFigures}</p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/8 pt-2.5">
                    <button
                      type="button"
                      onClick={() => onJumpToEra(ch.eraId, ch.focus)}
                      className="inline-flex h-7 items-center gap-1 rounded border border-white/14 px-2.5 text-[11px] font-medium text-[#f4f1ea]/85 transition-colors hover:border-[#d8b154] hover:text-[#d8b154]"
                    >
                      <MapPin className="h-3 w-3" />
                      <span>Explore {ch.eraId === '2026' ? 'Today' : ch.eraId} Scene</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void askHistorianAi(
                          ch.title,
                          `Tell me a vivid, detailed Vienna street story expanding on: ${ch.title} (${ch.years}). Focus on ${ch.viennaMilestone}.`,
                        )
                      }
                      className="inline-flex h-7 items-center gap-1 rounded border border-[#d8b154]/45 bg-[#d8b154]/10 px-2.5 text-[11px] font-medium text-[#f5df9c] transition-colors hover:bg-[#d8b154]/22"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>Expand with AI</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Optional AI Historian Panel */}
            <section
              aria-label="Ask the AI Historian about Habsburg Vienna and the Austrian Republic"
              className="rounded-xl border border-[#d8b154]/30 bg-white/4 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#d8b154]" />
                  <h3
                    className="text-lg font-semibold text-[#f4f1ea]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Ask the AI Historian
                  </h3>
                </div>
                <span className="text-[11px] text-[#f4f1ea]/55">
                  Deep-dive narratives on empire, 1918 revolution &amp; 1955 neutrality
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {AI_HISTORIAN_TOPICS.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    disabled={aiStory?.loading}
                    onClick={() => void askHistorianAi(topic.label, topic.prompt)}
                    className="rounded-md border border-white/14 bg-white/4 px-2.5 py-1 text-[11px] font-medium text-[#f4f1ea]/85 transition-colors hover:border-[#d8b154]/65 hover:text-[#f5df9c] disabled:opacity-50"
                  >
                    {topic.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = aiQuestion.trim();
                  if (!trimmed || aiStory?.loading) return;
                  void askHistorianAi(trimmed, trimmed);
                }}
                className="mt-3 flex flex-col gap-2 sm:flex-row"
              >
                <input
                  type="text"
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Ask about Maria Theresa, 1918 Parliament, Four-Power Vienna, or 1955 Neutrality..."
                  aria-label="Ask the AI Historian a question"
                  className="h-9 flex-1 rounded-md border border-white/16 bg-[#10151c] px-3 text-xs text-[#f4f1ea] placeholder-[#f4f1ea]/40 focus:border-[#d8b154] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!aiQuestion.trim() || aiStory?.loading}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#d8b154] px-3.5 text-xs font-semibold text-[#13181e] transition-colors hover:bg-[#e5c36b] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {aiStory?.loading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>{aiStory?.loading ? 'Writing...' : 'Ask Historian'}</span>
                </button>
              </form>

              {aiStory && (
                <div className="mt-3 rounded-lg border border-white/12 bg-[#10151b]/95 p-3.5">
                  {aiStory.loading ? (
                    <div className="flex items-center gap-2 text-xs text-[#f4f1ea]/75">
                      <Loader2 className="h-4 w-4 animate-spin text-[#d8b154]" />
                      <span>Preparing archival narrative for &ldquo;{aiStory.title}&rdquo;...</span>
                    </div>
                  ) : aiStory.error ? (
                    <div role="alert" className="text-xs text-amber-200">
                      {aiStory.error}
                    </div>
                  ) : (
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h4 className="text-sm font-semibold text-[#f5df9c]">{aiStory.title}</h4>
                        {onPostChatMessage && aiStory.narrative && (
                          <button
                            type="button"
                            onClick={() => {
                              onPostChatMessage({
                                id: `ai_story_${Date.now()}`,
                                kind: 'habsburg',
                                eraId: era.id,
                                kicker: 'AI Historian · Habsburgs & Republic',
                                title: aiStory.title,
                                body: aiStory.narrative,
                                subnote: aiStory.takeaway || undefined,
                              });
                            }}
                            className="inline-flex h-7 items-center gap-1 rounded border border-[#7fc7e3]/50 bg-[#7fc7e3]/10 px-2 text-[10.5px] font-medium text-[#7fc7e3] transition-colors hover:bg-[#7fc7e3]/20"
                          >
                            <MessageSquarePlus className="h-3 w-3" />
                            <span>Add to Tour Chat</span>
                          </button>
                        )}
                      </div>
                      <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[#f4f1ea]/86">
                        {aiStory.narrative}
                      </p>
                      {aiStory.takeaway && (
                        <p className="mt-2 border-t border-white/10 pt-1.5 text-[11px] font-medium text-[#d8b154]">
                          Takeaway: {aiStory.takeaway}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'story' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="md:col-span-7">
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#d8b154]">
                <span className="font-mono tabular-nums">{era.shortLabel}</span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span>{era.nameNote}</span>
              </div>
              <h2
                className="mt-1 text-2xl font-semibold text-[#f4f1ea] md:text-[26px]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {era.eraTitle}
              </h2>
              <p className="mt-2.5 text-sm font-medium leading-relaxed text-[#f4f1ea]/92">
                {era.storyLead}
              </p>
              <div className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-[#f4f1ea]/76">
                {era.storyParagraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {era.figureHighlight && (
                <div className="mt-4 border-t border-white/10 pt-3">
                  <div className="text-xs font-medium text-[#d8b154]">
                    {era.figureHighlight.name}
                    <span className="mx-2 text-white/30">·</span>
                    <span className="font-mono text-[#f4f1ea]/65 tabular-nums">
                      {era.figureHighlight.years}
                    </span>
                    <span className="mx-2 text-white/30">·</span>
                    <span className="text-[#f4f1ea]/70">{era.figureHighlight.role}</span>
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#f4f1ea]/78">
                    {era.figureHighlight.note}
                  </p>
                </div>
              )}
            </div>

            <div className="md:col-span-5 md:border-l md:border-white/10 md:pl-6">
              <h3 className="text-xs font-semibold text-[#f4f1ea]/85">
                How the City Name Evolved
              </h3>
              <ol className="mt-3 space-y-3">
                {NAME_EVOLUTION.map((step) => {
                  const isCurrent = step.activeIn.includes(era.id);
                  return (
                    <li
                      key={step.name}
                      className={`border-b border-white/8 pb-2.5 last:border-b-0 ${
                        isCurrent ? 'opacity-100' : 'opacity-65'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`text-base font-semibold ${
                            isCurrent ? 'text-[#d8b154]' : 'text-[#f4f1ea]'
                          }`}
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {step.name}
                        </span>
                        <span className="whitespace-nowrap font-mono text-[11px] text-[#f4f1ea]/55 tabular-nums">
                          {step.period}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#f4f1ea]/70">
                        <span className="text-[#f4f1ea]/50">{step.origin} — </span>
                        {step.meaning}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        )}

        {activeTab === 'streets' && (
          <div>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2
                className="text-2xl font-semibold text-[#f4f1ea]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Why Vienna’s Antique Streets Are Named So
              </h2>
              <span className="text-xs text-[#f4f1ea]/55">
                Click any street to highlight it on the map
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {ANTIQUE_STREETS.map((st) => (
                <article
                  key={st.id}
                  className="flex flex-col justify-between rounded-lg border border-white/10 bg-white/3 p-3.5 transition-colors hover:border-[#d8b154]/50"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#d8b154]">
                          <Signpost className="h-3.5 w-3.5 shrink-0" />
                          <span>{st.antiqueName}</span>
                        </div>
                        <h3 className="mt-0.5 text-base font-semibold text-[#f4f1ea]">
                          {st.modernName}
                        </h3>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-[#f4f1ea]/55 tabular-nums">
                        {st.namedWhen}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#f4f1ea]/86">
                      {st.whyNamed}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#f4f1ea]/65">
                      {st.story}
                    </p>
                  </div>
                  {onFocusStreet && (
                    <button
                      type="button"
                      onClick={() => onFocusStreet(st.id)}
                      className="mt-2.5 self-start text-[11px] font-medium text-[#d8b154] underline-offset-2 hover:underline"
                    >
                      Show on map →
                    </button>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'buildings' && (
          <div>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2
                className="text-2xl font-semibold text-[#f4f1ea]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Historic Buildings: Built When & By Whom
              </h2>
              <span className="text-xs text-[#f4f1ea]/55">
                {HISTORIC_BUILDINGS.length} documented landmarks
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {HISTORIC_BUILDINGS.map((b) => (
                <article
                  key={b.id}
                  className="flex flex-col justify-between rounded-lg border border-white/10 bg-white/3 p-3.5 transition-colors hover:border-[#d8b154]/50"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#d8b154]">
                          <Landmark className="h-3.5 w-3.5 shrink-0" />
                          <span>{b.modernDistrict}</span>
                          <span className="text-white/30">·</span>
                          <span className="text-[#f4f1ea]/65">{b.style}</span>
                        </div>
                        <h3 className="mt-0.5 text-base font-semibold text-[#f4f1ea]">
                          {b.name}
                        </h3>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] font-medium text-[#f5df9c] tabular-nums">
                        {b.builtWhen}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#7fc7e3]">
                      Built by: {b.builtBy}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#f4f1ea]/82">
                      {b.whyBuilt}
                    </p>
                  </div>
                  {onFocusBuilding && (
                    <button
                      type="button"
                      onClick={() => onFocusBuilding(b.id)}
                      className="mt-2 self-start text-[11px] font-medium text-[#d8b154] underline-offset-2 hover:underline"
                    >
                      Inspect on map →
                    </button>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'facts' && (
          <div>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2
                className="text-2xl font-semibold text-[#f4f1ea]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Lesser-Known Stories from {era.shortLabel}
              </h2>
              <span className="text-xs text-[#f4f1ea]/55">
                Details even many lifelong Viennese miss
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {era.hiddenFacts.map((fact, idx) => (
                <article
                  key={fact.title}
                  onMouseEnter={() => setHoveredFact(idx)}
                  onMouseLeave={() => setHoveredFact(null)}
                  className={`flex flex-col rounded-lg border p-4 transition-colors ${
                    hoveredFact === idx
                      ? 'border-[#d8b154]/50 bg-white/6'
                      : 'border-white/10 bg-white/3'
                  }`}
                >
                  <div className="text-[11px] font-medium text-[#d8b154]">
                    {fact.location}
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold leading-snug text-[#f4f1ea]">
                    {fact.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#f4f1ea]/76">
                    {fact.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'schonbrunn' && (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  className="text-2xl font-semibold text-[#f4f1ea]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  How Schloss Schönbrunn Was Built
                </h2>
                <p className="mt-0.5 text-xs text-[#f4f1ea]/65">
                  From a medieval watermill manor ("Katterburg") to a 1,441-room Habsburg summer palace.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToEra('1745', 'schonbrunn')}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#d8b154] px-3.5 text-xs font-semibold text-[#13181e] transition-colors hover:bg-[#e5c36b]"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Inspect 1745 Palace</span>
              </button>
            </div>

            <div className="space-y-3">
              {SCHONBRUNN_TIMELINE.map((phase) => {
                const isCurrent = phase.year === currentSchonPhase.year;
                return (
                  <div
                    key={phase.year}
                    className={`grid grid-cols-1 gap-3 rounded-lg border p-3.5 md:grid-cols-12 ${
                      isCurrent
                        ? 'border-[#d8b154]/55 bg-[#d8b154]/8'
                        : 'border-white/10 bg-white/3'
                    }`}
                  >
                    <div className="md:col-span-3">
                      <div className="font-mono text-xs font-semibold text-[#d8b154] tabular-nums">
                        {phase.year}
                      </div>
                      <h3 className="mt-0.5 text-sm font-semibold text-[#f4f1ea]">
                        {phase.title}
                      </h3>
                      <div className="mt-1 text-[11px] text-[#f4f1ea]/55">
                        {phase.architectOrRuler}
                      </div>
                      <button
                        type="button"
                        onClick={() => onJumpToEra(phase.eraId, 'schonbrunn')}
                        className="mt-2 text-[11px] font-medium text-[#d8b154] underline-offset-2 hover:underline"
                      >
                        Jump to {phase.eraId === '2026' ? 'Today' : phase.eraId}
                      </button>
                    </div>
                    <div className="space-y-1.5 text-[13px] leading-relaxed text-[#f4f1ea]/78 md:col-span-9">
                      <p>{phase.summary}</p>
                      <p className="text-xs text-[#f4f1ea]/65">
                        <strong className="font-medium text-[#f4f1ea]/90">Why built: </strong>
                        {phase.whyBuilt}
                      </p>
                      <p className="text-xs text-[#f4f1ea]/65">
                        <strong className="font-medium text-[#f4f1ea]/90">Around it: </strong>
                        {phase.surroundings}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'size' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="md:col-span-6">
              <div className="flex items-baseline justify-between gap-2">
                <h2
                  className="text-2xl font-semibold text-[#f4f1ea]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Settlement Growth
                </h2>
                <span className="font-mono text-xs text-[#d8b154] tabular-nums">
                  {formatAreaGrowthBadge(era.id)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#f4f1ea]/60">
                Logarithmic scale showing how Vienna expanded beyond the 18.5 ha Roman fortress.
              </p>

              <div className="mt-3 space-y-2">
                {HISTORICAL_ERAS.map((item) => {
                  const pct = getLogFootprintPercent(item.areaHectares);
                  const active = item.id === era.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onJumpToEra(item.id)}
                      className="flex w-full items-center gap-3 rounded-md px-1 py-1 text-left transition-colors hover:bg-white/5"
                    >
                      <span
                        className={`w-14 shrink-0 font-mono text-[11px] tabular-nums ${
                          active ? 'font-semibold text-[#d8b154]' : 'text-[#f4f1ea]/60'
                        }`}
                      >
                        {item.shortLabel}
                      </span>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            active ? 'bg-[#d8b154]' : 'bg-[#4f8ca3]/75'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-20 shrink-0 text-right font-mono text-[11px] text-[#f4f1ea]/80 tabular-nums">
                        {item.areaLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-[#f4f1ea]/65">
                {era.boundaryDescription}
              </p>
            </div>

            <div className="md:col-span-6 md:border-l md:border-white/10 md:pl-6">
              <h3 className="text-xs font-semibold text-[#f4f1ea]/85">
                Districts & Surrounding Villages in {era.shortLabel}
              </h3>
              <ul className="mt-3 divide-y divide-white/8">
                {era.villageStatus.map((v) => (
                  <li key={v.name} className="py-2.5 first:pt-0">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-sm font-semibold text-[#f4f1ea]">{v.name}</span>
                      <span className="text-[11px] text-[#d8b154]/85">{v.historicalSpelling}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#f4f1ea]/72">{v.status}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
