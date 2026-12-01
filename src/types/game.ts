export type GameStage = 'SEGMENT' | 'ROUTE' | 'LOST_TCP' | 'WRAPUP';

export type NodeId = 'source' | 'r2' | 'r3' | 'r4' | 'r5' | 'r6' | 'r7' | 'dest';

export interface NetworkNode {
  id: NodeId;
  deskLabel: string;
  roleTitle: string;
  roleType: 'SOURCE' | 'ROUTER' | 'DESTINATION';
  x: number;
  y: number;
  neighbors: NodeId[];
}

export interface Packet {
  id: string;
  seq: number;
  total: number;
  destination: string;
  payload: string;
  stamped: boolean;
  currentNode: NodeId | 'LOST';
  pathHistory: NodeId[];
  arrivalOrder: number | null;
  isLost: boolean;
  retransmitted: boolean;
  retransmitRequested: boolean;
}

export interface RouteLogEntry {
  id: string;
  time: string;
  text: string;
  tone: 'info' | 'warn' | 'error' | 'success';
}

export interface DiscussionQuestion {
  id: string;
  number: string;
  question: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
  }[];
  summary: string;
}
