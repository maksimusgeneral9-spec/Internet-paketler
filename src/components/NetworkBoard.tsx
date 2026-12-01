import React from 'react';
import {
  Monitor,
  Router,
  Flag,
  Lock,
  Unlock,
  ArrowRight,
  AlertTriangle,
  FastForward,
  RotateCcw,
} from 'lucide-react';
import { NETWORK_EDGES, NETWORK_NODES } from '../data/gameData';
import { NodeId, Packet } from '../types/game';

interface NetworkBoardProps {
  packets: Packet[];
  selectedPacketId: string | null;
  onSelectPacket: (packetId: string) => void;
  busyNodes: Set<NodeId>;
  onToggleBusy: (nodeId: NodeId) => void;
  onMovePacket: (packetId: string, targetNode: NodeId) => void;
  onLosePacket: (packetId: string) => void;
  onAutoStep: () => void;
  feedbackMessage: { text: string; tone: 'info' | 'warn' | 'error' | 'success' } | null;
  hasTriggeredLossDemo: boolean;
}

export const NetworkBoard: React.FC<NetworkBoardProps> = ({
  packets,
  selectedPacketId,
  onSelectPacket,
  busyNodes,
  onToggleBusy,
  onMovePacket,
  onLosePacket,
  onAutoStep,
  feedbackMessage,
  hasTriggeredLossDemo,
}) => {
  const selectedPacket = packets.find((p) => p.id === selectedPacketId) ?? null;

  const validNextHops = new Set<NodeId>();
  if (selectedPacket && selectedPacket.currentNode !== 'LOST' && selectedPacket.currentNode !== 'dest') {
    const cur = NETWORK_NODES[selectedPacket.currentNode];
    cur.neighbors.forEach((n) => validNextHops.add(n));
  }

  const hasInTransitPackets = packets.some(
    (p) => p.currentNode !== 'dest' && p.currentNode !== 'LOST'
  );

  const canLoseSelected =
    selectedPacket &&
    selectedPacket.currentNode !== 'source' &&
    selectedPacket.currentNode !== 'dest' &&
    selectedPacket.currentNode !== 'LOST';

  // Helper to check if an edge is part of selected packet's traversed path
  const isEdgeTraversed = (a: NodeId, b: NodeId) => {
    if (!selectedPacket) return false;
    const hist = selectedPacket.pathHistory;
    for (let i = 0; i < hist.length - 1; i++) {
      if ((hist[i] === a && hist[i + 1] === b) || (hist[i] === b && hist[i + 1] === a)) {
        return true;
      }
    }
    return false;
  };

  // Helper to check if an edge is a valid next step from selected packet's current node
  const isEdgeAvailableNext = (a: NodeId, b: NodeId) => {
    if (!selectedPacket || selectedPacket.currentNode === 'LOST' || selectedPacket.currentNode === 'dest') {
      return false;
    }
    const cur = selectedPacket.currentNode;
    if (cur === a && validNextHops.has(b) && !busyNodes.has(b)) return true;
    if (cur === b && validNextHops.has(a) && !busyNodes.has(a)) return true;
    return false;
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span className="font-semibold text-slate-900">Tarmaq sxeması</span>
          <span aria-hidden="true">·</span>
          <span>Paket tańlap, qolǵa-qol kelesi bos partanı basıń</span>
        </div>

        <div className="flex items-center gap-2">
          {canLoseSelected && (
            <button
              type="button"
              onClick={() => onLosePacket(selectedPacket.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{selectedPacket.seq}/{selectedPacket.total}-paketti shetke alıw</span>
            </button>
          )}

          <button
            type="button"
            onClick={onAutoStep}
            disabled={!hasInTransitPackets}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FastForward className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
            <span>Avto-qádem (1 ótiw)</span>
          </button>
        </div>
      </div>

      {/* Contextual Feedback Bar */}
      {feedbackMessage && (
        <div
          className={`px-5 py-2.5 text-xs font-medium border-b flex items-center justify-between gap-3 ${
            feedbackMessage.tone === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : feedbackMessage.tone === 'warn'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : feedbackMessage.tone === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}
        >
          <span>{feedbackMessage.text}</span>
          {!hasTriggeredLossDemo && (
            <span className="text-[11px] text-slate-500 whitespace-nowrap shrink-0">
              TCP sınaǵı jolda avtomat túrde ashıladı
            </span>
          )}
        </div>
      )}

      {/* Interactive Topology Canvas */}
      <div className="paper-card-grid relative w-full overflow-x-auto">
        <div className="relative min-w-[780px] aspect-[960/520] w-full">
          {/* SVG Edges Layer */}
          <svg
            viewBox="0 0 960 520"
            className="absolute inset-0 h-full w-full pointer-events-none"
            aria-hidden="true"
          >
            {NETWORK_EDGES.map(([aId, bId]) => {
              const a = NETWORK_NODES[aId];
              const b = NETWORK_NODES[bId];
              const traversed = isEdgeTraversed(aId, bId);
              const available = isEdgeAvailableNext(aId, bId);
              const touchesBusy = busyNodes.has(aId) || busyNodes.has(bId);

              return (
                <line
                  key={`${aId}-${bId}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={
                    traversed
                      ? '#0284C7'
                      : available
                        ? '#0EA5E9'
                        : touchesBusy
                          ? '#FDE68A'
                          : '#CBD5E1'
                  }
                  strokeWidth={traversed ? 3.5 : available ? 2.5 : 1.75}
                  strokeDasharray={available ? '6 5' : undefined}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Desk Nodes Layer */}
          {(Object.keys(NETWORK_NODES) as NodeId[]).map((nodeId) => {
            const node = NETWORK_NODES[nodeId];
            const isBusy = busyNodes.has(nodeId);
            const isTargetNeighbor = validNextHops.has(nodeId);
            const isCurrentNode = selectedPacket?.currentNode === nodeId;
            const nodePackets = packets.filter((p) => p.currentNode === nodeId);

            const leftPct = (node.x / 960) * 100;
            const topPct = (node.y / 520) * 100;

            return (
              <div
                key={nodeId}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-[176px] z-10"
              >
                <div
                  onClick={() => {
                    if (selectedPacket && isTargetNeighbor) {
                      onMovePacket(selectedPacket.id, nodeId);
                    }
                  }}
                  role={selectedPacket && isTargetNeighbor ? 'button' : undefined}
                  tabIndex={selectedPacket && isTargetNeighbor ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (selectedPacket && isTargetNeighbor && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onMovePacket(selectedPacket.id, nodeId);
                    }
                  }}
                  className={`rounded-xl border bg-white p-2.5 transition-all duration-150 ${
                    isBusy
                      ? 'border-amber-400 bg-amber-50/90'
                      : isTargetNeighbor && selectedPacket
                        ? 'border-sky-600 ring-2 ring-sky-600/20 shadow-md cursor-pointer hover:bg-sky-50'
                        : isCurrentNode
                          ? 'border-sky-700 shadow-sm'
                          : node.roleType === 'DESTINATION'
                            ? 'border-emerald-300 bg-emerald-50/40'
                            : 'border-slate-200 shadow-xs'
                  }`}
                >
                  {/* Node Header */}
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {node.roleType === 'SOURCE' ? (
                        <Monitor className="h-3.5 w-3.5 text-sky-700 shrink-0" aria-hidden="true" />
                      ) : node.roleType === 'DESTINATION' ? (
                        <Flag className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                      ) : (
                        <Router
                          className={`h-3.5 w-3.5 shrink-0 ${isBusy ? 'text-amber-700' : 'text-slate-600'}`}
                          aria-hidden="true"
                        />
                      )}
                      <span className="text-xs font-bold text-slate-900 font-mono-tabular truncate">
                        {node.deskLabel}
                      </span>
                    </div>

                    {node.roleType === 'ROUTER' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBusy(nodeId);
                        }}
                        title={isBusy ? 'Partanı bosatıw' : 'Partanı bánt etiw'}
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isBusy
                            ? 'bg-amber-200 text-amber-950 hover:bg-amber-300'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {isBusy ? (
                          <>
                            <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                            <span>Bánt</span>
                          </>
                        ) : (
                          <>
                            <Unlock className="h-2.5 w-2.5" aria-hidden="true" />
                            <span>Bos</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {node.roleTitle}
                  </div>

                  {/* Next-Hop Action Prompt */}
                  {selectedPacket && isTargetNeighbor && (
                    <div
                      className={`mt-1.5 rounded px-2 py-1 text-[11px] font-semibold flex items-center justify-between ${
                        isBusy
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-sky-600 text-white'
                      }`}
                    >
                      <span>{isBusy ? 'Jol bánt!' : 'Usı partaǵa ótkeriw'}</span>
                      {!isBusy && <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />}
                    </div>
                  )}

                  {/* Packets currently sitting at this desk */}
                  {nodePackets.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {nodePackets.map((pkt) => {
                        const active = pkt.id === selectedPacketId;
                        return (
                          <button
                            key={pkt.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectPacket(pkt.id);
                            }}
                            className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold font-mono-tabular transition-all cursor-pointer whitespace-nowrap ${
                              active
                                ? 'border-sky-700 bg-sky-700 text-white shadow-xs'
                                : pkt.currentNode === 'dest'
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                  : pkt.retransmitted
                                    ? 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100'
                                    : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            {pkt.retransmitted && (
                              <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                            )}
                            <span>
                              {pkt.seq}/{pkt.total}
                            </span>
                            <span className="font-sans font-normal opacity-85 max-w-[64px] truncate">
                              {pkt.payload}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Legend Bar (clean unboxed text items) */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 border-t border-slate-200 bg-slate-50/50 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <Monitor className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
            <span>1-parta: Jiberiwshi</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Router className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
            <span>2–7-partalar: Marshrutizator</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
            <span>Bánt parta: Basqa joldan aylanıw</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Flag className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            <span>10-parta: Qabıl etiwshi</span>
          </span>
        </div>
        <span className="text-[11px] text-slate-500">
          Qáde: Paketlerdi tek qoldan-qolǵa (qatar turǵan partaǵa) ótkeriń
        </span>
      </div>
    </div>
  );
};
