import type { Step } from '../../core/types';

const M = 'role:mentor';
const P = 'role:managingPartner';
const T = 'role:taxLead';
const A = 'role:auditLead';
const F = 'role:fieldAuditor';
const H = 'role:agencyHead';
const N = 'role:analyst';
const C = 'role:committeeChair';
const R = 'role:researcher';

const ending = (id: string, steps: Step[]): Step[] => [
  { flag: 'sealDecided' },
  { flag: 'sealWith', to: id },
  ...steps,
  { season: 'spring' },
  { narrate: 'Weeks pass. The ice on the Tuul groans, cracks, and lets go. The first cranes come back.' },
  {
    narrate:
      'On the second floor, by the window, someone has set a nameplate on the empty desk. It is blank except for a single letter, faint as breath on glass.',
  },
  { say: M, text: 'That wasn’t there yesterday. ...One seal. One letter. Four to go.' },
  { ending: id },
  { checkpoint: true },
];

/** Main story, told by role. Changing data/employees/casting.json changes who speaks. */
export const SCRIPTS: Record<string, Step[]> = {
  prologue: [
    { fx: 'dark' },
    { music: 'story' },
    { narrate: 'Before the city there was a kingdom that wrote everything down.' },
    { narrate: 'Every birth. Every debt. Every star. They believed that what was recorded could not be lost.' },
    { narrate: 'Then, one evening, someone closed the book.' },
    { chapter: 1, title: 'The New Employee', sub: 'Ulaanbaatar, autumn' },
    { fx: 'light' },
    { music: 'city' },
    {
      narrate:
        'Peace Avenue, 8:41 in the morning. The larches on Bogd Khan have gone gold, and your shoes are too new.',
    },
    { quest: 'firstDay' },
    {
      narrate:
        'The Main Office is right in front of you. [Move: arrows / WASD — Talk, examine: E or Enter — Run: Shift — Menu: Esc]',
    },
  ],

  // ---- Chapter 1 -----------------------------------------------------------------------------------------------
  reception: [
    {
      if: { not: { flag: 'metReception' } },
      then: [
        {
          say: 'role:reception',
          text: 'Good morning! You must be {hero}. You’re early. That’s either very good or very worrying.',
        },
        {
          say: 'role:reception',
          text: 'Here’s your lanyard. {mentor} will look after you: second floor, stairs on the east side.',
        },
        { flag: 'metReception' },
        { give: 'lanyard' },
        {
          say: 'role:reception',
          text: 'Oh, and if you hear scratching under the floor, that’s the old building settling. Probably.',
        },
      ],
      else: [
        {
          if: { flag: 'sealDecided' },
          then: [
            {
              say: 'role:reception',
              text: 'The visitor log has been behaving itself. I check every hour. I don’t know why I still check every hour.',
            },
          ],
          else: [
            {
              if: { chapter: 3 },
              then: [
                {
                  say: 'role:reception',
                  text: 'Wrap up warm, {hero}. The Agency is south-east, past the big blue glass tower. Cross at the lights!',
                },
              ],
              else: [
                {
                  if: { chapter: 2 },
                  then: [
                    {
                      say: 'role:reception',
                      text: 'The visitor log? It’s on the stand by the door. Look all you like. It gives me the shivers.',
                    },
                  ],
                  else: [
                    {
                      say: 'role:reception',
                      text: 'East stairs go up. West stairs go down to the archive. Nobody goes down to the archive.',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  mentor: [
    {
      if: { not: { flag: 'metReception' } },
      then: [{ say: M, text: 'Hello! Did you check in downstairs? {reception} worries if you don’t.' }],
      else: [
        {
          if: { not: { flag: 'metMentor' } },
          then: [
            {
              say: M,
              text: 'You’re {hero}! I’m {mentor}. I’ll be your guide, your translator, and, on bad days, your lunch.',
            },
            {
              ask: 'How are you feeling?',
              who: M,
              options: [
                {
                  text: 'Ready for anything.',
                  then: [
                    { say: M, text: 'Dangerous thing to say in this building. I like it.' },
                    { rel: M, by: 3 },
                  ],
                },
                {
                  text: 'Terrified, honestly.',
                  then: [
                    { say: M, text: 'Good. The ones who aren’t terrified don’t read the instructions.' },
                    { rel: M, by: 5 },
                  ],
                },
                {
                  text: 'Where is the coffee?',
                  then: [
                    { say: M, text: 'Ah. A professional. Ground floor kitchen. We’ve had... an incident.' },
                    { rel: M, by: 4 },
                  ],
                },
              ],
            },
            { flag: 'metMentor' },
            {
              say: M,
              text: 'Go and say hello to {taxLead} in Tax, that’s the west room, and {auditLead} in Audit, on the east. Don’t take sides. They will ask you to take sides.',
            },
          ],
          else: [
            {
              say: M,
              text: 'Tax is west, Audit is east, and {managingPartner} is in the corner office up north. You’re doing fine.',
            },
          ],
        },
      ],
    },
  ],
  taxLead: [
    {
      if: { not: { flag: 'metMentor' } },
      then: [{ say: T, text: 'One moment, I’m between two very small numbers.' }],
      else: [
        {
          if: { not: { flag: 'metTax' } },
          then: [
            {
              say: T,
              text: 'The new one. Welcome. I’ll give you the only rule that matters: everything that passes from one hand to another leaves a trace.',
            },
            {
              say: T,
              text: 'Find the trace and you find the truth. {auditLead} will tell you something similar, only louder.',
            },
            { flag: 'metTax' },
          ],
          else: [{ run: 'taxLeadLater' }],
        },
      ],
    },
  ],
  taxLeadLater: [
    {
      if: { flag: 'sealDecided' },
      then: [{ say: T, text: 'I’ve started writing certain things down twice. Once for the file. Once for myself.' }],
      else: [
        {
          if: { item: 'taxKey' },
          then: [
            {
              say: T,
              text: 'You have my half of the key. Bring yourself back as well, please. In one piece and one name.',
            },
          ],
          else: [
            {
              if: { all: [{ quest: 'departmentWars', status: 'active' }, { flag: 'sawDesk' }] },
              then: [
                {
                  if: { item: 'stampedPage', n: 3 },
                  then: [
                    {
                      say: T,
                      text: 'Three pages of the old floor register. And look: the same line is missing from every one. Cut out so cleanly that the page forgot it was cut.',
                    },
                    {
                      say: T,
                      text: 'I accused Audit of sloppy filing yesterday. In front of people. I’ll have to do something about that.',
                    },
                    { take: 'stampedPage', n: 3 },
                    { give: 'taxKey' },
                    { rel: T, by: 8 },
                    { say: T, text: 'My half of the key. The door it opens is older than this building.' },
                  ],
                  else: [
                    { say: T, text: 'You want my half of the old key? Audit already asked. Audit was rude.' },
                    {
                      say: T,
                      text: 'Bring me evidence. The old floor register was split up years ago: one stamped page by the ground-floor copier, one on the kitchen noticeboard, one in the records room up here.',
                    },
                    { flag: 'pagesOn' },
                  ],
                },
              ],
              else: [{ say: T, text: 'Mind the stack on the left. It’s load-bearing.' }],
            },
          ],
        },
      ],
    },
  ],
  auditLead: [
    {
      if: { not: { flag: 'metMentor' } },
      then: [{ say: A, text: 'Badge? ...Hm. Come back when somebody has shown you around.' }],
      else: [
        {
          if: { not: { flag: 'metAudit' } },
          then: [
            {
              say: A,
              text: '{hero}. Yes. I read your file. Twice. The second time it was the same, which is rarer than you’d think lately.',
            },
            { say: A, text: 'My rule: don’t trust what a record says. Trust what it can’t explain.' },
            { flag: 'metAudit' },
          ],
          else: [{ run: 'auditLeadLater' }],
        },
      ],
    },
  ],
  auditLeadLater: [
    {
      if: { flag: 'sealDecided' },
      then: [
        {
          say: A,
          text: 'I’ve asked for the sealed door to be guarded day and night. {taxLead} brought the guards tea. We are, it appears, on speaking terms.',
        },
      ],
      else: [
        {
          if: { item: 'auditKey' },
          then: [{ say: A, text: 'Go through the sealed door ready for a fight. Heal first. Then heal again.' }],
          else: [
            {
              if: { all: [{ quest: 'departmentWars', status: 'active' }, { flag: 'sawDesk' }] },
              then: [
                {
                  if: { all: [{ flag: 'clueLog' }, { flag: 'cluePhoto' }, { flag: 'clueMug' }] },
                  then: [
                    {
                      say: A,
                      text: 'You’ve seen the visitor log, the team photograph, and the mug. So. Three objects. What do they have in common?',
                    },
                    {
                      ask: 'What connects the log, the photograph and the mug?',
                      options: [
                        {
                          text: 'One person forged all three.',
                          then: [{ say: A, text: 'Forgery adds. Nothing here was added. Look again, and come back.' }],
                        },
                        {
                          text: 'Each has a gap exactly one person wide.',
                          then: [
                            {
                              say: A,
                              text: '...Yes. A signature with no ink. A space between two shoulders. A cup nobody will claim, still warm.',
                            },
                            {
                              say: A,
                              text: 'Someone worked here, {hero}. On my floor. And I can’t tell you their name. I have never in my life been so angry at a piece of paper.',
                            },
                            { give: 'auditKey' },
                            { rel: A, by: 8 },
                            {
                              say: F,
                              text: 'Then I’m going too. I’ve stood next to that gap in the photo for a year and never noticed.',
                            },
                            { recruit: F },
                            {
                              say: A,
                              text: '{fieldAuditor} hits things from a great height. I’ve stopped asking for the paperwork. Take the half-key, and take care.',
                            },
                          ],
                        },
                        {
                          text: 'They’re all from last Tuesday.',
                          then: [{ say: A, text: 'So is my sandwich. Look again.' }],
                        },
                      ],
                    },
                  ],
                  else: [
                    {
                      say: A,
                      text: 'My half of the key? No. Not to someone who can’t tell me what they’re looking for.',
                    },
                    {
                      say: A,
                      text: 'Look at three things: the visitor log at reception, the team photograph in this corridor, and the mug on that empty desk. Then tell me what they share.',
                    },
                  ],
                },
              ],
              else: [{ say: A, text: 'If you find something odd, write down the time. If the time is odd, find me.' }],
            },
          ],
        },
      ],
    },
  ],
  fieldAuditor: [
    {
      if: { chapter: 2 },
      then: [
        {
          say: F,
          text: 'Everybody’s shouting about files. Me, I’d rather go and hit whatever’s doing it. Convince {auditLead} and I’m in.',
        },
      ],
      else: [
        {
          say: F,
          text: 'New? {fieldAuditor}. I do site visits. Mines, towers, the occasional crane. If it’s high up, I’ve counted it.',
        },
      ],
    },
  ],
  partner: [
    {
      if: { not: { all: [{ flag: 'metTax' }, { flag: 'metAudit' }] } },
      then: [{ say: P, text: 'Meet the others first. A firm is its people. The furniture is rented.' }],
      else: [
        {
          if: { not: { flag: 'metPartner' } },
          then: [
            { say: P, text: 'Sit, {hero}. Or stand. Nobody has ever sat in that chair and enjoyed it.' },
            {
              say: P,
              text: 'I have a small errand. This firm keeps a register from 1924. It was here before the firm was. I need it brought up from the archive.',
            },
            {
              say: P,
              text: 'Two people went down to look last month. They both came back and told me there is no basement.',
            },
            {
              ask: 'Two people said there is no basement...?',
              who: P,
              options: [
                {
                  text: 'I’ll go.',
                  then: [
                    { say: P, text: 'Without asking why. Hm. Ask why more often. But thank you.' },
                    { rel: P, by: 3 },
                  ],
                },
                {
                  text: 'Why send the new person?',
                  then: [
                    {
                      say: P,
                      text: 'Because it seems to have trouble with people it already knows. You, it hasn’t read yet.',
                    },
                    { rel: P, by: 5 },
                  ],
                },
              ],
            },
            {
              say: M,
              text: 'You’re not going alone. Nobody goes down there alone. I’ve got a lamp, and first-aid training, and I’m told I’m reassuring.',
            },
            { flag: 'metPartner' },
            { recruit: M },
            {
              say: M,
              text: 'West stairs, ground floor. If you want supplies, {facilities} runs a little cupboard out of the kitchen.',
            },
          ],
          else: [{ run: 'partnerLater' }],
        },
      ],
    },
  ],
  partnerLater: [
    {
      if: { flag: 'sealDecided' },
      then: [
        { say: P, text: 'Four more seals. I had planned to retire. I find I’m no longer interested in things ending.' },
      ],
      else: [
        {
          if: { chapter: 3 },
          then: [
            {
              say: P,
              text: 'The Agency is its own house with its own rules. Go as a guest. {agencyHead} and I were friends once, before we were careful.',
            },
          ],
          else: [
            {
              if: { chapter: 2 },
              then: [
                {
                  say: P,
                  text: 'Tax has half the key. Audit has the other half. I could order them. I would rather they remembered they’re on the same side.',
                },
              ],
              else: [{ say: P, text: 'The register. West stairs. And {hero}, come back knowing your own name.' }],
            },
          ],
        },
      ],
    },
  ],
  tutorial: [
    { say: M, text: 'Mind your head. The lights have been, um. Actually, the lights have never worked.' },
    { fx: 'rumble' },
    {
      narrate: 'Something papery scuttles out from behind the shelves. Then something else, wearing a folder as a hat.',
    },
    {
      say: M,
      text: 'That’s... those aren’t rats. {hero}! Stay by me! Pick an action, pick a target. Defend if you’re hurt, and I’ll patch you up!',
    },
    { battle: 'tutorial' },
    { say: M, text: 'I just threw LIGHT at a FILING GOBLIN. Did you see that? My hands are still warm.' },
    {
      say: M,
      text: 'So there’s magic. In the basement. On a weekday. ...The register should be in the north-east room. Let’s be quick.',
    },
    { heal: true },
    { flag: 'tutorialDone' },
    { checkpoint: true },
  ],
  ledger: [
    {
      if: { flag: 'ledgerFound' },
      then: [{ narrate: 'A bare reading stand. The dust has kept the shape of a book.' }],
      else: [
        {
          narrate:
            'A black book lies open on the stand. No title, no date. As you lean closer, a line of ink surfaces, wet, in your own handwriting:',
        },
        { narrate: '“{hero} came down the stairs with a friend.”' },
        { say: M, text: 'I... did it just...' },
        {
          narrate:
            'A second line rises. “There were ____ at the desks upstairs. There were always ____.” The gap in the ink pulls at your eyes, like a missing step.',
        },
        { fx: 'shake' },
        { fx: 'rumble' },
        {
          narrate:
            'The page turns by itself. For one breath the ceiling is gone. Above you stands another city: white towers, blue banners, a thousand lamps, and every window dark.',
        },
        { fx: 'flash' },
        { give: 'hollowSeal' },
        { flag: 'ledgerFound' },
        { music: 'story' },
        { narrate: 'Then there is only a basement, and a book, and {mentor} gripping your sleeve.' },
        { say: M, text: 'There were... four of us on my team. No. Five. {hero}, why did I just say five?' },
        { warp: 'office_2f', x: 5, y: 4, dir: 'up' },
        { heal: true },
        { say: P, text: 'So it’s awake.' },
        {
          say: P,
          text: 'The people who built this city built it on top of someone else’s. My teacher told me that, and handed me a key to a door I was never to open. I thought it was a metaphor. She was that sort of teacher.',
        },
        { say: P, text: 'Go home. Sleep. Write your name somewhere you’ll find it.' },
        { fx: 'dark' },
        { chapter: 2, title: 'The Department Wars', sub: 'The next morning' },
        { fx: 'light' },
        { music: 'office' },
        { quest: 'departmentWars' },
        {
          narrate:
            'By nine o’clock the whole floor is arguing. Files have changed overnight. Tax blames Audit. Audit blames Tax.',
        },
        {
          say: M,
          text: 'Forget the files. Come and look at this. There’s a desk in the Tax room, by the window. I walk past it every day...',
        },
      ],
    },
  ],

  // ---- Chapter 2 -----------------------------------------------------------------------------------------------
  emptyDesk: [
    {
      if: { not: { chapter: 2 } },
      then: [
        { narrate: 'A tidy desk by the window. A cardigan hangs on the chair. Whoever sits here has stepped away.' },
      ],
      else: [
        {
          if: { not: { flag: 'sawDesk' } },
          then: [
            { narrate: 'An empty desk. No nameplate, no cardigan. A mug of milk tea sits on it, still steaming.' },
            { say: M, text: 'Whose desk is this?' },
            {
              narrate:
                'You ask around. One by one people look at the desk, frown, and begin to talk about something else.',
            },
            {
              say: M,
              text: 'They’re not hiding it. They can’t hold on to it. {hero}, I think the book didn’t just change our files. I think it took someone.',
            },
            { flag: 'sawDesk' },
            { flag: 'clueMug' },
            { music: 'office' },
            {
              say: M,
              text: 'Whatever’s doing this came from under that archive. There’s a sealed door down there and a key in two halves: one with {taxLead}, one with {auditLead}. Of course.',
            },
          ],
          else: [
            {
              if: {
                all: [
                  { quest: 'emptyDesk', status: 'active' },
                  { flag: 'askedCafe' },
                  { inParty: M },
                  { not: { flag: 'deskRemembered' } },
                ],
              },
              then: [
                { narrate: '{mentor} sets down two paper cups. One black, extra strong. One milk tea, too much salt.' },
                {
                  say: M,
                  text: 'You hummed. I remember that you hummed. Off-key, every morning, and I used to pretend it bothered me.',
                },
                {
                  narrate:
                    'For a moment there’s a sound in the room, a few notes, going slightly flat at the end. Then the heating clicks on and it’s gone.',
                },
                {
                  ask: '{mentor} is crying, a little, and smiling.',
                  options: [
                    {
                      text: 'We’ll bring them back.',
                      then: [{ say: M, text: 'Yes. We will. Say it again sometimes, would you?' }],
                    },
                    {
                      text: '(Hum the tune back.)',
                      then: [
                        { say: M, text: '...That’s it. That’s exactly how wrong it was.' },
                        { rel: M, by: 5 },
                      ],
                    },
                  ],
                },
                { flag: 'deskRemembered' },
                {
                  narrate:
                    'Behind the drawer, something had slipped down: a nameplate, worn blank. {mentor} presses it into your hand.',
                },
              ],
              else: [
                {
                  if: { all: [{ chapter: 3 }, { inParty: M }, { quest: 'emptyDesk', status: 'none' }] },
                  then: [
                    {
                      say: M,
                      text: 'I keep coming back here. I buy a tea every morning and I leave it on this desk, and I couldn’t tell you why.',
                    },
                    {
                      say: M,
                      text: 'Two teas. I always ordered two. The café would know, wouldn’t they? Would you ask with me?',
                    },
                    { quest: 'emptyDesk' },
                  ],
                  else: [{ narrate: 'The tea has not gone cold. It’s been days.' }],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  sealedDoor: [
    {
      if: { all: [{ item: 'taxKey' }, { item: 'auditKey' }] },
      then: [
        { narrate: 'You fit the brass half against the iron half. They don’t click. They sigh.' },
        { narrate: 'Carved above the lock: a pen, and a pair of scales, crossed.' },
        { say: M, text: 'The pen could be us, I suppose. Whose are the scales?' },
        { flag: 'doorOpen' },
        { fx: 'rumble' },
        { narrate: 'The door opens on cold air and older stone.' },
      ],
      else: [{ narrate: 'An iron door, far older than the wall around it. One keyhole, cut for a key in two halves.' }],
    },
  ],
  registrar: [
    { music: null },
    {
      narrate:
        'A clerk stands at a tall desk with its back to you, writing. No, unwriting: the pen moves, and the words come up off the page like birds.',
    },
    { say: F, text: 'Oi.' },
    { narrate: 'It turns. Where a face should be, someone has drawn a single, neat, horizontal line.' },
    { narrate: '“Reconciliation is nearly complete. {hero}. One entry. No history. Simple to remove.”' },
    { say: M, text: 'Give them back. The one at the window. GIVE THEM BACK!' },
    { battle: 'registrar' },
    { music: 'story' },
    {
      narrate:
        'The Registrar folds, crease by crease, into a sheet of blank paper. A last whisper comes off it as it burns.',
    },
    { narrate: '“Five signatures hold the book open. We need only one struck out. The scales... already know...”' },
    { flag: 'registrarDown' },
    { fx: 'chime' },
    {
      say: F,
      text: 'Scales. That mark’s on the door. I’ve seen it on a building too. Glass front, south-east of Blue Sky. The rating agency.',
    },
    { warp: 'office_2f', x: 5, y: 4, dir: 'up' },
    { heal: true },
    {
      say: P,
      text: 'Five Seals. So the old story is true. A kingdom called Nomt, that kept the world open by writing it down.',
    },
    {
      ask: 'While you’re out, who should keep the Unwritten Ledger?',
      who: P,
      options: [
        {
          text: 'Let {taxLead} study it.',
          then: [
            { flag: 'ledgerWith', to: 'tax' },
            { rel: T, by: 10 },
            {
              say: T,
              text: 'I’ll trace every line. And take this. It’s been propping up a shelf, but I believe it’s a staff.',
            },
            { give: 'taxStaff' },
          ],
        },
        {
          text: 'Let {auditLead} lock it away.',
          then: [
            { flag: 'ledgerWith', to: 'audit' },
            { rel: A, by: 10 },
            { say: A, text: 'Three locks, two witnesses. In return: this sword. It only cuts what doesn’t add up.' },
            { give: 'auditorSword' },
          ],
        },
        {
          text: 'Have them guard it together.',
          then: [
            { flag: 'ledgerWith', to: 'both' },
            { rel: T, by: 5 },
            { rel: A, by: 5 },
            { rep: 'mainOffice', by: 8 },
            {
              narrate:
                '{taxLead} and {auditLead} look at each other for a long moment. Then {auditLead} pulls out a chair.',
            },
            { give: 'healingPotion', n: 3 },
          ],
        },
      ],
    },
    { fx: 'dark' },
    { season: 'winter' },
    { chapter: 3, title: 'The Five Seals', sub: 'The first snow' },
    { fx: 'light' },
    { music: 'office' },
    { quest: 'fiveSeals' },
    {
      say: P,
      text: 'The Agency is independent. They don’t work for us, and they don’t have to like us. Go and ask, {hero}. Politely.',
    },
  ],

  // ---- Chapter 3 -----------------------------------------------------------------------------------------------
  agencyReception: [
    {
      if: { not: { chapter: 3 } },
      then: [
        {
          say: 'role:agencyReception',
          text: 'Welcome to the Credit Rating Agency. We’re an independent organisation, and visits are by appointment. Lovely lanyard, though.',
        },
      ],
      else: [
        {
          if: { not: { flag: 'metAgencyReception' } },
          then: [
            {
              say: 'role:agencyReception',
              text: 'From the Main Office? Through this snow? {agencyHead} said someone would come. Tuesday, seventy percent likely. It’s Tuesday.',
            },
            { flag: 'metAgencyReception' },
            {
              say: 'role:agencyReception',
              text: 'Stairs to your right. I also run the field desk, if you’re going anywhere unwise.',
            },
          ],
          else: [],
        },
        {
          ask: 'Anything from the field desk?',
          who: 'role:agencyReception',
          options: [
            { text: 'Show me.', then: [{ shop: 'agencyDesk' }] },
            { text: 'No, thank you.', then: [] },
          ],
        },
      ],
    },
  ],
  agencyHead: [
    {
      if: { not: { chapter: 3 } },
      then: [{ say: H, text: 'I’m sorry, have we met? I don’t think we’re scheduled to.' }],
      else: [
        {
          if: { not: { flag: 'metAgencyHead' } },
          then: [
            { say: H, text: '{hero}. Thank you for walking. {managingPartner} would have sent a letter.' },
            {
              say: H,
              text: 'Let me show you something we haven’t published. Eleven months ago we began rating the outlook of the city itself. Not its bonds. The city.',
            },
            {
              say: H,
              text: 'It has been falling every week. No cause, just a slope. We call it the Invisible Risk. We gave it a name so we could sleep.',
            },
            { say: M, text: 'We have a book that writes itself and a person nobody remembers.' },
            {
              say: H,
              text: '...Then you have the cause, and we have the measurement. Neither is much use alone. What will you tell me?',
            },
            {
              ask: 'The Main Office trusted you with this. What do you share?',
              options: [
                {
                  text: 'Everything. Here is what we found.',
                  then: [
                    { flag: 'shared', to: 'all' },
                    { rep: 'agency', by: 18 },
                    { rep: 'mainOffice', by: -4 },
                    {
                      say: H,
                      text: 'You understand that’s not usually how negotiation works. Good. I’m tired of negotiation.',
                    },
                  ],
                },
                {
                  text: 'I’ll share if you do. Line for line.',
                  then: [
                    { flag: 'shared', to: 'fair' },
                    { rep: 'agency', by: 12 },
                    { rep: 'mainOffice', by: 6 },
                    { say: H, text: 'Line for line. Fair. I’d have rated you lower if you’d simply handed it over.' },
                  ],
                },
                {
                  text: 'I can only say that we need the scales.',
                  then: [
                    { flag: 'shared', to: 'little' },
                    { rep: 'mainOffice', by: 10 },
                    { rep: 'agency', by: 2 },
                    {
                      say: H,
                      text: 'So {managingPartner} is still careful. All right. I’ll note what you didn’t say.',
                    },
                  ],
                },
              ],
            },
            { flag: 'metAgencyHead' },
            {
              say: H,
              text: 'Our founders inherited a pair of scales, and one instruction: “When the slope turns, weigh the city from Zaisan.” I can’t send people up there on my word alone. The committee must agree. Next door.',
            },
          ],
          else: [
            {
              if: { flag: 'sealDecided' },
              then: [
                {
                  say: H,
                  text: 'The outlook has moved. One notch, upward. I’ve checked it nine times. I may frame it.',
                },
              ],
              else: [
                {
                  if: { flag: 'committeeDone' },
                  then: [
                    {
                      say: H,
                      text: 'Zaisan: south over the Tuul bridge, then up the steps. The river’s been wrong lately. Don’t linger on the ice.',
                    },
                  ],
                  else: [
                    {
                      say: H,
                      text: '{committeeChair} is waiting in the committee room. The quiet is intentional. Try not to fill it.',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  committee: [
    {
      if: { not: { flag: 'metAgencyHead' } },
      then: [{ say: C, text: 'The committee is not in session.' }],
      else: [
        {
          if: { not: { flag: 'committeeDone' } },
          then: [
            { say: C, text: 'Sit. We ask one question. There’s no correct answer. There are several wrong ones.' },
            {
              ask: 'You believe the city is in danger. You are not certain. Do you warn them?',
              who: C,
              options: [
                {
                  text: 'Yes. They have a right to know.',
                  then: [
                    { flag: 'creed', to: 'warn' },
                    { rep: 'agency', by: 10 },
                    {
                      say: C,
                      text: 'And if you’re wrong, you’ve frightened a million people for nothing. ...I’d have said the same.',
                    },
                  ],
                },
                {
                  text: 'Not until I’m sure. Fear does harm, too.',
                  then: [
                    { flag: 'creed', to: 'wait' },
                    { rep: 'mainOffice', by: 8 },
                    { rep: 'agency', by: 4 },
                    {
                      say: C,
                      text: 'And if you’re right, you’ve let them sleep through it. ...I’d have hesitated the same way.',
                    },
                  ],
                },
                {
                  text: 'I’d warn them, and say how unsure I am.',
                  then: [
                    { flag: 'creed', to: 'honest' },
                    { rep: 'agency', by: 8 },
                    { rep: 'mainOffice', by: 4 },
                    { say: C, text: 'Hm. Most people don’t know there’s a third door.' },
                  ],
                },
              ],
            },
            { flag: 'committeeDone' },
            { say: C, text: 'The committee agrees. Weigh the city.' },
            {
              say: N,
              text: 'I’ll take them up. I’ve logged the wind on Zaisan every day for two years. Something up there breathes in at dusk. It has never breathed out.',
            },
            { recruit: N },
            { say: N, text: '{analyst}. I count things, then I shoot them. In that order. Shall we?' },
          ],
          else: [
            {
              if: { flag: 'sealDecided' },
              then: [
                {
                  say: C,
                  text: 'You came back with an answer. The minutes will say so. The minutes will say very little else.',
                },
              ],
              else: [{ say: C, text: 'Decided is decided. Zaisan.' }],
            },
          ],
        },
      ],
    },
  ],
  analyst: [
    { say: N, text: 'Busy. Wind’s doing something. ...Oh, a visitor. {agencyHead} is upstairs, end of the hall.' },
  ],
  researcher: [
    {
      if: { not: { chapter: 3 } },
      then: [{ say: R, text: 'Please don’t stand on the cable. That’s the future you’re standing on.' }],
      else: [
        {
          if: { quest: 'invisibleRisk', status: 'none' },
          then: [
            { say: R, text: 'You’ve seen it, haven’t you? The slope! Nobody outside this room believes in the slope!' },
            {
              say: R,
              text: 'I need three readings. The statue in the square, the Ferris wheel, and the river’s edge west of the bridge. If they all lean the same way, I can prove it’s pointing at something.',
            },
            { quest: 'invisibleRisk' },
          ],
          else: [
            {
              if: { all: [{ item: 'reading', n: 3 }, { not: { flag: 'readingsGiven' } }] },
              then: [
                { take: 'reading', n: 3 },
                {
                  say: R,
                  text: 'South. South. South! They all lean south, to Zaisan, and they’re leaning harder every hour!',
                },
                {
                  say: R,
                  text: 'I’ve been calling down storms on the roof to calibrate the instruments. Did I say calling down? I meant observing. No. I meant calling down.',
                },
                { flag: 'readingsGiven' },
                { recruit: R },
                {
                  say: R,
                  text: 'I’m coming with you. You’ll want lightning. People always want lightning, eventually.',
                },
              ],
              else: [
                {
                  say: R,
                  text: 'Statue, Ferris wheel, river’s edge west of the bridge. Just stand there and let the numbers fall over.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  zaisanAmbush: [
    { narrate: 'Halfway up the steps, the snow stops falling. It just hangs there, listening.' },
    { say: N, text: 'Dusk. It’s breathing in.' },
    { battle: 'ambush' },
    { say: F, text: 'That thing had the city’s old skyline on its back. Like a coat.' },
    { checkpoint: true },
  ],
  zaisanGate: [
    {
      if: { flag: 'gateOpen' },
      then: [
        {
          ask: 'The air inside the ring ripples like a page.',
          options: [
            { text: 'Step through to Nomt.', then: [{ warp: 'ruin_court', x: 14, y: 12, dir: 'up' }] },
            { text: 'Not yet.', then: [] },
          ],
        },
      ],
      else: [
        {
          if: { flag: 'committeeDone' },
          then: [
            {
              narrate:
                'The memorial’s great ring looks out over all of Ulaanbaatar, lights coming on, smoke going straight up in the cold.',
            },
            { say: N, text: 'Scales in this hand. Ledger lines in yours. Now, weigh it.' },
            { narrate: 'You hold the city’s name in one pan and nothing at all in the other. The nothing is heavier.' },
            { fx: 'rumble' },
            { fx: 'shake' },
            { fx: 'flash' },
            {
              narrate:
                'The space inside the ring turns over like a page. On the other side it is evening, and there are lamps.',
            },
            { flag: 'gateOpen' },
            { heal: true },
            { say: M, text: 'It smells like old books. And snow. {hero}... together?' },
            { warp: 'ruin_court', x: 14, y: 12, dir: 'up' },
            { narrate: 'NOMT. The kingdom beneath the city.' },
          ],
          else: [
            {
              narrate:
                'The Zaisan Memorial: a great ring of painted stone on the hilltop, with the whole city spread out below. It is very quiet inside the ring.',
            },
          ],
        },
      ],
    },
  ],
  keeper: [
    {
      if: { not: { flag: 'metKeeper' } },
      then: [
        { say: 'keeperEcho', text: 'Visitors. Forgive the state of the place. It ended.' },
        {
          say: 'keeperEcho',
          text: 'I was a Keeper. We wrote down the world so that it would stay. My friend there was a Weigher. They judged what was true. We quarrelled constantly. It worked very well.',
        },
        {
          say: 'weigherEcho',
          text: 'It worked until the last year. The Keepers hid a mistake, to protect the people. The Weighers announced it, to protect the people.',
        },
        {
          say: 'keeperEcho',
          text: 'And while we argued about how to say it, something heard us. Something that cannot bear an open book. It is called the Final Closing.',
        },
        {
          say: M,
          text: 'A pen and a pair of scales. That’s us. That’s the two of us, a thousand years later, having the same fight.',
        },
        {
          say: 'weigherEcho',
          text: 'Five Seals still hold the last page open. The first is past the halls, with the Khan’s Sentinel. It will not know you are friends. It no longer knows what friends are.',
        },
        { flag: 'metKeeper' },
        { flag: 'nomtHint' },
        { say: 'keeperEcho', text: 'Read the walls as you go. We wrote everything down, after all.' },
      ],
      else: [],
    },
    {
      ask: 'Rest, or trade with the dead?',
      who: 'keeperEcho',
      options: [
        {
          text: 'Rest here.',
          then: [
            { heal: true },
            { fx: 'chime' },
            { narrate: 'You sleep for what feels like a page. HP and MP restored.' },
            { checkpoint: true },
          ],
        },
        { text: 'Trade.', then: [{ shop: 'echo' }] },
        { text: 'Go on.', then: [] },
      ],
    },
  ],
  weigher: [
    {
      say: 'weigherEcho',
      text: 'You will want to know how it ends. So did we. That was the mistake: wanting it settled.',
    },
    {
      if: { flag: 'sealDecided' },
      then: [
        {
          say: 'weigherEcho',
          text: 'The Stone of Paths has woken, on the west side. It shows what else you might have been.',
        },
      ],
    },
  ],
  classStone: [
    {
      if: { not: { flag: 'sealDecided' } },
      then: [{ narrate: 'A tall stone with six sleeping carvings. It’s waiting for something to be decided.' }],
      else: [
        {
          ask: 'The Stone of Paths offers another life. (You keep your level; skill points are returned to spend again.)',
          options: [
            { text: 'Dark Knight', then: [{ setClass: 'darkKnight' }, { run: 'classDone' }] },
            { text: 'Dragoon', then: [{ setClass: 'dragoon' }, { run: 'classDone' }] },
            { text: 'Ranger', then: [{ setClass: 'ranger' }, { run: 'classDone' }] },
            { text: 'Summoner', then: [{ setClass: 'summoner' }, { run: 'classDone' }] },
            { text: 'Bard', then: [{ setClass: 'bard' }, { run: 'classDone' }] },
            { text: 'Sage', then: [{ setClass: 'sage' }, { run: 'classDone' }] },
            { text: 'I’m content as I am.', then: [] },
          ],
        },
      ],
    },
  ],
  classDone: [
    { fx: 'flash' },
    { fx: 'chime' },
    {
      narrate:
        'The carving opens its eyes, and for a moment they are yours. Your class has changed. Check your equipment and skills.',
    },
  ],
  sentinel: [
    { music: null },
    {
      narrate:
        'The throne is empty. Before it kneels a giant in cracked blue armour, both hands on a glaive, facing the door you just came through.',
    },
    { narrate: '“Halt,” it says, in a voice like a drawer that hasn’t been opened in years. “State... state your...”' },
    { narrate: '“I had a question. I kept it so carefully.”' },
    {
      say: M,
      text: 'It’s forgotten the password. It’s been standing here all this time, and it’s forgotten the password.',
    },
    {
      narrate:
        '“Then no one passes. That much I remember.” It stands. It keeps standing. Runes kindle along the blade.',
    },
    { battle: 'sentinel' },
    { music: 'story' },
    {
      narrate:
        'The Sentinel goes down on one knee. The runes gutter. Under the visor there’s no face, only a warm, unsteady light.',
    },
    { narrate: '“I remember the question. It was: who is it for?”' },
    {
      ask: 'The Sentinel waits. Who is the Seal for?',
      options: [
        {
          text: 'For someone who hummed off-key by a window.',
          then: [
            { rel: M, by: 5 },
            { narrate: '“One person,” says the light. “Yes. It was always for one person at a time.”' },
          ],
        },
        {
          text: 'For everyone down there.',
          then: [{ rel: N, by: 5 }, { narrate: '“All of them,” says the light. “Then hold it with both hands.”' }],
        },
        {
          text: 'I don’t know yet.',
          then: [
            { rel: F, by: 5 },
            { narrate: '“Good,” says the light. “The last one who was certain closed the book.”' },
          ],
        },
      ],
    },
    { give: 'firstSeal' },
    { give: 'guardianMail' },
    { run: 'sentinelGift' },
    { flag: 'sentinelDown' },
    { fx: 'flash' },
    {
      narrate:
        '“I did not hold the door to keep you out,” it says, going. “I held it to keep that in. It has four more doors, and it knows your names now.”',
    },
    { fx: 'rumble' },
    { narrate: 'Far below, something vast turns over a page.' },
    { heal: true },
    { warp: 'ub', x: 29, y: 69, dir: 'up' },
    { run: 'decision' },
  ],
  sentinelGift: [
    {
      if: { any: [{ flag: 'heroClass', is: 'mage' }] },
      then: [{ give: 'weigherRod' }],
      else: [
        { if: { flag: 'heroClass', is: 'rogue' }, then: [{ give: 'dawnFang' }], else: [{ give: 'sentinelGlaive' }] },
      ],
    },
  ],
  decision: [
    {
      narrate:
        'Dawn at Zaisan. Two people stand by the memorial ring, not quite next to each other: {managingPartner}, and {agencyHead}.',
    },
    { say: P, text: 'You’re alive. All of you. I counted twice.' },
    { say: H, text: 'I counted once. I was fairly confident. ...I counted twice.' },
    { say: P, text: 'That Seal has to be kept safe. Quietly, and behind every lock we own, until we understand it.' },
    { say: H, text: 'It has to be measured, in the open. People have a right to know what’s under their own city.' },
    {
      narrate:
        'They both stop. You watch them hear it: a thousand-year-old argument, starting again. Then they look at you.',
    },
    {
      ask: 'Who will hold the First Seal?',
      options: [
        { text: 'The Main Office. Keep it safe.', then: [{ run: 'endCustody' }] },
        { text: 'The Agency. Bring it into the light.', then: [{ run: 'endOpen' }] },
        {
          text: 'Both of you, or neither.',
          if: {
            all: [
              { rep: 'mainOffice', min: 20 },
              { rep: 'agency', min: 20 },
            ],
          },
          then: [{ run: 'endShared' }],
        },
      ],
    },
    { if: { not: { flag: 'sealDecided' } }, then: [{ run: 'decision' }] },
  ],
  endCustody: ending('custody', [
    { rep: 'mainOffice', by: 20 },
    { rep: 'agency', by: -12 },
    { say: P, text: 'Thank you. It will go under three locks tonight.' },
    { say: H, text: 'Then I’ll publish what I can measure without it. You may not enjoy reading it, old friend.' },
    { narrate: 'The Seal goes into the dark, safe and unseen. That was how Nomt kept its mistake, too.' },
    { give: 'executiveArmor' },
  ]),
  endOpen: ending('open', [
    { rep: 'agency', by: 20 },
    { rep: 'mainOffice', by: -12 },
    { say: H, text: 'We’ll post the first reading by Friday. All of it, error bars included.' },
    {
      say: P,
      text: 'And when the whole city knows where it is, so will whatever wants it. I hope I’m the one who’s wrong.',
    },
    { narrate: 'The Seal goes under bright lamps, watched by everyone. That was how Nomt announced its mistake, too.' },
    { give: 'legendaryLedger' },
  ]),
  endShared: ending('shared', [
    { rep: 'agency', by: 12 },
    { rep: 'mainOffice', by: 12 },
    { narrate: 'Nobody speaks. The wind moves the blue ribbons on the ovoo.' },
    { say: P, text: '...One lock, then. Two keys.' },
    { say: H, text: 'And one report, with two signatures. I’ll want an appendix.' },
    { say: P, text: 'You always want an appendix.' },
    { narrate: 'The Seal is warm in your hands. For the first time, it feels like it’s holding on to you as well.' },
    { give: 'legendaryLedger' },
    { give: 'phoenixFeather', n: 2 },
  ]),
};
