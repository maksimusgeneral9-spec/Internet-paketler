import React, { useMemo, useState } from 'react';
import { Scissors, Stamp, ArrowRight, RotateCcw, CheckCircle2 } from 'lucide-react';
import { PRESET_MESSAGES } from '../data/gameData';
import { Packet } from '../types/game';
import { PacketCard } from './PacketCard';

interface StageSegmentProps {
  messageText: string;
  onChangeMessage: (text: string) => void;
  packets: Packet[];
  onUpdateCuts: (segments: string[]) => void;
  onStampPacket: (id: string) => void;
  onStampAll: () => void;
  onProceed: () => void;
}

export const StageSegment: React.FC<StageSegmentProps> = ({
  messageText,
  onChangeMessage,
  packets,
  onUpdateCuts,
  onStampPacket,
  onStampAll,
  onProceed,
}) => {
  const [customDraft, setCustomDraft] = useState(messageText);

  const words = useMemo(() => {
    return messageText
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  }, [messageText]);

  // Derive split indices from current packets so the cut toggles stay synced
  const splitBoundaries = useMemo(() => {
    const boundaries = new Set<number>();
    let cursor = 0;
    for (let i = 0; i < packets.length - 1; i++) {
      const segWords = packets[i].payload.trim().split(/\s+/).filter(Boolean).length;
      cursor += segWords;
      if (cursor > 0 && cursor < words.length) {
        boundaries.add(cursor - 1);
      }
    }
    return boundaries;
  }, [packets, words.length]);

  const applyBoundaries = (nextBoundaries: Set<number>) => {
    const segments: string[] = [];
    let current: string[] = [];
    words.forEach((word, idx) => {
      current.push(word);
      if (nextBoundaries.has(idx) || idx === words.length - 1) {
        segments.push(current.join(' '));
        current = [];
      }
    });
    if (segments.length > 0) {
      onUpdateCuts(segments);
    }
  };

  const toggleCutAfterWord = (wordIndex: number) => {
    const next = new Set(splitBoundaries);
    if (next.has(wordIndex)) {
      // Keep at least 2 segments if possible
      if (next.size <= 1) return;
      next.delete(wordIndex);
    } else {
      if (next.size >= 5) return; // Max 6 segments for classroom clarity
      next.add(wordIndex);
    }
    applyBoundaries(next);
  };

  const handleAutoSplit = () => {
    if (words.length <= 1) return;
    const targetCount = Math.min(5, Math.max(3, words.length));
    const next = new Set<number>();
    for (let i = 1; i < targetCount; i++) {
      const idx = Math.floor((i * words.length) / targetCount) - 1;
      if (idx >= 0 && idx < words.length - 1) {
        next.add(idx);
      }
    }
    applyBoundaries(next);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customDraft.trim();
    if (cleaned.split(/\s+/).filter(Boolean).length < 2) return;
    onChangeMessage(cleaned);
  };

  const allStamped = packets.length >= 2 && packets.every((p) => p.stamped);
  const stampedCount = packets.filter((p) => p.stamped).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left / Main Stage: Interactive Segmentation & Paper Cards */}
      <div className="lg:col-span-8 space-y-6">
        {/* Message Source Card */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs font-medium text-sky-700">1-basqısh · Jiberiwshi (1-parta) · 2 min</span>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">Xabardı segmentlerge bóliw hám tańbalaw</h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono-tabular">
              <span>Bólekler: {packets.length}</span>
              <span aria-hidden="true">·</span>
              <span>Tańbalanǵan: {stampedCount}/{packets.length}</span>
            </div>
          </div>

          {/* Preset Messages */}
          <div className="mt-4">
            <label className="text-xs font-medium text-slate-600 block mb-2">
              Sabaq ushın tayar xabarlar yamasa ózińiz jazıń:
            </label>
            <div className="flex flex-wrap gap-2">
              {PRESET_MESSAGES.map((preset) => {
                const active = messageText === preset.text;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setCustomDraft(preset.text);
                      onChangeMessage(preset.text);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-sky-600 bg-sky-50 text-sky-800'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleCustomSubmit} className="mt-3 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={customDraft}
                onChange={(e) => setCustomDraft(e.target.value)}
                placeholder="Keminde 2 sózden ibarat xabar jazıń..."
                aria-label="Xabar teksti"
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
              />
              <button
                type="submit"
                disabled={customDraft.trim().split(/\s+/).filter(Boolean).length < 2}
                className="rounded-lg border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-200 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Xabardı jańalaw
              </button>
            </form>
          </div>

          {/* Interactive Scissors / Word Split Strip */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Scissors className="h-4 w-4 text-sky-700" aria-hidden="true" />
                <span>Sózler arasındaǵı qayshını basıp, 3–6 bólekke bóliń:</span>
              </div>
              <button
                type="button"
                onClick={handleAutoSplit}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Avto-bóliw</span>
              </button>
            </div>

            <div className="paper-card-grid rounded-lg border border-slate-200 bg-slate-50/80 p-4 flex flex-wrap items-center gap-y-3 gap-x-1.5">
              {words.map((word, idx) => {
                const hasCut = splitBoundaries.has(idx);
                const isLast = idx === words.length - 1;
                return (
                  <React.Fragment key={`${word}-${idx}`}>
                    <span className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 shadow-2xs">
                      {word}
                    </span>
                    {!isLast && (
                      <button
                        type="button"
                        onClick={() => toggleCutAfterWord(idx)}
                        title={hasCut ? 'Bóliwdi alıp taslaw' : 'Usı jerden kesip bóliw'}
                        className={`inline-flex items-center justify-center rounded-md px-1.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                          hasCut
                            ? 'bg-sky-600 text-white shadow-xs'
                            : 'bg-transparent text-slate-400 hover:bg-slate-200 hover:text-slate-700'
                        }`}
                      >
                        <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </section>

        {/* Paper Packet Slips Grid */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Qaǵaz kartochkalar (Paketler)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Hár bir qaǵaz bólegine Mánzil (10-parta) hám Tártip nomerin (1/{packets.length} ...) tańbalań.
              </p>
            </div>

            <button
              type="button"
              onClick={onStampAll}
              disabled={allStamped}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-500 disabled:border-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{allStamped ? 'Bárshesi tańbalandı' : 'Bárshesin tańbalaw'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {packets.map((packet) => (
              <PacketCard
                key={packet.id}
                packet={packet}
                onStamp={() => onStampPacket(packet.id)}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Right Zone: Control & Concept Deck */}
      <aside className="lg:col-span-4 space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h3 className="text-base font-bold text-slate-900">1-basqısh wazıypası</h3>
          <ol className="space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-2.5">
              <span className="font-mono-tabular text-xs font-bold text-sky-700 mt-0.5">01.</span>
              <span>Xabardı 3–6 bólekke (segmentke) bóliń. Kishi bólekler tarmaqtan ańsat ótedi.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono-tabular text-xs font-bold text-sky-700 mt-0.5">02.</span>
              <span>Hár bir qaǵaz bólegine mánzil (<strong className="text-slate-900">10-parta</strong>) hám tártip nomeri (<strong className="text-slate-900">1/{packets.length}</strong>) basıń.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono-tabular text-xs font-bold text-sky-700 mt-0.5">03.</span>
              <span>Tańbalanǵannan keyin paketlerdi marshrutizatorlar arqalı jiberiwge ótiń.</span>
            </li>
          </ol>

          <div className="pt-3 border-t border-slate-100">
            {allStamped ? (
              <div className="mb-3 flex items-center gap-2 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Barlıq {packets.length} paket jiberiwge tayar!</span>
              </div>
            ) : (
              <p className="mb-3 text-xs text-slate-500">
                Dawam etiw ushın barlıq paketlerdi tańbalań ({stampedCount}/{packets.length}).
              </p>
            )}

            <button
              type="button"
              onClick={onProceed}
              disabled={!allStamped}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>2-basqısh: Jiberiwge ótiw</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h4 className="text-sm font-bold text-slate-900">Nege xabardı bólemiz?</h4>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Internet te úlken fayl yamasa xabardı birden jiberiwdiń ornına onı kishi <strong className="text-slate-900">paketlerge</strong> bóledi. Eger bir paket joǵalsa, tek sol bólektiń ózin qayta jiberiw jetkilikli boladı.
          </p>
        </div>
      </aside>
    </div>
  );
};
