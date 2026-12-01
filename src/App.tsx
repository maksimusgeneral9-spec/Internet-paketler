import React, { useMemo, useState } from 'react';
import { Volume2, VolumeX, BookOpen, RotateCcw } from 'lucide-react';
import { NETWORK_NODES, PRESET_MESSAGES } from './data/gameData';
import { GameStage, NodeId, Packet, RouteLogEntry } from './types/game';
import { soundFX } from './utils/sound';
import { StageSegment } from './components/StageSegment';
import { NetworkBoard } from './components/NetworkBoard';
import { DestinationAssembler } from './components/DestinationAssembler';
import { StageWrapUp } from './components/StageWrapUp';
import { LessonGuideModal } from './components/LessonGuideModal';

function createInitialSegments(text: string): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return words;
  if (words.length === 5) {
    // Default "Informatika sabaǵı bárshege paydalı bolsın!" -> 4 parts matching 2/4: "sabaǵı"
    return [words[0], words[1], words[2], `${words[3]} ${words[4]}`];
  }
  const targetCount = Math.min(5, Math.max(2, words.length));
  const segments: string[] = [];
  for (let i = 0; i < targetCount; i++) {
    const start = Math.floor((i * words.length) / targetCount);
    const end = Math.floor(((i + 1) * words.length) / targetCount);
    const chunk = words.slice(start, end).join(' ');
    if (chunk) segments.push(chunk);
  }
  return segments;
}

function buildPacketsFromSegments(segments: string[], stamped = false): Packet[] {
  const total = segments.length;
  return segments.map((payload, idx) => ({
    id: `pkt-${idx + 1}`,
    seq: idx + 1,
    total,
    destination: '10-parta',
    payload,
    stamped,
    currentNode: 'source',
    pathHistory: ['source'],
    arrivalOrder: null,
    isLost: false,
    retransmitted: false,
    retransmitRequested: false,
  }));
}

function getTimeLabel(): string {
  const now = new Date();
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${mm}:${ss}`;
}

function findNextHopBFS(start: NodeId, goal: NodeId, busyNodes: Set<NodeId>): NodeId | null {
  if (start === goal) return null;
  const queue: NodeId[][] = [[start]];
  const visited = new Set<NodeId>([start]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const last = path[path.length - 1];
    for (const neighbor of NETWORK_NODES[last].neighbors) {
      if (busyNodes.has(neighbor) && neighbor !== goal) continue;
      if (neighbor === goal) {
        return path.length >= 2 ? path[1] : neighbor;
      }
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
      }
    }
  }
  return null;
}

export default function App() {
  const defaultMsg = PRESET_MESSAGES[0].text;
  const [stage, setStage] = useState<GameStage>('SEGMENT');
  const [messageText, setMessageText] = useState<string>(defaultMsg);
  const [packets, setPackets] = useState<Packet[]>(() =>
    buildPacketsFromSegments(createInitialSegments(defaultMsg), false)
  );
  const [selectedPacketId, setSelectedPacketId] = useState<string | null>('pkt-1');
  const [busyNodes, setBusyNodes] = useState<Set<NodeId>>(() => new Set());
  const [hasAutoBusyTriggered, setHasAutoBusyTriggered] = useState(false);
  const [hasTriggeredLossDemo, setHasTriggeredLossDemo] = useState(false);
  const [arrivalCounter, setArrivalCounter] = useState(0);
  const [assembledSlots, setAssembledSlots] = useState<Record<number, string>>({});
  const [routeLogs, setRouteLogs] = useState<RouteLogEntry[]>([]);
  const [feedbackMessage, setFeedbackMessage] = useState<{
    text: string;
    tone: 'info' | 'warn' | 'error' | 'success';
  } | null>(null);
  const [muted, setMuted] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const addLog = (text: string, tone: RouteLogEntry['tone'] = 'info') => {
    setRouteLogs((prev) => [
      { id: `${Date.now()}-${Math.random()}`, time: getTimeLabel(), text, tone },
      ...prev,
    ]);
  };

  const resetGame = (nextMsg?: string) => {
    const targetText = nextMsg ?? messageText;
    setMessageText(targetText);
    setPackets(buildPacketsFromSegments(createInitialSegments(targetText), false));
    setSelectedPacketId('pkt-1');
    setBusyNodes(new Set());
    setHasAutoBusyTriggered(false);
    setHasTriggeredLossDemo(false);
    setArrivalCounter(0);
    setAssembledSlots({});
    setRouteLogs([]);
    setFeedbackMessage(null);
    setStage('SEGMENT');
  };

  const handleToggleMute = () => {
    const next = !muted;
    soundFX.muted = next;
    setMuted(next);
  };

  const handleUpdateCuts = (segments: string[]) => {
    setPackets(buildPacketsFromSegments(segments, false));
    setSelectedPacketId('pkt-1');
  };

  const handleStampPacket = (id: string) => {
    soundFX.stamp();
    setPackets((prev) => prev.map((p) => (p.id === id ? { ...p, stamped: true } : p)));
  };

  const handleStampAll = () => {
    soundFX.stamp();
    setPackets((prev) => prev.map((p) => ({ ...p, stamped: true })));
  };

  const handleStartRouting = () => {
    setStage('ROUTE');
    setSelectedPacketId(packets[0]?.id ?? null);
    setFeedbackMessage({
      text: '1-partadan paket tańlap, onı qoldan-qolǵa kelesi bos partaǵa ótkiziń.',
      tone: 'info',
    });
    addLog('2-basqısh baslandı: paketler tarmaqqa shıǵarıldı.', 'info');
  };

  const handleToggleBusy = (nodeId: NodeId) => {
    if (nodeId === 'source' || nodeId === 'dest') return;
    setBusyNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
        addLog(`${NETWORK_NODES[nodeId].deskLabel} bosatıldı.`, 'info');
      } else {
        next.add(nodeId);
        soundFX.busy();
        addLog(`${NETWORK_NODES[nodeId].deskLabel} «Bánt» dep belgilendi.`, 'warn');
      }
      return next;
    });
  };

  const triggerPacketLoss = (packetId: string, automatic = false) => {
    const target = packets.find((p) => p.id === packetId);
    if (!target || target.currentNode === 'dest' || target.currentNode === 'LOST') return;

    soundFX.lost();
    setHasTriggeredLossDemo(true);
    setStage('LOST_TCP');

    setPackets((prev) =>
      prev.map((p) =>
        p.id === packetId
          ? { ...p, isLost: true, currentNode: 'LOST' }
          : p
      )
    );

    const msg = automatic
      ? `3-basqısh: ${target.seq}/${target.total}-paket jol dawamında átaylap shetke alıp qoyıldı! Qabıl etiwshi jetispegen nomerdi TCP arqalı qayta sorasın.`
      : `${target.seq}/${target.total}-paket shetke alıp qoyıldı (joǵalǵan jaǵday). Oń tárepten «Qayta soraw (TCP)» túymesin basıń.`;

    setFeedbackMessage({ text: msg, tone: 'error' });
    addLog(`${target.seq}/${target.total}-paket jolda joǵaldı (shetke alındı).`, 'error');

    // Select another remaining in-transit packet if available
    const another = packets.find(
      (p) => p.id !== packetId && p.currentNode !== 'dest' && p.currentNode !== 'LOST'
    );
    setSelectedPacketId(another?.id ?? null);
  };

  const handleMovePacket = (packetId: string, targetNode: NodeId) => {
    const pkt = packets.find((p) => p.id === packetId);
    if (!pkt || pkt.currentNode === 'dest' || pkt.currentNode === 'LOST') return;

    const current = NETWORK_NODES[pkt.currentNode];
    if (!current.neighbors.includes(targetNode)) {
      soundFX.busy();
      setFeedbackMessage({
        text: 'Qáde boyınsha tek qatar turǵan (jalǵanǵan) partaǵa qoldan-qolǵa ótkeriw múmkin.',
        tone: 'warn',
      });
      return;
    }

    if (busyNodes.has(targetNode)) {
      soundFX.busy();
      setFeedbackMessage({
        text: `${NETWORK_NODES[targetNode].deskLabel} házir «Bánt»! Basqa bos parta arqalı aylanıp ótiń.`,
        tone: 'warn',
      });
      return;
    }

    // Check automatic busy desk trigger (after first packet makes its first hop)
    if (!hasAutoBusyTriggered && pkt.currentNode === 'source') {
      const busyTarget: NodeId = targetNode === 'r4' ? 'r2' : 'r4';
      setHasAutoBusyTriggered(true);
      setBusyNodes((prev) => {
        const next = new Set(prev);
        next.add(busyTarget);
        return next;
      });
      addLog(
        `${NETWORK_NODES[busyTarget].deskLabel} waqtınsha «Bánt» boldı — kelesi paketler basqa joldan baradı.`,
        'warn'
      );
    }

    // Check automatic Stage 3 "Lost Packet" trigger:
    // When >= 1 packet has already arrived at dest, and a non-retransmitted packet lands on r3/r6/r7
    const arrivedCount = packets.filter((p) => p.currentNode === 'dest').length;
    const isMiddleExitRouter = targetNode === 'r3' || targetNode === 'r6' || targetNode === 'r7';
    if (!hasTriggeredLossDemo && arrivedCount >= 1 && isMiddleExitRouter && !pkt.retransmitted) {
      // Move packet to targetNode first in pathHistory, then immediately mark lost
      soundFX.lost();
      setHasTriggeredLossDemo(true);
      setStage('LOST_TCP');

      setPackets((prev) =>
        prev.map((p) =>
          p.id === packetId
            ? {
                ...p,
                pathHistory: [...p.pathHistory, targetNode],
                currentNode: 'LOST',
                isLost: true,
              }
            : p
        )
      );

      setFeedbackMessage({
        text: `3-basqısh: ${pkt.seq}/${pkt.total}-paket (${NETWORK_NODES[targetNode].deskLabel} janında) átaylap shetke alıp qoyıldı! Qabıl etiwshi TCP arqalı qayta sorasın.`,
        tone: 'error',
      });
      addLog(
        `${pkt.seq}/${pkt.total}-paket ${NETWORK_NODES[targetNode].deskLabel} janında joǵaldı.`,
        'error'
      );

      const nextOpen = packets.find(
        (p) => p.id !== packetId && p.currentNode !== 'dest' && p.currentNode !== 'LOST'
      );
      setSelectedPacketId(nextOpen?.id ?? null);
      return;
    }

    const arrivingAtDest = targetNode === 'dest';
    const nextArrivalOrder = arrivingAtDest ? arrivalCounter + 1 : pkt.arrivalOrder;
    if (arrivingAtDest) {
      setArrivalCounter((c) => c + 1);
      soundFX.arrive();
    } else {
      soundFX.hop();
    }

    setPackets((prev) =>
      prev.map((p) =>
        p.id === packetId
          ? {
              ...p,
              currentNode: targetNode,
              pathHistory: [...p.pathHistory, targetNode],
              arrivalOrder: nextArrivalOrder ?? null,
            }
          : p
      )
    );

    if (arrivingAtDest) {
      setFeedbackMessage({
        text: `${pkt.seq}/${pkt.total}-paket 10-partaǵa jetip keldi! Endi onı tártip ornına qoyıń.`,
        tone: 'success',
      });
      addLog(`${pkt.seq}/${pkt.total}-paket 10-partaǵa jetkerildi.`, 'success');

      // Auto-select next in-transit packet for smooth classroom flow
      const nextPkt = packets.find(
        (p) => p.id !== packetId && p.currentNode !== 'dest' && p.currentNode !== 'LOST'
      );
      if (nextPkt) {
        setSelectedPacketId(nextPkt.id);
      }
    } else {
      setFeedbackMessage({
        text: `${pkt.seq}/${pkt.total}-paket ${NETWORK_NODES[targetNode].deskLabel}qa ótkerildi.`,
        tone: 'info',
      });
      addLog(
        `${pkt.seq}/${pkt.total}: ${NETWORK_NODES[pkt.currentNode].deskLabel} → ${NETWORK_NODES[targetNode].deskLabel}`,
        'info'
      );
    }
  };

  const handleRequestRetransmit = (packetId: string) => {
    const pkt = packets.find((p) => p.id === packetId);
    if (!pkt) return;
    soundFX.tcpRequest();

    setPackets((prev) =>
      prev.map((p) =>
        p.id === packetId
          ? {
              ...p,
              isLost: false,
              currentNode: 'source',
              pathHistory: ['source'],
              retransmitted: true,
              retransmitRequested: true,
            }
          : p
      )
    );
    setSelectedPacketId(packetId);
    setFeedbackMessage({
      text: `TCP sorawı jiberildi! 1-parta ${pkt.seq}/${pkt.total}-pakettiń kóshirmesin qayta jiberiwge tayarladı.`,
      tone: 'info',
    });
    addLog(
      `TCP: 10-parta ${pkt.seq}/${pkt.total}-paketti qayta jiberiwdi soradı.`,
      'info'
    );
  };

  const handleAutoStep = () => {
    const active =
      packets.find(
        (p) =>
          p.id === selectedPacketId &&
          p.currentNode !== 'dest' &&
          p.currentNode !== 'LOST'
      ) ??
      packets.find((p) => p.currentNode !== 'dest' && p.currentNode !== 'LOST');

    if (!active || active.currentNode === 'dest' || active.currentNode === 'LOST') return;
    setSelectedPacketId(active.id);

    const nextHop = findNextHopBFS(active.currentNode, 'dest', busyNodes);
    if (!nextHop) {
      soundFX.busy();
      setFeedbackMessage({
        text: 'Barlıq jollar bánt! Keminde bir marshrutizatordı bosatıń.',
        tone: 'warn',
      });
      return;
    }
    handleMovePacket(active.id, nextHop);
  };

  const handleTriggerManualDemoLoss = () => {
    const candidate =
      packets.find(
        (p) =>
          p.id === selectedPacketId &&
          p.currentNode !== 'dest' &&
          p.currentNode !== 'LOST' &&
          p.currentNode !== 'source'
      ) ??
      packets.find(
        (p) => p.currentNode !== 'dest' && p.currentNode !== 'LOST'
      );

    if (!candidate) return;
    triggerPacketLoss(candidate.id, false);
  };

  const handlePlaceInSlot = (seq: number, packetId: string) => {
    soundFX.stamp();
    setAssembledSlots((prev) => {
      const next = { ...prev, [seq]: packetId };
      const allDone = packets.every(
        (p) => p.currentNode === 'dest' && next[p.seq] === p.id
      );
      if (allDone) {
        soundFX.complete();
        addLog('Barlıq paketler tártip boyınsha jıynaldı!', 'success');
      }
      return next;
    });
  };

  const handleAutoAssemble = () => {
    const arrived = packets.filter((p) => p.currentNode === 'dest');
    if (arrived.length === 0) return;
    const nextSlots: Record<number, string> = { ...assembledSlots };
    arrived.forEach((p) => {
      nextSlots[p.seq] = p.id;
    });
    setAssembledSlots(nextSlots);

    const allDone = packets.every(
      (p) => p.currentNode === 'dest' && nextSlots[p.seq] === p.id
    );
    if (allDone) {
      soundFX.complete();
      addLog('Barlıq paketler tártip boyınsha jıynaldı!', 'success');
    } else {
      soundFX.stamp();
    }
  };

  const stageItems = useMemo(
    () => [
      { id: 'SEGMENT' as GameStage, label: '1. Bóliw hám tańbalaw', time: '2 min' },
      { id: 'ROUTE' as GameStage, label: '2. Túrli jol menen jiberiw', time: '4 min' },
      { id: 'LOST_TCP' as GameStage, label: '3. «Joǵalǵan paket» (TCP)', time: '3 min' },
      { id: 'WRAPUP' as GameStage, label: '4. Juwmaqlaw hám talqılaw', time: '3 min' },
    ],
    []
  );

  const allAssembled =
    packets.length > 0 &&
    packets.every((p) => p.currentNode === 'dest' && assembledSlots[p.seq] === p.id);

  const canVisitStage = (target: GameStage): boolean => {
    if (target === 'SEGMENT') return true;
    if (target === 'ROUTE') return packets.every((p) => p.stamped);
    if (target === 'LOST_TCP') return stage === 'LOST_TCP' || stage === 'WRAPUP' || hasTriggeredLossDemo;
    if (target === 'WRAPUP') return allAssembled || stage === 'WRAPUP';
    return false;
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1320px] px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setStage('SEGMENT');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
          >
            Paketler poshtası
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setStage('SEGMENT')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              1-basqısh
            </button>
            <button
              type="button"
              onClick={() => {
                if (canVisitStage('ROUTE')) setStage('ROUTE');
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tarmaq sxeması
            </button>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Qádeler hám roller
            </button>
            <button
              type="button"
              onClick={() => {
                if (allAssembled) setStage('WRAPUP');
                else setGuideOpen(true);
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Talqılaw
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => resetGame()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Jańa oyın</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 mx-auto w-full max-w-[1320px] px-6 py-6 space-y-6">
        {/* Hero / Workspace Stage Stepper Toolbar */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Maǵlıwmatlardıń paketlerge bóliniwi hám marshrutlaw oyını
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Source Host (1-parta) → Marshrutizatorlar (2–7-partalar) → Destination Host (10-parta)
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              <span>Sabaq qollanbası</span>
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Sesti qosıw' : 'Sesti óshiriw'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              )}
              <span>{muted ? 'Sessiz' : 'Sesli'}</span>
            </button>
          </div>
        </section>

        {/* Interactive Stage Stepper */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 rounded-xl border border-slate-200 bg-white">
          {stageItems.map((item) => {
            const isActive = stage === item.id;
            const enabled = canVisitStage(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={!enabled}
                onClick={() => {
                  if (enabled) setStage(item.id);
                }}
                className={`flex items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 text-left text-xs transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-sky-600 text-white font-semibold shadow-xs'
                    : enabled
                      ? 'text-slate-700 hover:bg-slate-100 font-medium cursor-pointer'
                      : 'text-slate-400 cursor-not-allowed'
                }`}
              >
                <span className="truncate">{item.label}</span>
                <span
                  className={`font-mono-tabular text-[11px] shrink-0 ${
                    isActive ? 'text-sky-100' : 'text-slate-400'
                  }`}
                >
                  {item.time}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Stage View */}
        {stage === 'SEGMENT' && (
          <StageSegment
            messageText={messageText}
            onChangeMessage={(nextText) => resetGame(nextText)}
            packets={packets}
            onUpdateCuts={handleUpdateCuts}
            onStampPacket={handleStampPacket}
            onStampAll={handleStampAll}
            onProceed={handleStartRouting}
          />
        )}

        {(stage === 'ROUTE' || stage === 'LOST_TCP') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <NetworkBoard
                packets={packets}
                selectedPacketId={selectedPacketId}
                onSelectPacket={(id) => setSelectedPacketId(id)}
                busyNodes={busyNodes}
                onToggleBusy={handleToggleBusy}
                onMovePacket={handleMovePacket}
                onLosePacket={(id) => triggerPacketLoss(id, false)}
                onAutoStep={handleAutoStep}
                feedbackMessage={feedbackMessage}
                hasTriggeredLossDemo={hasTriggeredLossDemo}
              />
            </div>

            <div className="lg:col-span-4">
              <DestinationAssembler
                packets={packets}
                selectedPacketId={selectedPacketId}
                onSelectPacket={(id) => setSelectedPacketId(id)}
                assembledSlots={assembledSlots}
                onPlaceInSlot={handlePlaceInSlot}
                onAutoAssemble={handleAutoAssemble}
                onRequestRetransmit={handleRequestRetransmit}
                onTriggerDemoLoss={handleTriggerManualDemoLoss}
                hasTriggeredLossDemo={hasTriggeredLossDemo}
                routeLogs={routeLogs}
                onFinishToWrapUp={() => setStage('WRAPUP')}
              />
            </div>
          </div>
        )}

        {stage === 'WRAPUP' && (
          <StageWrapUp packets={packets} onRestart={() => resetGame()} />
        )}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-10">
        <div className="mx-auto max-w-[1320px] px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>«Paketler poshtası» — Informatika sabaǵı ushın ámeliy tarmaq oyını</span>
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="text-sky-700 hover:underline font-medium cursor-pointer"
          >
            Muǵallim qollanbası hám sabaq qádeleri
          </button>
        </div>
      </footer>

      <LessonGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
