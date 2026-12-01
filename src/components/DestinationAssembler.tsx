import React from 'react';
import {
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ListOrdered,
} from 'lucide-react';
import { Packet, RouteLogEntry } from '../types/game';
import { PacketCard } from './PacketCard';

interface DestinationAssemblerProps {
  packets: Packet[];
  selectedPacketId: string | null;
  onSelectPacket: (packetId: string) => void;
  assembledSlots: Record<number, string>;
  onPlaceInSlot: (seq: number, packetId: string) => void;
  onAutoAssemble: () => void;
  onRequestRetransmit: (packetId: string) => void;
  onTriggerDemoLoss: () => void;
  hasTriggeredLossDemo: boolean;
  routeLogs: RouteLogEntry[];
  onFinishToWrapUp: () => void;
}

export const DestinationAssembler: React.FC<DestinationAssemblerProps> = ({
  packets,
  selectedPacketId,
  onSelectPacket,
  assembledSlots,
  onPlaceInSlot,
  onAutoAssemble,
  onRequestRetransmit,
  onTriggerDemoLoss,
  hasTriggeredLossDemo,
  routeLogs,
  onFinishToWrapUp,
}) => {
  const arrivedPackets = packets
    .filter((p) => p.currentNode === 'dest')
    .sort((a, b) => (a.arrivalOrder ?? 999) - (b.arrivalOrder ?? 999));

  const lostPackets = packets.filter((p) => p.isLost && p.currentNode === 'LOST');
  const inTransitPackets = packets.filter(
    (p) => p.currentNode !== 'dest' && p.currentNode !== 'LOST'
  );

  const selectedPacket = packets.find((p) => p.id === selectedPacketId) ?? null;

  const totalCount = packets.length;
  const allArrived = arrivedPackets.length === totalCount && lostPackets.length === 0;
  const allSlotsFilled =
    allArrived &&
    packets.every((p) => assembledSlots[p.seq] === p.id);

  // Detect if arrived packets came out of order
  const arrivedOutOfOrder = arrivedPackets.some(
    (pkt, index) => pkt.seq !== index + 1
  );

  return (
    <aside className="space-y-5">
      {/* Selected Packet Inspector */}
      {selectedPacket && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="text-xs font-bold text-slate-700">Tańlanǵan paket</h3>
            <span className="text-[11px] font-mono-tabular text-slate-500">
              Ótiw sanı: {Math.max(0, selectedPacket.pathHistory.length - 1)}
            </span>
          </div>
          <PacketCard packet={selectedPacket} compact />
        </div>
      )}

      {/* Lost Packets / TCP Retransmission Panel */}
      {(lostPackets.length > 0 || !hasTriggeredLossDemo) && (
        <div
          className={`rounded-xl border p-4 ${
            lostPackets.length > 0
              ? 'border-red-300 bg-red-50/70'
              : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle
                className={`h-4 w-4 ${
                  lostPackets.length > 0 ? 'text-red-700' : 'text-amber-700'
                }`}
                aria-hidden="true"
              />
              <h3 className="text-sm font-bold text-slate-900">
                3-basqısh: Joǵalǵan paket (TCP)
              </h3>
            </div>
          </div>

          {lostPackets.length > 0 ? (
            <div className="mt-3 space-y-2.5">
              <p className="text-xs text-red-900 leading-relaxed">
                1 paket jol dawamında átaylap shetke alıp qoyıldı. Qabıl etiwshi (10-parta) jetispegen nomerdi anıqlap, Jiberiwshiden sol paketti qayta sorawı kerek.
              </p>
              {lostPackets.map((pkt) => (
                <div
                  key={pkt.id}
                  className="rounded-lg border border-red-200 bg-white p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono-tabular font-semibold text-red-800">
                      Nomeri: {pkt.seq}/{pkt.total} · Joǵalǵan
                    </div>
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {pkt.payload}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRequestRetransmit(pkt.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Qayta soraw (TCP)</span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-2.5 space-y-2.5">
              <p className="text-xs text-slate-600 leading-relaxed">
                Paketlerdiń biri jolda ketip baratırǵanda «Joǵalǵan paket» jaǵdayın sınap kóriwge boladı.
              </p>
              <button
                type="button"
                onClick={onTriggerDemoLoss}
                disabled={inTransitPackets.length === 0}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-45 transition-colors cursor-pointer"
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>1 paketti átaylap joǵaltıw</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Destination Host Receiver Buffer (10-parta) */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              10-parta: Qabıl etiwshi stolı
            </h3>
            <p className="text-xs text-slate-500 font-mono-tabular">
              Kelgeni: {arrivedPackets.length}/{totalCount}
              {arrivedOutOfOrder ? ' · Tártipsiz keldi' : ''}
            </p>
          </div>

          {arrivedPackets.length > 0 && !allSlotsFilled && (
            <button
              type="button"
              onClick={onAutoAssemble}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tártipke keltiriw</span>
            </button>
          )}
        </div>

        {/* Arrived Unsorted Chips */}
        {arrivedPackets.length > 0 && (
          <div>
            <span className="text-[11px] font-medium text-slate-500 block mb-1.5">
              Kelgen paketler (kelgen tártibinde):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {arrivedPackets.map((pkt) => {
                const isPlaced = assembledSlots[pkt.seq] === pkt.id;
                const isSelected = selectedPacketId === pkt.id;
                return (
                  <button
                    key={pkt.id}
                    type="button"
                    onClick={() => {
                      onSelectPacket(pkt.id);
                      if (!isPlaced) {
                        onPlaceInSlot(pkt.seq, pkt.id);
                      }
                    }}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isPlaced
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : isSelected
                          ? 'border-sky-600 bg-sky-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-400'
                    }`}
                  >
                    <span className="font-mono-tabular font-semibold">{pkt.seq}/{pkt.total}</span>
                    <span className="mx-1 opacity-50">·</span>
                    <span>{pkt.payload}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Ordered Assembly Slots */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-medium text-slate-500 block">
            Tártip nomeri boyınsha jıynaw (1 → {totalCount}):
          </span>
          <div className="space-y-1.5">
            {packets
              .slice()
              .sort((a, b) => a.seq - b.seq)
              .map((pkt) => {
                const placed = assembledSlots[pkt.seq] === pkt.id;
                const arrived = pkt.currentNode === 'dest';
                const missingLost = pkt.isLost && pkt.currentNode === 'LOST';

                return (
                  <div
                    key={pkt.id}
                    onClick={() => {
                      if (arrived && !placed) {
                        onPlaceInSlot(pkt.seq, pkt.id);
                      }
                    }}
                    role={arrived && !placed ? 'button' : undefined}
                    tabIndex={arrived && !placed ? 0 : undefined}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                      placed
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                        : missingLost
                          ? 'border-red-200 bg-red-50/70 text-red-800'
                          : arrived
                            ? 'border-sky-300 bg-sky-50/60 text-sky-900 cursor-pointer hover:bg-sky-100/70'
                            : 'border-dashed border-slate-200 bg-slate-50/60 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono-tabular font-bold shrink-0">
                        {pkt.seq}/{pkt.total}
                      </span>
                      <span className="truncate font-semibold">
                        {placed
                          ? pkt.payload
                          : missingLost
                            ? 'Jetispey atır (Joǵalǵan)'
                            : arrived
                              ? `"${pkt.payload}" — ornalastırıw ushın basıń`
                              : 'Kútilmekte...'}
                      </span>
                    </div>

                    {placed && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                );
              })}
          </div>
        </div>

        {/* Complete Reassembly CTA */}
        {allSlotsFilled && (
          <div className="pt-2 border-t border-slate-100 space-y-2.5">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <span className="text-[11px] font-semibold text-emerald-700 block">
                Jıynalǵan tolıq xabar:
              </span>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {packets
                  .slice()
                  .sort((a, b) => a.seq - b.seq)
                  .map((p) => p.payload)
                  .join(' ')}
              </p>
            </div>

            <button
              type="button"
              onClick={onFinishToWrapUp}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>4-basqısh: Juwmaqlaw hám talqılaw</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Concise Route Event Log */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="text-xs font-bold text-slate-700 mb-2">Háreketler jurnalı</h3>
        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
          {routeLogs.length === 0 ? (
            <p className="text-xs text-slate-400">Házirshe háreket joq.</p>
          ) : (
            routeLogs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-2 text-xs leading-snug text-slate-600"
              >
                <span className="font-mono-tabular text-[11px] text-slate-400 shrink-0">
                  {log.time}
                </span>
                <span
                  className={
                    log.tone === 'error'
                      ? 'text-red-700 font-medium'
                      : log.tone === 'warn'
                        ? 'text-amber-800 font-medium'
                        : log.tone === 'success'
                          ? 'text-emerald-700 font-medium'
                          : 'text-slate-700'
                  }
                >
                  {log.text}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
};
