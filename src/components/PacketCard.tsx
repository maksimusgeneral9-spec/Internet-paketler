import React from 'react';
import { Check, AlertTriangle, RotateCcw, Send, Stamp } from 'lucide-react';
import { Packet } from '../types/game';
import { NETWORK_NODES } from '../data/gameData';

interface PacketCardProps {
  packet: Packet;
  selected?: boolean;
  onSelect?: () => void;
  onStamp?: () => void;
  compact?: boolean;
}

export const PacketCard: React.FC<PacketCardProps> = ({
  packet,
  selected = false,
  onSelect,
  onStamp,
  compact = false,
}) => {
  const locationLabel =
    packet.currentNode === 'LOST'
      ? 'Shetke alınǵan (Joǵalǵan)'
      : NETWORK_NODES[packet.currentNode].deskLabel;

  const isArrived = packet.currentNode === 'dest';

  return (
    <div
      onClick={onSelect}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={(e) => {
        if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group relative rounded-lg border transition-all duration-150 ${
        compact ? 'p-3' : 'p-4'
      } ${onSelect ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600' : ''} ${
        packet.isLost
          ? 'border-red-300 bg-red-50/70'
          : selected
            ? 'border-sky-600 bg-sky-50/60 shadow-sm ring-1 ring-sky-600/20'
            : isArrived
              ? 'border-emerald-300 bg-emerald-50/40'
              : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      {/* Paper Slip Header Metadata (unboxed text with typographic separators) */}
      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-1.5 font-mono-tabular truncate">
          <span className="font-semibold text-slate-700">
            Mánzil: {packet.stamped ? packet.destination : '—'}
          </span>
          <span aria-hidden="true">|</span>
          <span className="font-semibold text-sky-700">
            Nomeri: {packet.stamped ? `${packet.seq}/${packet.total}` : '?/?'}
          </span>
        </div>

        {/* Explicit Icon + Text Status */}
        <div className="flex items-center gap-1 shrink-0 font-medium">
          {packet.isLost ? (
            <span className="inline-flex items-center gap-1 text-red-700">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Joǵalǵan</span>
            </span>
          ) : isArrived ? (
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Jetkerildi</span>
            </span>
          ) : packet.retransmitted ? (
            <span className="inline-flex items-center gap-1 text-sky-700">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>TCP qayta</span>
            </span>
          ) : packet.stamped ? (
            <span className="inline-flex items-center gap-1 text-slate-600">
              <Send className="h-3 w-3" aria-hidden="true" />
              <span>{locationLabel}</span>
            </span>
          ) : (
            <span className="text-amber-700">Tańbalanbaǵan</span>
          )}
        </div>
      </div>

      {/* Payload Word / Segment */}
      <div className={`mt-2 flex items-center justify-between gap-3 ${compact ? '' : 'pt-1'}`}>
        <div>
          <span className="text-[11px] font-medium text-slate-400 block">Maǵlıwmat</span>
          <p className={`${compact ? 'text-base' : 'text-lg'} font-semibold tracking-tight text-slate-900`}>
            {packet.payload}
          </p>
        </div>

        {onStamp && !packet.stamped && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStamp();
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-sky-600 bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tańbalaw</span>
          </button>
        )}
      </div>

      {/* Optional Route Trail */}
      {!compact && packet.pathHistory.length > 1 && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 text-[11px] text-slate-500 font-mono-tabular truncate">
          Jolı: {packet.pathHistory.map((id) => NETWORK_NODES[id].deskLabel).join(' → ')}
        </div>
      )}
    </div>
  );
};
