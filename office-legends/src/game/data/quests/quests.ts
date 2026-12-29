import type { QuestDef } from '../../core/types';

const list: QuestDef[] = [
  {
    id: 'firstDay',
    title: 'The New Employee',
    type: 'main',
    giver: 'role:reception',
    desc: 'Your first day at the Main Office on Peace Avenue. Meet everyone. Try to remember names.',
    stages: [
      { text: 'Check in at the reception desk.', done: { flag: 'metReception' } },
      { text: 'Find {mentor} on the second floor.', done: { flag: 'metMentor' } },
      {
        text: 'Introduce yourself to {taxLead} in Tax and {auditLead} in Audit.',
        done: { all: [{ flag: 'metTax' }, { flag: 'metAudit' }] },
      },
      { text: 'Report to {managingPartner} in the corner office.', done: { flag: 'metPartner' } },
      {
        text: 'Fetch the 1924 register from the basement archive (stairs on the ground floor, west side).',
        done: { flag: 'ledgerFound' },
      },
    ],
    rewards: { xp: 70, gold: 60, rep: { mainOffice: 5 } },
  },
  {
    id: 'departmentWars',
    title: 'The Department Wars',
    type: 'main',
    giver: 'role:managingPartner',
    desc: 'Records are changing overnight. Tax and Audit each hold half a key, and neither will hand it over.',
    stages: [
      { text: 'Look at the empty desk in the Tax department.', done: { flag: 'sawDesk' } },
      {
        text: 'Get both halves of the sealed-door key from {taxLead} and {auditLead}.',
        done: { all: [{ item: 'taxKey' }, { item: 'auditKey' }] },
      },
      { text: 'Open the sealed door at the east end of the basement archive.', done: { visited: 'office_b2' } },
      { text: 'Find what is erasing the records.', done: { flag: 'registrarDown' } },
    ],
    rewards: { xp: 280, gold: 150, rep: { mainOffice: 10 } },
  },
  {
    id: 'fiveSeals',
    title: 'The Five Seals',
    type: 'main',
    giver: 'role:managingPartner',
    desc: 'The mark on the sealed door is the emblem of an independent credit rating agency across the city.',
    stages: [
      {
        text: 'Visit the Credit Rating Agency: a separate building, south-east past the Blue Sky Tower.',
        done: { visited: 'agency_1f' },
      },
      { text: 'Speak with {agencyHead} on the Agency’s second floor.', done: { flag: 'metAgencyHead' } },
      { text: 'Answer {committeeChair} in the rating committee room.', done: { flag: 'committeeDone' } },
      { text: 'Cross the Tuul bridge and climb to the Zaisan Memorial.', done: { visited: 'ruin_court' } },
      { text: 'Speak with the figure in the court of Nomt.', done: { flag: 'metKeeper' } },
      { text: 'Pass the Halls of Nomt and reach the throne.', done: { visited: 'ruin_throne' } },
      { text: 'Face the Forgotten Khan’s Sentinel.', done: { flag: 'sentinelDown' } },
      { text: 'Decide who will hold the First Seal.', done: { flag: 'sealDecided' } },
    ],
    rewards: { xp: 300, gold: 400 },
  },
  {
    id: 'coffee',
    title: 'The Mystery of the Missing Coffee',
    type: 'side',
    giver: 'role:facilities',
    desc: 'The good coffee has vanished from the kitchen. Suspicion is running high.',
    stages: [
      { text: 'Follow the trail of coffee grounds into the basement archive.', done: { item: 'coffeeTin' } },
      { text: 'Return the tin to {facilities} in the kitchen.', done: { flag: 'coffeeReturned' } },
    ],
    rewards: { xp: 40, gold: 50, items: { coffeePotion: 4 }, rep: { mainOffice: 5 } },
  },
  {
    id: 'printer',
    title: 'The Printer That Never Works',
    type: 'side',
    giver: 'staffA',
    desc: 'It has eaten four reports and, allegedly, a stapler.',
    prereq: { chapter: 2 },
    stages: [
      {
        text: 'Confront the printer on the ground floor. (Recommended: level 5)',
        done: { kills: 'printerGolem', n: 1 },
      },
      { text: 'Tell the office worker it is over.', done: { flag: 'printerTold' } },
    ],
    rewards: { xp: 80, gold: 120, rep: { mainOffice: 8 }, items: { lunchBox: 2 } },
  },
  {
    id: 'merchant',
    title: 'The Lost Merchant of Peace Avenue',
    type: 'side',
    giver: 'merchant',
    desc: 'A merchant’s pack was dragged off into the forest below Bogd Khan Mountain.',
    prereq: { chapter: 2 },
    stages: [
      {
        text: 'Cross the Tuul bridge and search the forest east of Zaisan. (Recommended: level 4)',
        done: { item: 'merchantPack' },
      },
      { text: 'Return the pack to the merchant on Peace Avenue.', done: { flag: 'packReturned' } },
    ],
    rewards: { xp: 90, gold: 180, items: { windCharm: 1 } },
  },
  {
    id: 'invisibleRisk',
    title: 'The Invisible Risk',
    type: 'faction',
    giver: 'role:researcher',
    desc: '{researcher} thinks danger leaves a slope in the numbers. Three readings would prove it.',
    stages: [
      {
        text: 'Take readings at the square’s statue, the Ferris wheel, and the frozen river’s edge west of the bridge.',
        done: { item: 'reading', n: 3 },
      },
      { text: 'Bring the readings to {researcher} in the Agency research room.', done: { flag: 'readingsGiven' } },
    ],
    rewards: { xp: 110, gold: 120, rep: { agency: 15 } },
  },
  {
    id: 'elderTea',
    title: 'Tea for the Elder',
    type: 'side',
    giver: 'elder',
    desc: 'The elder in the northern ger district knows an old story, and has run out of milk tea.',
    stages: [
      { text: 'Bring Suutei Tsai to the elder. The café on Peace Avenue sells it.', done: { flag: 'teaGiven' } },
    ],
    rewards: { xp: 50, items: { emberRing: 1 } },
  },
  {
    id: 'emptyDesk',
    title: 'The Empty Desk',
    type: 'character',
    giver: 'role:mentor',
    desc: '{mentor} cannot stop thinking about the desk by the window. Someone sat there. Someone made that tea.',
    stages: [
      { text: 'Ask at the café on Peace Avenue who used to buy two teas each morning.', done: { flag: 'askedCafe' } },
      { text: 'Return to the empty desk with {mentor}.', done: { flag: 'deskRemembered' } },
    ],
    rewards: { xp: 90, items: { nameplate: 1 }, rel: { 'role:mentor': 12 } },
  },
  {
    id: 'zaisanTreasure',
    title: 'The Hidden Treasure of Zaisan',
    type: 'hidden',
    giver: 'narrator',
    desc: '“Where the great wheel looks at itself in the river, five steps from the lamp, the shy one sleeps.”',
    stages: [{ text: 'Search the riverbank south of the amusement park.', done: { flag: 'chest:zaisanHoard' } }],
    rewards: { xp: 60 },
  },
];

export const QUESTS: Record<string, QuestDef> = Object.fromEntries(list.map((q) => [q.id, q]));
