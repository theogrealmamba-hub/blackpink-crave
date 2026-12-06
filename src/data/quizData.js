export const QUIZ_LEVELS = [
  { id: 'easy', label: 'Level 1 · Baby BLINK', subtitle: 'Iconic hits, debuts & top MVs', timePerQ: 15, basePoints: 100 },
  { id: 'medium', label: 'Level 2 · Certified BLINK', subtitle: 'B-sides, solo tracks & member trivia', timePerQ: 12, basePoints: 150 },
  { id: 'hard', label: 'Level 3 · Ultimate Stan', subtitle: 'Deep-cut lyrics, obscure facts & mid-song clips', timePerQ: 10, basePoints: 200 }
];

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededShuffle(arr, seedStr) {
  const copy = [...arr];
  let state = hashString(seedStr || String(Math.random()));
  for (let i = copy.length - 1; i > 0; i--) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function shuffleQuestionOptions(question, seedStr) {
  const correctText = question.options[question.answerIndex];
  const shuffledOpts = seededShuffle(question.options, `${seedStr}-${question.id}`);
  return {
    ...question,
    options: shuffledOpts,
    answerIndex: shuffledOpts.indexOf(correctText)
  };
}

export const QUIZ_QUESTIONS = [
  {
    id: 'e1',
    level: 'easy',
    category: 'Lyrics & Songs',
    prompt: 'Which iconic line finishes: "Hit you with that ___"?',
    options: ['DDU-DU DDU-DU', 'Pink Venom', 'Kill This Love', 'Boombayah'],
    answerIndex: 0,
    fact: '"DDU-DU DDU-DU" (2018) was BLACKPINK\'s first song to enter the Billboard Hot 100.'
  },
  {
    id: 'e2',
    level: 'easy',
    category: 'Pinks & Facts',
    prompt: 'On which exact date did BLACKPINK officially debut with "Square One"?',
    options: ['August 8, 2016', 'July 8, 2016', 'August 18, 2016', 'September 8, 2016'],
    answerIndex: 0,
    fact: 'BLACKPINK debuted on August 8, 2016 with "Whistle" and "Boombayah".'
  },
  {
    id: 'e3',
    level: 'easy',
    category: 'Pinks & Facts',
    prompt: 'Who was the FIRST BLACKPINK member to make her solo debut (with "SOLO" in 2018)?',
    options: ['JENNIE', 'ROSÉ', 'LISA', 'JISOO'],
    answerIndex: 0,
    fact: 'Jennie kicked off BLACKPINK\'s solo era in November 2018 with "SOLO".'
  },
  {
    id: 'e4',
    level: 'easy',
    category: 'Lyrics & Songs',
    prompt: 'Which 2016 debut single opens with "BLACKPINK in your area" and "Been a bad girl, I know I am"?',
    options: ['Boombayah', 'Whistle', 'Playing With Fire', 'Stay'],
    answerIndex: 0,
    fact: 'Jennie\'s opening lines in "Boombayah" (2016) introduced BLACKPINK\'s signature tagline.'
  },
  {
    id: 'e5',
    level: 'easy',
    category: 'Pinks & Facts',
    prompt: 'What is the name of JISOO\'s beloved white Maltese dog?',
    options: ['Dalgom', 'Kuma', 'Hank', 'Love'],
    answerIndex: 0,
    fact: 'Jisoo\'s dog Dalgom is one of the most famous pets in K-pop.'
  },
  {
    id: 'e6',
    level: 'easy',
    category: 'Lyrics & Songs',
    prompt: 'Which 2024 ROSÉ hit starts with the Korean party chant "Apateu, apateu"?',
    options: ['APT.', 'toxic till the end', 'number one girl', 'On The Ground'],
    answerIndex: 0,
    fact: 'ROSÉ and Bruno Mars\'s "APT." is inspired by the Korean apartment game.'
  },
  {
    id: 'e7',
    level: 'easy',
    category: 'Pinks & Facts',
    prompt: 'Which country was LISA born in?',
    options: ['Thailand', 'South Korea', 'Australia', 'New Zealand'],
    answerIndex: 0,
    fact: 'Lisa (Lalisa Manobal) was born in Buriram, Thailand.'
  },
  {
    id: 'e8',
    level: 'easy',
    category: 'Music Video',
    prompt: 'In which BLACKPINK MV does JENNIE sit on a giant crystal-studded tank?',
    options: ['DDU-DU DDU-DU', 'Kill This Love', 'How You Like That', 'Lovesick Girls'],
    answerIndex: 0,
    fact: 'Jennie\'s tank scene in "DDU-DU DDU-DU" is one of K-pop\'s most iconic MV shots.'
  },
  {
    id: 'm1',
    level: 'medium',
    category: 'Lyrics & Songs',
    prompt: 'Which underrated "Kill This Love" B-side features the lyric: "I\'ll kick it how I wanna kick it, when I wanna kick it"?',
    options: ['Kick It', 'Don\'t Know What To Do', 'Hope Not', 'See U Later'],
    answerIndex: 0,
    fact: '"Kick It" is track #3 on the 2019 "Kill This Love" EP.'
  },
  {
    id: 'm2',
    level: 'medium',
    category: 'Lyrics & Songs',
    prompt: 'Which "SQUARE UP" B-side features the lyric: "Goodbye baby — Why you wanna go and do that, do that, why?"?',
    options: ['See U Later', 'Really', 'Forever Young', 'Stay'],
    answerIndex: 0,
    fact: '"See U Later" (2018) is one of BLACKPINK\'s sassiest breakup B-sides.'
  },
  {
    id: 'm3',
    level: 'medium',
    category: 'Lyrics & Songs',
    prompt: 'Which track from "BORN PINK" features the lyric: "Everybody tells me to play nice / Everybody judge, but looking twice"?',
    options: ['Tally', 'Yeah Yeah Yeah', 'The Happiest Girl', 'Typa Girl'],
    answerIndex: 0,
    fact: '"Tally" became a massive fan favorite on the BORN PINK World Tour.'
  },
  {
    id: 'm4',
    level: 'medium',
    category: 'Pinks & Facts',
    prompt: 'What is the name of the rescued dog ROSÉ adopted from an animal shelter in 2020?',
    options: ['Hank', 'Kai', 'Leo', 'Dalgom'],
    answerIndex: 0,
    fact: 'Rosé adopted Hank in late 2020 after he was rescued and nursed back to health.'
  },
  {
    id: 'm5',
    level: 'medium',
    category: 'Pinks & Facts',
    prompt: 'Which "BORN PINK" track was co-written by JISOO and ROSÉ?',
    options: ['Yeah Yeah Yeah', 'Tally', 'Hard to Love', 'Ready For Love'],
    answerIndex: 0,
    fact: 'Jisoo and Rosé both received lyric credits on "Yeah Yeah Yeah".'
  },
  {
    id: 'm6',
    level: 'medium',
    category: 'Lyrics & Songs',
    prompt: 'Which classical violin piece is sampled in "Shut Down"?',
    options: ['Paganini — La Campanella', 'Vivaldi — Winter', 'Beethoven — Moonlight Sonata', 'Bach — Air'],
    answerIndex: 0,
    fact: '"Shut Down" samples Niccolò Paganini\'s Violin Concerto No. 2.'
  },
  {
    id: 'm7',
    level: 'medium',
    category: 'Pinks & Facts',
    prompt: 'Which solo song on "BORN PINK" is performed solely by ROSÉ?',
    options: ['Hard to Love', 'The Happiest Girl', 'Tally', 'Love To Hate Me'],
    answerIndex: 0,
    fact: '"Hard to Love" on BORN PINK is a pop-rock solo track sung by Rosé.'
  },
  {
    id: 'm8',
    level: 'medium',
    category: 'Music Video',
    prompt: 'In LISA\'s "LALISA" MV, she wears gold couture designed by which Thai fashion house?',
    options: ['Asava', 'Sretsis', 'Vatanika', 'Milin'],
    answerIndex: 0,
    fact: 'Polpat Asavaprapha (Asava) created Lisa\'s golden Thai couture for "LALISA".'
  },
  {
    id: 'h1',
    level: 'hard',
    category: 'Lyrics & Songs',
    prompt: 'Which acoustic closing ballad on the "Kill This Love" EP translates to "meet someone better than me and be happy, just not enough to forget me"?',
    options: ['Hope Not (아니길)', 'Stay', 'You Never Know', 'The Happiest Girl'],
    answerIndex: 0,
    fact: '"Hope Not" (아니길) is the acoustic closing ballad of the 2019 "Kill This Love" EP.'
  },
  {
    id: 'h2',
    level: 'hard',
    category: 'Lyrics & Songs',
    prompt: 'Which "THE ALBUM" track contains the exact line: "We some bitches you can\'t manage"?',
    options: ['Pretty Savage', 'Crazy Over You', 'Love To Hate Me', 'Typa Girl'],
    answerIndex: 0,
    fact: 'Jennie and Lisa trade verses on "Pretty Savage" from "THE ALBUM" (2020).'
  },
  {
    id: 'h3',
    level: 'hard',
    category: 'Lyrics & Songs',
    prompt: 'Finish this underrated "THE ALBUM" lyric from "Crazy Over You": "I went crazy over you — ___"',
    options: ['Over you, only you', 'Only you can set me free', 'Boy you got me losing sleep', 'Nothing else I\'d rather do'],
    answerIndex: 0,
    fact: '"Crazy Over You" blends trap drums with Balkan-style woodwind riffs.'
  },
  {
    id: 'h4',
    level: 'hard',
    category: 'Lyrics & Songs',
    prompt: 'Which underrated "THE ALBUM" track includes: "Everybody sees what they wanna see, it\'s easier to judge me than to believe"?',
    options: ['You Never Know', 'Love To Hate Me', 'The Happiest Girl', 'Hope Not'],
    answerIndex: 0,
    fact: '"You Never Know" is the emotional closing track of "THE ALBUM" (2020).'
  },
  {
    id: 'h5',
    level: 'hard',
    category: 'Pinks & Facts',
    prompt: 'At the 2010 YG Audition in Thailand, how many applicants competed when LISA became the ONLY person selected?',
    options: ['Over 4,000 applicants', 'Around 700 applicants', 'Around 1,500 applicants', 'Around 10,000 applicants'],
    answerIndex: 0,
    fact: 'Lisa was the sole finalist chosen out of 4,000+ applicants at YG\'s 2010 Thailand audition.'
  },
  {
    id: 'h6',
    level: 'hard',
    category: 'Pinks & Facts',
    prompt: 'Out of roughly how many contestants did ROSÉ finish #1 at the 2012 YG Global Audition in Sydney?',
    options: ['~700 contestants', '~150 contestants', '~2,500 contestants', '~4,000 contestants'],
    answerIndex: 0,
    fact: 'Rosé placed 1st out of around 700 auditionees in Sydney at age 15.'
  },
  {
    id: 'h7',
    level: 'hard',
    category: 'Pinks & Facts',
    prompt: 'Which 2013 YG artist song featured pre-debut JENNIE before BLACKPINK debuted?',
    options: ['Lee Hi — "Special" & Seungri — "GG Be"', '2NE1 — "Missing You" & CL — "MTBD"', 'BIGBANG — "Monster" & Taeyang — "Ringa Linga"', 'WINNER — "Empty" & iKON — "My Type"'],
    answerIndex: 0,
    fact: 'Pre-debut Jennie featured on Lee Hi\'s "Special", Seungri\'s "GG Be", and G-Dragon\'s "Black" in 2013.'
  },
  {
    id: 'h8',
    level: 'hard',
    category: 'Pinks & Facts',
    prompt: 'Which of these is the EXACT 5-cat lineup of LISA\'s "L-family" cats?',
    options: ['Leo, Luca, Lily, Louis, Lego', 'Leo, Loki, Lily, Louis, Lego', 'Leo, Luca, Luna, Louis, Lego', 'Leo, Luca, Lily, Liam, Lego'],
    answerIndex: 0,
    fact: 'Lisa\'s five cats are Leo, Luca, Lily, Louis, and Lego — plus her Doberman dog Love.'
  },
  {
    id: 'h9',
    level: 'hard',
    category: 'Lyrics & Songs',
    prompt: 'Which "SQUARE UP" track includes the Korean/English hook: "If you really, really love me, tell me"?',
    options: ['Really', 'See U Later', 'Forever Young', 'Kick It'],
    answerIndex: 0,
    fact: '"Really" (2018) is an R&B-pop B-side from the "SQUARE UP" mini-album.'
  },
  {
    id: 'h10',
    level: 'hard',
    category: 'Pinks & Facts',
    prompt: 'Which 2023 track from "ME" was JISOO\'s underrated synth-pop B-side released alongside "FLOWER"?',
    options: ['All Eyes On Me', 'Your Love', 'Hugs & Kisses', 'Tears'],
    answerIndex: 0,
    fact: '"All Eyes On Me" was track #2 on Jisoo\'s debut single album "ME" (2023).'
  },
  {
    id: 'h11',
    level: 'hard',
    category: 'Pinks & Facts',
    prompt: 'Which choreographer duo/group co-created the iconic choreography for "DDU-DU DDU-DU" and "Kill This Love"?',
    options: ['Kiel Tutin & Kyle Hanagami', 'Parris Goebel & Brian Friedman', 'Rie Hata & Lia Kim', 'Bada Lee & Monika'],
    answerIndex: 0,
    fact: 'Kiel Tutin and Kyle Hanagami choreographed several of BLACKPINK\'s biggest title tracks.'
  },
  {
    id: 'h12',
    level: 'hard',
    category: 'Lyrics & Songs',
    prompt: 'Which "BORN PINK" song has the lyric: "I\'m the type of girl that make you forget that you got a type"?',
    options: ['Typa Girl', 'Shut Down', 'The Happiest Girl', 'Ready For Love'],
    answerIndex: 0,
    fact: '"Typa Girl" was produced by Bekuh BOOM and Dominsuk for "BORN PINK" (2022).'
  }
];
