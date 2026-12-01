import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { DISCUSSION_QUESTIONS, NETWORK_NODES } from '../data/gameData';
import { Packet } from '../types/game';

interface StageWrapUpProps {
  packets: Packet[];
  onRestart: () => void;
}

export const StageWrapUp: React.FC<StageWrapUpProps> = ({ packets, onRestart }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [revealedSummaries, setRevealedSummaries] = useState<Record<string, boolean>>({});

  const sortedPackets = packets.slice().sort((a, b) => a.seq - b.seq);
  const fullMessage = sortedPackets.map((p) => p.payload).join(' ');

  const uniqueRoutesCount = new Set(
    sortedPackets.map((p) => p.pathHistory.join('-'))
  ).size;

  const retransmittedCount = sortedPackets.filter((p) => p.retransmitted).length;

  const toggleSummary = (qId: string) => {
    setRevealedSummaries((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  return (
    <div className="space-y-6">
      {/* Completed Message Hero Banner */}
      <section className="rounded-xl border border-emerald-200 bg-white p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>4-basqısh · Juwmaqlaw · 3 min</span>
            </div>
            <h2 className="mt-2 text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
              «{fullMessage}»
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Barlıq {sortedPackets.length} paket tártip nomeri boyınsha 10-partada tolıq jıynaldı.
            </p>
          </div>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Jańa xabar menen oynaw</span>
          </button>
        </div>

        {/* Summary Metrics (unboxed clean grid with hairline borders) */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <span className="text-xs text-slate-500 block">Jiberilgen paketler</span>
            <span className="mt-1 text-xl font-bold text-slate-900 font-mono-tabular block">
              {sortedPackets.length} bólek
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Qollanılǵan hár qıylı jollar</span>
            <span className="mt-1 text-xl font-bold text-slate-900 font-mono-tabular block">
              {uniqueRoutesCount} baǵdar
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">TCP qayta jiberilgen paket</span>
            <span className="mt-1 text-xl font-bold text-slate-900 font-mono-tabular block">
              {retransmittedCount} dana
            </span>
          </div>
        </div>
      </section>

      {/* Route Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">
            Hár bir pakettiń ótken jolı
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Paketler hár qıylı partalar arqalı ótkenine hám kelgen tártibi ózgergenine itibar beriń.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Nomeri</th>
                <th className="py-3 px-4">Maǵlıwmat</th>
                <th className="py-3 px-4">Ótken jolı (Partalar)</th>
                <th className="py-3 px-4">Ótiw sanı</th>
                <th className="py-3 px-6">Jaǵdayı</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedPackets.map((pkt) => (
                <tr key={pkt.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-6 font-mono-tabular font-semibold text-sky-800 whitespace-nowrap">
                    {pkt.seq}/{pkt.total}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    {pkt.payload}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-xs text-slate-600">
                    {pkt.pathHistory.map((id) => NETWORK_NODES[id].deskLabel).join(' → ')}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-slate-700 whitespace-nowrap">
                    {Math.max(0, pkt.pathHistory.length - 1)} qádem
                  </td>
                  <td className="py-3 px-6 text-xs font-medium whitespace-nowrap">
                    {pkt.retransmitted ? (
                      <span className="text-sky-700">TCP arqalı qayta jetkerildi</span>
                    ) : (
                      <span className="text-emerald-700">Jetkerildi</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3 Classroom Discussion Questions */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Oqıwshılar menen talqılaw ushın 3 soraw
          </h3>
          <p className="text-sm text-slate-600">
            Klasta birgelikte juwap variantın tańlap, tiykarǵı juwmaqtı ashıń.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {DISCUSSION_QUESTIONS.map((q) => {
            const chosenId = selectedAnswers[q.id];
            const isRevealed = revealedSummaries[q.id];

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-sky-700">
                      {q.number}. Soraw
                    </span>
                    <HelpCircle className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </div>
                  <h4 className="mt-2 text-base font-bold text-slate-900 leading-snug">
                    {q.question}
                  </h4>

                  <div className="mt-4 space-y-2">
                    {q.options.map((opt) => {
                      const isSelected = chosenId === opt.id;
                      const showResult = Boolean(chosenId);

                      let btnStyle =
                        'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100';
                      if (showResult) {
                        if (isSelected && opt.isCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                        } else if (isSelected && !opt.isCorrect) {
                          btnStyle = 'border-red-300 bg-red-50 text-red-900';
                        } else if (opt.isCorrect) {
                          btnStyle = 'border-emerald-300 bg-emerald-50/40 text-emerald-900';
                        }
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                            setRevealedSummaries((prev) => ({ ...prev, [q.id]: true }));
                          }}
                          className={`w-full text-left rounded-lg border p-3 text-xs leading-relaxed transition-colors cursor-pointer ${btnStyle}`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => toggleSummary(q.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 cursor-pointer"
                  >
                    {isRevealed ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Juwmaqtı jasırıw</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Juwmaqtı kórsetiw</span>
                      </>
                    )}
                  </button>

                  {isRevealed && (
                    <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                      {q.summary}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
