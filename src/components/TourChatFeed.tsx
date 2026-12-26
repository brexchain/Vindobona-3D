import { useEffect, useRef, useState } from 'react';
import { ChatMessage, ChatMessageKind } from '../utils/chatFeedRules';
import {
  ChevronDown,
  ChevronUp,
  Crown,
  Landmark,
  MessageSquareText,
  Route,
  Sparkles,
} from 'lucide-react';

interface TourChatFeedProps {
  messages: ChatMessage[];
  autoTourActive: boolean;
  isRiding: boolean;
  dockSide?: 'left' | 'right';
  quotaExceeded?: boolean;
  onInspectBuilding: (buildingId: string) => void;
}

function getKindIcon(kind: ChatMessageKind) {
  switch (kind) {
    case 'schonbrunn':
      return <Crown className="h-3.5 w-3.5 shrink-0 text-[#f5df9c]" />;
    case 'habsburg':
      return <Landmark className="h-3.5 w-3.5 shrink-0 text-[#f0c47a]" />;
    case 'fact':
      return <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#e3b56c]" />;
    case 'ride':
      return <Route className="h-3.5 w-3.5 shrink-0 text-[#7fc7e3]" />;
    default:
      return <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-[#d8b154]" />;
  }
}

function getKindKickerColor(kind: ChatMessageKind): string {
  switch (kind) {
    case 'schonbrunn':
      return 'text-[#f5df9c]';
    case 'habsburg':
      return 'text-[#f0c47a]';
    case 'fact':
      return 'text-[#e3b56c]';
    case 'ride':
      return 'text-[#7fc7e3]';
    default:
      return 'text-[#d8b154]';
  }
}

export function TourChatFeed({
  messages,
  autoTourActive,
  isRiding,
  dockSide = 'left',
  quotaExceeded = false,
  onInspectBuilding,
}: TourChatFeedProps) {
  const [collapsed, setCollapsed] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (collapsed) return;
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages.length, collapsed]);

  if (messages.length === 0) return null;

  const horizontalClass =
    dockSide === 'right' ? 'right-4 md:right-7' : 'left-4 md:left-7';
  const bottomClass =
    dockSide === 'right'
      ? 'bottom-[242px] md:bottom-[252px]'
      : 'bottom-[292px] sm:bottom-[232px] md:bottom-[242px]';
  const topGuardStyle = quotaExceeded ? 'max-h-[34vh] sm:max-h-[38vh]' : 'max-h-[36vh] sm:max-h-[44vh]';
  const rideVisibilityClass = isRiding ? 'hidden md:flex' : 'flex';

  const headingLabel = isRiding
    ? 'Live Street Feed'
    : autoTourActive
      ? 'Auto Tour Story Chat'
      : 'Vienna Story Chat';

  return (
    <section
      aria-label="Historical narrative chatboxes"
      data-testid="tour-chat-feed"
      className={`pointer-events-auto fixed z-20 ${rideVisibilityClass} w-[min(344px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-white/14 shadow-2xl transition-all ${horizontalClass} ${bottomClass} ${
        collapsed ? '' : topGuardStyle
      }`}
      style={{ backgroundColor: 'rgba(15, 20, 26, 0.90)' }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-[#d8b154]" />
          <span className="truncate text-xs font-semibold text-[#f4f1ea]">
            {headingLabel}
          </span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span className="font-mono text-[10.5px] text-[#f4f1ea]/58 tabular-nums">
            {messages.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand story chatboxes' : 'Collapse story chatboxes'}
          className="inline-flex h-6 items-center gap-1 rounded px-1.5 text-[10.5px] font-medium text-[#f4f1ea]/72 transition-colors hover:bg-white/10 hover:text-[#f4f1ea] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b154]"
        >
          <span>{collapsed ? 'Show' : 'Hide'}</span>
          {collapsed ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {!collapsed && (
        <div
          ref={scrollRef}
          className="chronicle-scroll flex max-h-[155px] flex-1 flex-col gap-2 overflow-y-auto p-3 sm:max-h-[268px]"
        >
          {messages.map((msg) => (
            <article
              key={msg.id}
              data-testid="tour-chat-bubble"
              className="rounded-lg border border-white/10 px-3 py-2.5"
              style={{ backgroundColor: 'rgba(26, 33, 42, 0.92)' }}
            >
              <div className="flex items-center gap-1.5">
                {getKindIcon(msg.kind)}
                <span
                  className={`truncate font-mono text-[10px] font-medium tabular-nums ${getKindKickerColor(
                    msg.kind,
                  )}`}
                >
                  {msg.kicker}
                </span>
              </div>

              <h3 className="mt-1 text-[13px] font-semibold leading-snug text-[#f4f1ea]">
                {msg.title}
              </h3>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#f4f1ea]/84">
                {msg.body}
              </p>
              {msg.subnote && (
                <p className="mt-1.5 text-[10.5px] leading-snug text-[#f4f1ea]/64">
                  {msg.subnote}
                </p>
              )}

              {msg.actionBuildingId && msg.actionLabel && (
                <button
                  type="button"
                  onClick={() => onInspectBuilding(msg.actionBuildingId!)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded border border-white/14 px-2 py-1 text-[10.5px] font-medium text-[#7fc7e3] transition-colors hover:border-[#d8b154]/60 hover:text-[#f5df9c] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#d8b154]"
                >
                  <Landmark className="h-3 w-3 shrink-0" />
                  <span className="truncate">{msg.actionLabel}</span>
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
