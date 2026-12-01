// ==========================================================================
// BLACKPINK CRAVE — World Tour & Festival Map Dataset
// Verified global tour stops and landmark festival stages for BLACKPINK
// and solo members (JISOO, JENNIE, ROSÉ, LISA).
// ==========================================================================

export const TOUR_MAP_STOPS = [
  {
    id: 'stop-seoul',
    city: 'Seoul',
    country: 'South Korea',
    region: 'Asia',
    coords: [126.9780, 37.5665],
    artists: ['group', 'jisoo', 'jennie', 'rose', 'lisa'],
    venue: 'KSPO Dome / Gocheok Sky Dome / Olympic Stadium',
    events: [
      { title: 'BORN PINK World Tour Finale', year: '2023', artist: 'BLACKPINK' },
      { title: 'BORN PINK World Tour Opening', year: '2022', artist: 'BLACKPINK' },
      { title: 'In Your Area World Tour', year: '2018', artist: 'BLACKPINK' }
    ],
    videoKeywords: ['seoul', 'gocheok', 'kspo', 'inkigayo', 'music core', 'm countdown']
  },
  {
    id: 'stop-coachella',
    city: 'Indio (Coachella)',
    country: 'United States',
    region: 'North America',
    coords: [-116.2389, 33.6803],
    artists: ['group', 'jennie', 'lisa'],
    venue: 'Empire Polo Club',
    events: [
      { title: 'Coachella Valley Music & Arts Festival', year: '2025', artist: 'JENNIE & LISA' },
      { title: 'Coachella Headliner (First Korean Act)', year: '2023', artist: 'BLACKPINK' },
      { title: 'Coachella Sahara Stage Debut', year: '2019', artist: 'BLACKPINK' }
    ],
    videoKeywords: ['coachella', 'sahara']
  },
  {
    id: 'stop-london',
    city: 'London',
    country: 'United Kingdom',
    region: 'Europe',
    coords: [-0.1278, 51.5074],
    artists: ['group', 'rose', 'lisa'],
    venue: 'Hyde Park / The O2 Arena / Wembley',
    events: [
      { title: 'BST Hyde Park Headliner (First Korean Group)', year: '2023', artist: 'BLACKPINK' },
      { title: 'BORN PINK World Tour — The O2', year: '2022', artist: 'BLACKPINK' },
      { title: 'BBC Radio 1 Live Lounge', year: '2024', artist: 'ROSÉ' }
    ],
    videoKeywords: ['london', 'hyde park', 'bst', 'live lounge', 'bbc']
  },
  {
    id: 'stop-paris',
    city: 'Paris',
    country: 'France',
    region: 'Europe',
    coords: [2.3522, 48.8566],
    artists: ['group', 'jennie', 'rose', 'lisa'],
    venue: 'Stade de France / Paris La Défense Arena / Accor Arena',
    events: [
      { title: 'Le Gala des Pièces Jaunes', year: '2025', artist: 'ROSÉ & J-HOPE / JENNIE' },
      { title: 'BORN PINK Encore — Stade de France', year: '2023', artist: 'BLACKPINK' },
      { title: 'Le Gala des Pièces Jaunes', year: '2023–2024', artist: 'BLACKPINK & LISA' }
    ],
    videoKeywords: ['paris', 'stade de france', 'pièces jaunes', 'pieces jaunes', 'gala']
  },
  {
    id: 'stop-tokyo',
    city: 'Tokyo',
    country: 'Japan',
    region: 'Asia',
    coords: [139.6503, 35.6762],
    artists: ['group', 'jisoo'],
    venue: 'Tokyo Dome',
    events: [
      { title: 'BORN PINK World Tour — Tokyo Dome', year: '2023', artist: 'BLACKPINK' },
      { title: 'In Your Area Dome Tour', year: '2019', artist: 'BLACKPINK' }
    ],
    videoKeywords: ['tokyo', 'japan', 'jp ver', 'dome']
  },
  {
    id: 'stop-bangkok',
    city: 'Bangkok',
    country: 'Thailand',
    region: 'Asia',
    coords: [100.5018, 13.7563],
    artists: ['group', 'lisa', 'jisoo'],
    venue: 'Rajamangala National Stadium / Supachalasai Stadium',
    events: [
      { title: 'LISA Fan Meetup in Asia — Bangkok', year: '2024', artist: 'LISA' },
      { title: 'BORN PINK Encore — Rajamangala Stadium', year: '2023', artist: 'BLACKPINK' },
      { title: 'In Your Area World Tour', year: '2019', artist: 'BLACKPINK' }
    ],
    videoKeywords: ['bangkok', 'thailand', 'rockstar', 'lisa']
  },
  {
    id: 'stop-la',
    city: 'Los Angeles',
    country: 'United States',
    region: 'North America',
    coords: [-118.2437, 34.0522],
    artists: ['group', 'jennie', 'rose', 'lisa'],
    venue: 'Dodger Stadium / Banc of California Stadium / The Forum',
    events: [
      { title: 'BORN PINK Encore — Dodger Stadium', year: '2023', artist: 'BLACKPINK' },
      { title: 'BORN PINK — Banc of California Stadium', year: '2022', artist: 'BLACKPINK' }
    ],
    videoKeywords: ['los angeles', 'dodger', 'kimmel', 'corden']
  },
  {
    id: 'stop-nyc',
    city: 'New York / NJ',
    country: 'United States',
    region: 'North America',
    coords: [-74.0745, 40.8135],
    artists: ['group', 'rose', 'lisa'],
    venue: 'MetLife Stadium / Central Park / UBS Arena',
    events: [
      { title: 'Global Citizen Festival & MTV VMAs', year: '2024', artist: 'LISA & ROSÉ' },
      { title: 'BORN PINK Encore — MetLife Stadium', year: '2023', artist: 'BLACKPINK' },
      { title: 'The Tonight Show Starring Jimmy Fallon', year: '2024', artist: 'ROSÉ' }
    ],
    videoKeywords: ['new york', 'metlife', 'fallon', 'global citizen', 'vma']
  },
  {
    id: 'stop-singapore',
    city: 'Singapore',
    country: 'Singapore',
    region: 'Asia',
    coords: [103.8198, 1.3521],
    artists: ['group', 'lisa'],
    venue: 'Singapore National Stadium',
    events: [
      { title: 'BORN PINK World Tour', year: '2023', artist: 'BLACKPINK' },
      { title: 'LISA Fan Meetup in Singapore', year: '2024', artist: 'LISA' }
    ],
    videoKeywords: ['singapore']
  },
  {
    id: 'stop-manila',
    city: 'Manila',
    country: 'Philippines',
    region: 'Asia',
    coords: [120.9842, 14.5995],
    artists: ['group', 'jisoo'],
    venue: 'Philippine Arena / Mall of Asia Arena',
    events: [
      { title: 'BORN PINK World Tour — Philippine Arena', year: '2023', artist: 'BLACKPINK' },
      { title: 'In Your Area World Tour', year: '2019', artist: 'BLACKPINK' }
    ],
    videoKeywords: ['manila', 'philippines']
  },
  {
    id: 'stop-jakarta',
    city: 'Jakarta',
    country: 'Indonesia',
    region: 'Asia',
    coords: [106.8456, -6.2088],
    artists: ['group', 'lisa'],
    venue: 'Gelora Bung Karno Main Stadium',
    events: [
      { title: 'BORN PINK World Tour — GBK Stadium', year: '2023', artist: 'BLACKPINK' },
      { title: 'LISA Fan Meetup in Jakarta', year: '2024', artist: 'LISA' }
    ],
    videoKeywords: ['jakarta', 'indonesia']
  },
  {
    id: 'stop-kl',
    city: 'Kuala Lumpur',
    country: 'Malaysia',
    region: 'Asia',
    coords: [101.6869, 3.1390],
    artists: ['group'],
    venue: 'Bukit Jalil National Stadium',
    events: [
      { title: 'BORN PINK World Tour', year: '2023', artist: 'BLACKPINK' }
    ],
    videoKeywords: ['kuala lumpur', 'malaysia']
  },
  {
    id: 'stop-kaohsiung',
    city: 'Kaohsiung',
    country: 'Taiwan',
    region: 'Asia',
    coords: [120.3014, 22.6273],
    artists: ['group', 'lisa'],
    venue: 'Kaohsiung National Stadium',
    events: [
      { title: 'BORN PINK World Tour', year: '2023', artist: 'BLACKPINK' },
      { title: 'LISA Fan Meetup in Kaohsiung', year: '2024', artist: 'LISA' }
    ],
    videoKeywords: ['kaohsiung', 'taiwan']
  },
  {
    id: 'stop-hanoi',
    city: 'Hanoi',
    country: 'Vietnam',
    region: 'Asia',
    coords: [105.8342, 21.0278],
    artists: ['group'],
    venue: 'My Dinh National Stadium',
    events: [
      { title: 'BORN PINK World Tour', year: '2023', artist: 'BLACKPINK' }
    ],
    videoKeywords: ['hanoi', 'vietnam']
  },
  {
    id: 'stop-mexico',
    city: 'Mexico City',
    country: 'Mexico',
    region: 'North America',
    coords: [-99.1332, 19.4326],
    artists: ['group'],
    venue: 'Foro Sol (Estadio GNP Seguros)',
    events: [
      { title: 'BORN PINK World Tour', year: '2023', artist: 'BLACKPINK' }
    ],
    videoKeywords: ['mexico', 'foro sol']
  },
  {
    id: 'stop-abudhabi',
    city: 'Abu Dhabi',
    country: 'United Arab Emirates',
    region: 'Middle East',
    coords: [54.3773, 24.4539],
    artists: ['group'],
    venue: 'Etihad Park, Yas Island',
    events: [
      { title: 'BORN PINK World Tour', year: '2023', artist: 'BLACKPINK' }
    ],
    videoKeywords: ['abu dhabi', 'uae']
  },
  {
    id: 'stop-sydney',
    city: 'Sydney',
    country: 'Australia',
    region: 'Oceania',
    coords: [151.2093, -33.8688],
    artists: ['group'],
    venue: 'Qudos Bank Arena',
    events: [
      { title: 'BORN PINK World Tour', year: '2023', artist: 'BLACKPINK' },
      { title: 'In Your Area World Tour', year: '2019', artist: 'BLACKPINK' }
    ],
    videoKeywords: ['sydney', 'australia']
  },
  {
    id: 'stop-melbourne',
    city: 'Melbourne',
    country: 'Australia',
    region: 'Oceania',
    coords: [144.9631, -37.8136],
    artists: ['group'],
    venue: 'Rod Laver Arena',
    events: [
      { title: 'BORN PINK World Tour', year: '2023', artist: 'BLACKPINK' },
      { title: 'In Your Area World Tour', year: '2019', artist: 'BLACKPINK' }
    ],
    videoKeywords: ['melbourne', 'australia']
  }
];
