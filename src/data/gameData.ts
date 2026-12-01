import { DiscussionQuestion, NetworkNode, NodeId } from '../types/game';

export const PRESET_MESSAGES: { id: string; label: string; text: string }[] = [
  {
    id: 'msg-1',
    label: '1-mısal (Tiykarǵı)',
    text: 'Informatika sabaǵı bárshege paydalı bolsın!',
  },
  {
    id: 'msg-2',
    label: '2-mısal',
    text: 'Internet maǵlıwmatları kishi paketlerge bólinedi.',
  },
  {
    id: 'msg-3',
    label: '3-mısal',
    text: 'Hár bir paket óz jolı menen mánzilge jetedi.',
  },
];

export const NETWORK_NODES: Record<NodeId, NetworkNode> = {
  source: {
    id: 'source',
    deskLabel: '1-parta',
    roleTitle: 'Jiberiwshi (Source Host)',
    roleType: 'SOURCE',
    x: 115,
    y: 265,
    neighbors: ['r2', 'r4', 'r5'],
  },
  r2: {
    id: 'r2',
    deskLabel: '2-parta',
    roleTitle: 'Marshrutizator A',
    roleType: 'ROUTER',
    x: 345,
    y: 105,
    neighbors: ['source', 'r3', 'r4', 'r6'],
  },
  r4: {
    id: 'r4',
    deskLabel: '4-parta',
    roleTitle: 'Marshrutizator B',
    roleType: 'ROUTER',
    x: 345,
    y: 265,
    neighbors: ['source', 'r2', 'r3', 'r5', 'r6', 'r7'],
  },
  r5: {
    id: 'r5',
    deskLabel: '5-parta',
    roleTitle: 'Marshrutizator C',
    roleType: 'ROUTER',
    x: 345,
    y: 425,
    neighbors: ['source', 'r4', 'r7'],
  },
  r3: {
    id: 'r3',
    deskLabel: '3-parta',
    roleTitle: 'Marshrutizator D',
    roleType: 'ROUTER',
    x: 615,
    y: 105,
    neighbors: ['r2', 'r4', 'r6', 'dest'],
  },
  r6: {
    id: 'r6',
    deskLabel: '6-parta',
    roleTitle: 'Marshrutizator E',
    roleType: 'ROUTER',
    x: 615,
    y: 265,
    neighbors: ['r2', 'r3', 'r4', 'r7', 'dest'],
  },
  r7: {
    id: 'r7',
    deskLabel: '7-parta',
    roleTitle: 'Marshrutizator F',
    roleType: 'ROUTER',
    x: 615,
    y: 425,
    neighbors: ['r4', 'r5', 'r6', 'dest'],
  },
  dest: {
    id: 'dest',
    deskLabel: '10-parta',
    roleTitle: 'Qabıl etiwshi (Destination Host)',
    roleType: 'DESTINATION',
    x: 845,
    y: 265,
    neighbors: ['r3', 'r6', 'r7'],
  },
};

export const NETWORK_EDGES: [NodeId, NodeId][] = [
  ['source', 'r2'],
  ['source', 'r4'],
  ['source', 'r5'],
  ['r2', 'r4'],
  ['r4', 'r5'],
  ['r2', 'r3'],
  ['r2', 'r6'],
  ['r4', 'r3'],
  ['r4', 'r6'],
  ['r4', 'r7'],
  ['r5', 'r7'],
  ['r3', 'r6'],
  ['r6', 'r7'],
  ['r3', 'dest'],
  ['r6', 'dest'],
  ['r7', 'dest'],
];

export const DISCUSSION_QUESTIONS: DiscussionQuestion[] = [
  {
    id: 'q1',
    number: '01',
    question: 'Paketler nege bir jol menen emes, hár qıylı jol menen bardı?',
    options: [
      {
        id: 'q1-a',
        label: 'Bir jol bánt yamasa úzilip qalsa da, paket basqa bos jol arqalı mánzilge jetiwi ushın.',
        isCorrect: true,
      },
      {
        id: 'q1-b',
        label: 'Barlıq marshrutizatorlar tek bir partadan ótiwge májbúr bolǵanı ushın.',
        isCorrect: false,
      },
      {
        id: 'q1-c',
        label: 'Paketler jol adasıp, tosınnan jiberilgeni ushın.',
        isCorrect: false,
      },
    ],
    summary:
      'Tarmaqta marshrutlaw (routing) bir jol júklengen yamasa bánt bolǵanda basqa bos joldı tańlaydı. Sonlıqtan paketler hár qıylı partalar arqalı ótip te mánzilge tez hám isenimli jetip baradı.',
  },
  {
    id: 'q2',
    number: '02',
    question: 'Paketlerdiń tártip nomeri (1/4, 2/4...) bolmasa ne bolar edi?',
    options: [
      {
        id: 'q2-a',
        label: 'Hár qıylı jol menen hár túrli waqıtta kelgen bólekler aralasıp, xabardıń mánisi buzılar edi.',
        isCorrect: true,
      },
      {
        id: 'q2-b',
        label: 'Paketler báribir álipbe tártibinde ózinen-ózi jıynalip qalar edi.',
        isCorrect: false,
      },
      {
        id: 'q2-c',
        label: 'Qabıl etiwshi parta paketlerdi kishi bólekke bóle almas edi.',
        isCorrect: false,
      },
    ],
    summary:
      'Túrli jollar menen kelgen paketler mánzilge hár túrli tártipte jetip keliwi múmkin. Tártip nomeri Qabıl etiwshige segmentlerdi tuwrı izbe-izlikte (1, 2, 3, 4) qaytadan jıynawǵa járdem beredi.',
  },
  {
    id: 'q3',
    number: '03',
    question: 'Paket joǵalıp qalsa, internet (TCP protokolı) onı qalay túzetedi?',
    options: [
      {
        id: 'q3-a',
        label: 'Qabıl etiwshi jetispegen nomerdi anıqlap, jiberiwshiden tek sol paketti qayta jiberiwdi soraydı.',
        isCorrect: true,
      },
      {
        id: 'q3-b',
        label: 'Joǵalǵan paketti taslap ketip, xabardı yarım-jartı oqıp qoya beredi.',
        isCorrect: false,
      },
      {
        id: 'q3-c',
        label: 'Pútkil tarmaqtı óshirip, barlıq partalardı jańadan almastıradı.',
        isCorrect: false,
      },
    ],
    summary:
      'TCP (Transmission Control Protocol) kelgen paketlerdiń nomerlerin tekseredi. Eger 3/4-paket joq bolsa, qabıl etiwshi jiberiwshige xabar beredi hám tek sol jetispegen paket qayta jiberiledi.',
  },
];

export const LESSON_GUIDE = {
  duration: '10–15 minut',
  materials: [
    'Ápiwayı qaǵaz bólekleri (A4 qaǵazdı 4–6 bólekke bólgen stiker yamasa kartochkalar)',
    'Qálemler yamasa markerler (hár toparda 1–2 dana)',
    '2–3 qısqa gáp yamasa sabaqqa baylanıslı xabar',
  ],
  roles: [
    {
      title: 'Jiberiwshi (Source Host)',
      count: '1–2 oqıwshı',
      desc: 'Xabardı kishi bóleklerge bóledi hám hár bir paketke tártip nomeri menen mánzil jazadı.',
    },
    {
      title: 'Marshrutizatorlar (Routers)',
      count: '4–6 oqıwshı',
      desc: 'Klassta hár qıylı partada otıradı; paketlerdi qolınan-qolǵa (kelesi bos partaǵa) jetkeredi.',
    },
    {
      title: 'Qabıl etiwshi (Destination Host)',
      count: '1–2 oqıwshı',
      desc: 'Kelgen paketlerdi tártip nomeri boyınsha dizip, xabardı qayta oqıydı hám joǵalǵanın soraydı.',
    },
  ],
  steps: [
    { time: '2 min', title: '1. Bóliw hám tańbalaw', desc: 'Xabardı 4–5 bólekke bólip, Mánzil, Nomer hám Maǵlıwmat jazıw.' },
    { time: '4 min', title: '2. Túrli jol menen jiberiw', desc: 'Bánt partalardı aylanıp ótip, hár qıylı marshrutizatorlar arqalı jetkeriw.' },
    { time: '3 min', title: '3. «Joǵalǵan paket» jaǵdayı', desc: '1 paketti átaylap shetke alıw hám TCP arqalı qayta sorap alıw.' },
    { time: '3 min', title: '4. Juwmaqlaw', desc: 'Tolıq xabardı oqıw hám 3 tiykarǵı sorawdı klassta talqılaw.' },
  ],
  rules: [
    'Paketlerdi juwırıp emes, tek tártip penen qoldan-qolǵa ótkeriw kerek.',
    'Hár bir pakette tártip nomeri (mısalı, 2/4) hám mánzil (10-parta) anıq jazılıwı shárt.',
  ],
};
