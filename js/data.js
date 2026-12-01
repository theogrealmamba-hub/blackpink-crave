// BLACKPINK CRAVE — Central Data Register
// Pure Vanilla JavaScript (No frameworks)

window.DEFAULT_CONFIG = {
  hero: {
    songTitle: "GO",
    description: "The new single by BLACKPINK. Stream the track on Spotify and Apple Music, watch the official video, and help reach 500M streams.",
    spotifyUrl: "https://open.spotify.com/artist/41MozSoPIsD1dJM0CLPjZF",
    youtubeUrl: "https://www.youtube.com/@BLACKPINK",
    mediaImage: "assets/go_mood.png",
    goalLabel: "Spotify Goal: 500 Million Streams",
    goalCurrent: 285400000,
    goalTarget: 500000000,
    dailyPace: 4950000
  },
  charts: {
    totalStreams: "18.09 B",
    dailyGain: "+3.88 M",
    monthlyListeners: "62.45 M",
    globalPeak: "#1 Global"
  },
  goalsList: [
    { id: "g1", title: "GO — 500M Spotify Streams", platform: "Spotify", current: 285400000, target: 500000000 },
    { id: "g2", title: "GO — 100M YouTube Views", platform: "YouTube", current: 64200000, target: 100000000 },
    { id: "g3", title: "APT. — 3B Spotify Streams", platform: "Spotify", current: 2724640047, target: 3000000000 },
    { id: "g4", title: "One Of The Girls — 3.5B Streams", platform: "Spotify", current: 2988111402, target: 3500000000 },
    { id: "g5", title: "MONEY — 1.5B Spotify Streams", platform: "Spotify", current: 1452878114, target: 1500000000 }
  ],

  // Full Video Catalog
  videos: [
    {
      id: "v-bp-go",
      youtubeId: "gQlMMD8uX-A",
      title: "BLACKPINK — 'GO' M/V",
      artist: "BLACKPINK",
      category: "Music Video",
      views: 64200000,
      releaseDate: "2026-02-27",
      cover: "https://img.youtube.com/vi/gQlMMD8uX-A/maxresdefault.jpg"
    },
    {
      id: "v-rs-apt",
      youtubeId: "ekr2nIex040",
      title: "ROSÉ & Bruno Mars — APT. (Official Music Video)",
      artist: "ROSÉ",
      category: "Music Video",
      views: 612450000,
      releaseDate: "2024-10-18",
      cover: "https://img.youtube.com/vi/ekr2nIex040/maxresdefault.jpg"
    },
    {
      id: "v-jn-mantra",
      youtubeId: "bB3-CUMERIU",
      title: "JENNIE — Mantra (Official Music Video)",
      artist: "JENNIE",
      category: "Music Video",
      views: 148900000,
      releaseDate: "2024-10-11",
      cover: "https://img.youtube.com/vi/bB3-CUMERIU/maxresdefault.jpg"
    },
    {
      id: "v-ls-rockstar",
      youtubeId: "hbcGx4MGUMg",
      title: "LISA — ROCKSTAR (Official Music Video)",
      artist: "LISA",
      category: "Music Video",
      views: 265400000,
      releaseDate: "2024-06-28",
      cover: "https://img.youtube.com/vi/hbcGx4MGUMg/maxresdefault.jpg"
    },
    {
      id: "v-ls-newwoman",
      youtubeId: "UxXY_hR_wzo",
      title: "LISA — NEW WOMAN feat. Rosalía (Official Music Video)",
      artist: "LISA",
      category: "Music Video",
      views: 135800000,
      releaseDate: "2024-08-16",
      cover: "https://img.youtube.com/vi/UxXY_hR_wzo/maxresdefault.jpg"
    },
    {
      id: "v-js-flower",
      youtubeId: "YudHcBIxlYw",
      title: "JISOO — FLOWER (꽃) M/V",
      artist: "JISOO",
      category: "Music Video",
      views: 524300000,
      releaseDate: "2023-03-31",
      cover: "https://img.youtube.com/vi/YudHcBIxlYw/maxresdefault.jpg"
    },
    {
      id: "v-bp-hyt-dp",
      youtubeId: "ioNng23DkIM",
      title: "BLACKPINK — 'How You Like That' DANCE PERFORMANCE",
      artist: "BLACKPINK",
      category: "Dance Practice",
      views: 2072175319,
      releaseDate: "2020-07-06",
      cover: "https://img.youtube.com/vi/ioNng23DkIM/maxresdefault.jpg"
    },
    {
      id: "v-bp-ddu",
      youtubeId: "IHNzOHi8sJQ",
      title: "BLACKPINK — '뚜두뚜두 (DDU-DU DDU-DU)' M/V",
      artist: "BLACKPINK",
      category: "Music Video",
      views: 2421924645,
      releaseDate: "2018-06-15",
      cover: "https://img.youtube.com/vi/IHNzOHi8sJQ/maxresdefault.jpg"
    },
    {
      id: "v-bp-ktl",
      youtubeId: "2S24-y0Ij3Y",
      title: "BLACKPINK — 'Kill This Love' M/V",
      artist: "BLACKPINK",
      category: "Music Video",
      views: 2255994908,
      releaseDate: "2019-04-05",
      cover: "https://img.youtube.com/vi/2S24-y0Ij3Y/maxresdefault.jpg"
    },
    {
      id: "v-ls-money",
      youtubeId: "dNCWe_6HAM8",
      title: "LISA — 'MONEY' EXCLUSIVE PERFORMANCE VIDEO",
      artist: "LISA",
      category: "Dance Practice",
      views: 1256641675,
      releaseDate: "2021-09-24",
      cover: "https://img.youtube.com/vi/dNCWe_6HAM8/maxresdefault.jpg"
    }
  ]
};

window.getSiteConfig = function() {
  try {
    const saved = localStorage.getItem('bp_site_config');
    if (saved) {
      return Object.assign({}, window.DEFAULT_CONFIG, JSON.parse(saved));
    }
  } catch (e) {
    console.error('Error loading config:', e);
  }
  return window.DEFAULT_CONFIG;
};

window.saveSiteConfig = function(cfg) {
  try {
    localStorage.setItem('bp_site_config', JSON.stringify(cfg));
  } catch (e) {
    console.error('Error saving config:', e);
  }
};

window.BP_DATA = {
  lastSynced: "2026-11-29T12:19:50.494Z",
  youtube: {
    totalViews: 32266963293,
    dailyAvg: 4985569
  },
  era: {
    title: "DEADLINE // GO",
    director: "Rima Yoon",
    releaseDate: "2026-02-27",
    concept: "High-Concept Minimalist Monochrome",
    priorityGoal: {
      song: "GO",
      artist: "BLACKPINK",
      album: "DEADLINE",
      currentStreams: 285400000,
      targetStreams: 500000000,
      dailyGain: 4950000,
      spotifyUrl: "https://open.spotify.com/artist/41MozSoPIsD1dJM0CLPjZF",
      appleUrl: "https://music.apple.com/us/artist/blackpink/1141774019",
      youtubeUrl: "https://www.youtube.com/@BLACKPINK",
      cover: "assets/go_mood.png"
    }
  },

  profiles: {
    "BLACKPINK": {
      name: "BLACKPINK",
      korean: "블랙핑크",
      role: "Group",
      followers: 51200000,
      totalStreams: 18093776213,
      dailyGain: 3884675,
      monthlyListeners: 62450000,
      spotifyUrl: "https://open.spotify.com/artist/41MozSoPIsD1dJM0CLPjZF",
      cover: "assets/go_mood.png"
    },
    "JENNIE": {
      name: "JENNIE",
      korean: "제니",
      role: "Soloist",
      followers: 17223200,
      totalStreams: 9086855640,
      dailyGain: 6942873,
      monthlyListeners: 49900911,
      spotifyUrl: "https://open.spotify.com/artist/250b0Wlc5Vk0CoUsaCY84M",
      cover: "https://img.youtube.com/vi/bB3-CUMERIU/maxresdefault.jpg"
    },
    "ROSÉ": {
      name: "ROSÉ",
      korean: "로제",
      role: "Soloist",
      followers: 18450000,
      totalStreams: 6035599597,
      dailyGain: 2881347,
      monthlyListeners: 42100000,
      spotifyUrl: "https://open.spotify.com/artist/3eVa5w3URK5duf6eyVDbu9",
      cover: "assets/apt_cover.png"
    },
    "LISA": {
      name: "LISA",
      korean: "리사",
      role: "Soloist",
      followers: 20110000,
      totalStreams: 5863166009,
      dailyGain: 4038202,
      monthlyListeners: 32400000,
      spotifyUrl: "https://open.spotify.com/artist/5L1lO4eRHmJ7a0Q6csE5cT",
      cover: "https://img.youtube.com/vi/hbcGx4MGUMg/maxresdefault.jpg"
    },
    "JISOO": {
      name: "JISOO",
      korean: "지수",
      role: "Soloist",
      followers: 8900000,
      totalStreams: 1489237342,
      dailyGain: 1481083,
      monthlyListeners: 14200000,
      spotifyUrl: "https://open.spotify.com/artist/6UZ0ba50XreR4TM8u322gs",
      cover: "https://img.youtube.com/vi/YudHcBIxlYw/maxresdefault.jpg"
    }
  },

  // Full Ranked Kworb Songs Data by Artist
  artistSongs: {
    "BLACKPINK": [
      { rank: 1, title: "How You Like That", album: "THE ALBUM", total: 1308593692, daily: 205847, spotify: "https://open.spotify.com/track/4SFk0UjgHPhJvOISe1nVmB" },
      { rank: 2, title: "Kill This Love", album: "KILL THIS LOVE", total: 1089629479, daily: 152096, spotify: "https://open.spotify.com/track/15GeZAsj9ndmqljf0NDjUt" },
      { rank: 3, title: "Pink Venom", album: "BORN PINK", total: 1051647248, daily: 200275, spotify: "https://open.spotify.com/track/0skYUMRLCuV15iioiq5hnW" },
      { rank: 4, title: "Shut Down", album: "BORN PINK", total: 925795641, daily: 177374, spotify: "https://open.spotify.com/track/7vPpF6F1a0LwF6854j3JkP" },
      { rank: 5, title: "DDU-DU DDU-DU", album: "SQUARE UP", total: 903916577, daily: 171012, spotify: "https://open.spotify.com/track/7kW64Rk8n02t2iP8aM54wG" },
      { rank: 6, title: "As If It's Your Last", album: "Single", total: 834136292, daily: 245625, spotify: "https://open.spotify.com/track/4iP8aM54wG7kW64Rk8n02t" },
      { rank: 7, title: "Kiss And Make Up (feat. Dua Lipa)", album: "Dua Lipa (Complete)", total: 792049725, daily: 126394, spotify: "https://open.spotify.com/track/7kW64Rk8n02t2iP8aM54wG" },
      { rank: 8, title: "Lovesick Girls", album: "THE ALBUM", total: 776781783, daily: 156165, spotify: "https://open.spotify.com/track/4WsJoKquXk8yM8g72d8K8b" },
      { rank: 9, title: "BOOMBAYAH", album: "SQUARE ONE", total: 741870944, daily: 178616, spotify: "https://open.spotify.com/track/0skYUMRLCuV15iioiq5hnW" },
      { rank: 10, title: "JUMP", album: "DEADLINE", total: 730528025, daily: 484386, spotify: "https://open.spotify.com/artist/41MozSoPIsD1dJM0CLPjZF" },
      { rank: 11, title: "GO", album: "DEADLINE", total: 285400000, daily: 4950000, spotify: "https://open.spotify.com/artist/41MozSoPIsD1dJM0CLPjZF" }
    ],

    "JENNIE": [
      { rank: 1, title: "One Of The Girls (with The Weeknd, Lily-Rose Depp)", album: "The Idol Vol. 1", total: 2988111402, daily: 1866060, spotify: "https://open.spotify.com/track/7CyPwkp0oE8Ro9Dd5CUDjW" },
      { rank: 2, title: "SOLO", album: "SOLO", total: 809186264, daily: 131188, spotify: "https://open.spotify.com/track/01nhKzM9U53hWv5P3e5v3w" },
      { rank: 3, title: "Mantra", album: "Single", total: 400000000, daily: 2414285, spotify: "https://open.spotify.com/track/6Vp288b2f90113146435" },
      { rank: 4, title: "You & Me", album: "Single", total: 362555981, daily: 86493, spotify: "https://open.spotify.com/track/0skYUMRLCuV15iioiq5hnW" },
      { rank: 5, title: "SPOT! (feat. JENNIE)", album: "SPOT!", total: 316488413, daily: 118528, spotify: "https://open.spotify.com/track/0skYUMRLCuV15iioiq5hnW" },
      { rank: 6, title: "Love Hangover (feat. Dominic Fike)", album: "Ruby", total: 256885931, daily: 107631, spotify: "https://open.spotify.com/artist/250b0Wlc5Vk0CoUsaCY84M" },
      { rank: 7, title: "Handlebars (feat. Dua Lipa)", album: "Ruby", total: 237461449, daily: 136308, spotify: "https://open.spotify.com/artist/250b0Wlc5Vk0CoUsaCY84M" },
      { rank: 8, title: "ZEN", album: "Ruby", total: 120990456, daily: 93841, spotify: "https://open.spotify.com/artist/250b0Wlc5Vk0CoUsaCY84M" }
    ],

    "ROSÉ": [
      { rank: 1, title: "APT. (with Bruno Mars)", album: "rosie", total: 2724640047, daily: 1195070, spotify: "https://open.spotify.com/track/5v61361840134015610" },
      { rank: 2, title: "On The Ground", album: "-R-", total: 441852910, daily: 120540, spotify: "https://open.spotify.com/track/27Nd58b9f90113146435" },
      { rank: 3, title: "Gone", album: "-R-", total: 365124800, daily: 95430, spotify: "https://open.spotify.com/track/0skYUMRLCuV15iioiq5hnW" },
      { rank: 4, title: "toxic till the end", album: "rosie", total: 185400000, daily: 350200, spotify: "https://open.spotify.com/track/5v61361840134015610" },
      { rank: 5, title: "number one girl", album: "rosie", total: 142300000, daily: 280100, spotify: "https://open.spotify.com/track/5v61361840134015610" }
    ],

    "LISA": [
      { rank: 1, title: "MONEY", album: "LALISA", total: 1452878114, daily: 211330, spotify: "https://open.spotify.com/track/7iDa6hUg2VgELnkxgAO0yk" },
      { rank: 2, title: "LALISA", album: "LALISA", total: 455200000, daily: 85400, spotify: "https://open.spotify.com/track/7iDa6hUg2VgELnkxgAO0yk" },
      { rank: 3, title: "ROCKSTAR", album: "ALTER EGO", total: 350000000, daily: 550000, spotify: "https://open.spotify.com/track/123471982" },
      { rank: 4, title: "SG (with DJ Snake, Ozuna, Megan)", album: "SG", total: 338400000, daily: 62100, spotify: "https://open.spotify.com/track/7iDa6hUg2VgELnkxgAO0yk" },
      { rank: 5, title: "New Woman (feat. Rosalía)", album: "ALTER EGO", total: 280000000, daily: 420000, spotify: "https://open.spotify.com/track/123471982" },
      { rank: 6, title: "Moonlit Floor", album: "ALTER EGO", total: 210000000, daily: 390000, spotify: "https://open.spotify.com/track/123471982" }
    ],

    "JISOO": [
      { rank: 1, title: "FLOWER", album: "ME", total: 645404773, daily: 110521, spotify: "https://open.spotify.com/track/0hquQWY3fkvi6uU6Yy6EX9" },
      { rank: 2, title: "All Eyes On Me", album: "ME", total: 145200000, daily: 35400, spotify: "https://open.spotify.com/track/0hquQWY3fkvi6uU6Yy6EX9" },
      { rank: 3, title: "Earthquake", album: "Single", total: 85000000, daily: 210000, spotify: "https://open.spotify.com/track/0hquQWY3fkvi6uU6Yy6EX9" }
    ]
  },

  // Discography register
  tracks: [
    {
      id: "bp-go",
      title: "GO",
      artist: "BLACKPINK",
      album: "DEADLINE",
      totalStreams: 285400000,
      dailyGain: 4950000,
      targetStreams: 500000000,
      releaseDate: "2026-02-27",
      cover: "assets/go_mood.png",
      spotify: "https://open.spotify.com/artist/41MozSoPIsD1dJM0CLPjZF",
      youtube: "https://www.youtube.com/@BLACKPINK",
      apple: "https://music.apple.com/us/artist/blackpink/1141774019"
    },
    {
      id: "rs-apt",
      title: "APT.",
      artist: "ROSÉ",
      album: "rosie",
      totalStreams: 2724640047,
      dailyGain: 1195070,
      targetStreams: 3000000000,
      releaseDate: "2024-10-18",
      cover: "assets/apt_cover.png",
      spotify: "https://open.spotify.com/track/5v61361840134015610",
      youtube: "https://www.youtube.com/watch?v=ekr2nIex040",
      apple: "https://music.apple.com/us/album/apt/1774901509"
    },
    {
      id: "jn-mantra",
      title: "Mantra",
      artist: "JENNIE",
      album: "Mantra (Single)",
      totalStreams: 400000000,
      dailyGain: 2414285,
      targetStreams: 500000000,
      releaseDate: "2024-10-11",
      cover: "https://img.youtube.com/vi/bB3-CUMERIU/hqdefault.jpg",
      spotify: "https://open.spotify.com/track/6Vp288b2f90113146435",
      youtube: "https://www.youtube.com/watch?v=bB3-CUMERIU",
      apple: "https://music.apple.com/us/album/mantra-single/1771960249"
    },
    {
      id: "ls-rockstar",
      title: "ROCKSTAR",
      artist: "LISA",
      album: "ALTER EGO",
      totalStreams: 350000000,
      dailyGain: 550000,
      targetStreams: 500000000,
      releaseDate: "2024-06-28",
      cover: "https://img.youtube.com/vi/hbcGx4MGUMg/hqdefault.jpg",
      spotify: "https://open.spotify.com/track/123471982",
      youtube: "https://www.youtube.com/watch?v=hbcGx4MGUMg",
      apple: "https://music.apple.com/us/album/rockstar-single/1753901249"
    },
    {
      id: "js-flower",
      title: "FLOWER",
      artist: "JISOO",
      album: "ME",
      totalStreams: 645404773,
      dailyGain: 110521,
      targetStreams: 700000000,
      releaseDate: "2023-03-31",
      cover: "https://img.youtube.com/vi/YudHcBIxlYw/hqdefault.jpg",
      spotify: "https://open.spotify.com/track/0hquQWY3fkvi6uU6Yy6EX9",
      youtube: "https://www.youtube.com/watch?v=YudHcBIxlYw",
      apple: "https://music.apple.com/us/album/flower/1677335607"
    }
  ],

  // Full Video Catalog
  videos: [
    {
      id: "v-bp-go",
      youtubeId: "gQlMMD8uX-A",
      title: "BLACKPINK — 'GO' M/V",
      artist: "BLACKPINK",
      category: "Music Video",
      views: 64200000,
      releaseDate: "2026-02-27",
      cover: "https://img.youtube.com/vi/gQlMMD8uX-A/maxresdefault.jpg"
    },
    {
      id: "v-rs-apt",
      youtubeId: "ekr2nIex040",
      title: "ROSÉ & Bruno Mars — APT. (Official Music Video)",
      artist: "ROSÉ",
      category: "Music Video",
      views: 612450000,
      releaseDate: "2024-10-18",
      cover: "https://img.youtube.com/vi/ekr2nIex040/maxresdefault.jpg"
    },
    {
      id: "v-jn-mantra",
      youtubeId: "bB3-CUMERIU",
      title: "JENNIE — Mantra (Official Music Video)",
      artist: "JENNIE",
      category: "Music Video",
      views: 148900000,
      releaseDate: "2024-10-11",
      cover: "https://img.youtube.com/vi/bB3-CUMERIU/maxresdefault.jpg"
    },
    {
      id: "v-ls-rockstar",
      youtubeId: "hbcGx4MGUMg",
      title: "LISA — ROCKSTAR (Official Music Video)",
      artist: "LISA",
      category: "Music Video",
      views: 265400000,
      releaseDate: "2024-06-28",
      cover: "https://img.youtube.com/vi/hbcGx4MGUMg/maxresdefault.jpg"
    },
    {
      id: "v-ls-newwoman",
      youtubeId: "UxXY_hR_wzo",
      title: "LISA — NEW WOMAN feat. Rosalía (Official Music Video)",
      artist: "LISA",
      category: "Music Video",
      views: 135800000,
      releaseDate: "2024-08-16",
      cover: "https://img.youtube.com/vi/UxXY_hR_wzo/maxresdefault.jpg"
    },
    {
      id: "v-js-flower",
      youtubeId: "YudHcBIxlYw",
      title: "JISOO — FLOWER (꽃) M/V",
      artist: "JISOO",
      category: "Music Video",
      views: 524300000,
      releaseDate: "2023-03-31",
      cover: "https://img.youtube.com/vi/YudHcBIxlYw/maxresdefault.jpg"
    },
    {
      id: "v-bp-hyt-dp",
      youtubeId: "ioNng23DkIM",
      title: "BLACKPINK — 'How You Like That' DANCE PERFORMANCE",
      artist: "BLACKPINK",
      category: "Dance Practice",
      views: 2072175319,
      releaseDate: "2020-07-06",
      cover: "https://img.youtube.com/vi/ioNng23DkIM/maxresdefault.jpg"
    },
    {
      id: "v-bp-ddu",
      youtubeId: "IHNzOHi8sJQ",
      title: "BLACKPINK — '뚜두뚜두 (DDU-DU DDU-DU)' M/V",
      artist: "BLACKPINK",
      category: "Music Video",
      views: 2421924645,
      releaseDate: "2018-06-15",
      cover: "https://img.youtube.com/vi/IHNzOHi8sJQ/maxresdefault.jpg"
    },
    {
      id: "v-bp-ktl",
      youtubeId: "2S24-y0Ij3Y",
      title: "BLACKPINK — 'Kill This Love' M/V",
      artist: "BLACKPINK",
      category: "Music Video",
      views: 2255994908,
      releaseDate: "2019-04-05",
      cover: "https://img.youtube.com/vi/2S24-y0Ij3Y/maxresdefault.jpg"
    },
    {
      id: "v-ls-money",
      youtubeId: "dNCWe_6HAM8",
      title: "LISA — 'MONEY' EXCLUSIVE PERFORMANCE VIDEO",
      artist: "LISA",
      category: "Dance Practice",
      views: 1256641675,
      releaseDate: "2021-09-24",
      cover: "https://img.youtube.com/vi/dNCWe_6HAM8/maxresdefault.jpg"
    }
  ]
};
