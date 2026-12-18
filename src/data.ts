export type CitySlug = 'dubai' | 'singapore' | 'new-york';

export interface CityInfo {
  slug: CitySlug;
  name: string;
  tagline: string;
  headlineLines: [string, string];
  ctaLabel: string;
  dates: string;
  targetIso: string;
  venue: string;
  photo: string;
  photoAlt: string;
  wordmark: string;
  wordmarkWidthClass: string;
  stats: {
    attendees: string;
    companies: string;
    speakers: string;
    exhibitors: string;
    cLevel: string;
  };
  exhibitCopy: string;
  joinCopy: string;
  festivalCopy: string;
  venueAddress: string;
  afterpartyVenue: string;
}

export interface Speaker {
  id: string;
  name: string;
  company: string;
  role: string;
  bio: string;
  initials: string;
  accentHue: string;
  track: string;
  sessionTime: string;
}

export type SessionStage = 'Main Stage' | 'Stage B' | 'Stage C' | 'Break' | 'Outdoor Arena';

export interface AgendaSession {
  id: string;
  day: 1 | 2;
  time: string;
  title: string;
  type: string;
  stage: SessionStage;
  speaker?: string;
  description: string;
}

export interface PartnerLogo {
  name: string;
  url: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  subcaption: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface TicketTier {
  id: string;
  name: string;
  price: number;
  label: string;
  description: string;
  perks: string[];
}

export interface SponsorshipTier {
  id: string;
  name: string;
  deliverables: string;
  investment: string;
}

export interface LegalClause {
  number: string;
  title: string;
  body: string;
}

export const ASSETS = {
  logo: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6899c660f26596018eb590eb_logo.png',
  filmIcon: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6756df8f05088bc3e51c6641_film-icon.svg',
  dots: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/68ca69f62d6dd5105a253ba6_dots.png',
  ctaSpeaker:
    'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/68f0ac83afbc729b54a53f8b_1e40daa83683d171f3d85a41763d9487_CTA%20Card%201.avif',
  ctaSponsor:
    'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/690454b24031b39ab0feeb57_36ef0c4e8f056eed5fad1cc15607ec2f_CTA%20Card%203.avif',
  networking: [
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695cf99117e983c0003494de_networking%20image%201.avif',
      alt: 'Senior crypto founders meeting inside the executive lounge at TOKEN2049',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695cf9917fa66115e3587c59_networking%20image%202.avif',
      alt: 'Institutional investors networking between main stage sessions',
    },
    {
      src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695cf9917c1d2955f6ee91f6_networking%20image%203.avif',
      alt: 'Evening reception bringing together protocols, funds, and exchanges',
    },
  ],
};

export const SOCIAL_LINKS = [
  {
    name: 'X',
    href: 'https://x.com/token2049',
    icon: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6756df8f05088bc3e51c661b_button-socialmedia.svg',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/token2049',
    icon: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6756df8f05088bc3e51c661b_button-socialmedia-1.svg',
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@token2049',
    icon: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6756df8f05088bc3e51c661b_button-socialmedia-2.svg',
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/token2049',
    icon: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6756df8f05088bc3e51c661b_button-socialmedia-3.svg',
  },
  {
    name: 'Telegram',
    href: 'https://t.me/token2049',
    icon: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6756df8f05088bc3e51c661b_button-socialmedia-4.svg',
  },
  {
    name: 'Flickr',
    href: 'https://www.flickr.com/photos/token2049',
    icon: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6756df8f05088bc3e51c661b_button-socialmedia-5.svg',
  },
];

export const CITIES: CityInfo[] = [
  {
    slug: 'dubai',
    name: 'Dubai',
    tagline: 'The Premier Crypto Event',
    headlineLines: ['The Premier', 'Crypto Event'],
    ctaLabel: 'Join us in Dubai',
    dates: '21–22 April 2027',
    targetIso: '2027-04-21T09:00:00+04:00',
    venue: 'Madinat Jumeirah',
    venueAddress: 'Al Sufouh 1, Dubai, United Arab Emirates',
    afterpartyVenue: 'Madinat Jumeirah Amphitheatre',
    photo:
      'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/694710e59901c383ae073d5c_Dubai.avif',
    photoAlt: 'Dubai skyline at twilight ahead of TOKEN2049 Dubai',
    wordmark:
      'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6916c2161f74674fae2e8f93_606536fdeb10fcf4db3fafc31a8b7d10_Token2049%20Dubai%20with%20Location.png',
    wordmarkWidthClass: 'w-[68%]',
    stats: {
      attendees: '15,000+',
      companies: '4,000+',
      speakers: '200+',
      exhibitors: '200+',
      cLevel: '>70%',
    },
    exhibitCopy:
      'Position your protocol, exchange, or fund at the center of the MENA digital asset hub inside Madinat Jumeirah. With over 200 custom exhibition builds and dedicated private meeting suites, exhibitors turn two days on the floor into a year of institutional pipeline. Early floorplan allocations close ahead of the spring demand surge.',
    joinCopy:
      'Over 15,000 founders, sovereign allocators, and exchange executives converge in Dubai every April to set the agenda for the cycle. Secure your pass during the super early bird window before tier pricing steps up.',
    festivalCopy:
      'TOKEN2049 Week transforms the Dubai coastline into a city-wide festival of founder dinners, rooftop forums, desert retreats, and beach club sessions. Across 300+ side events, the sharpest conversations happen long after the closing keynote.',
  },
  {
    slug: 'new-york',
    name: 'New York',
    tagline: 'The Global Crypto Gathering',
    headlineLines: ['The Global', 'Crypto Gathering'],
    ctaLabel: 'Join us in New York',
    dates: '15–16 September 2027',
    targetIso: '2027-09-15T09:00:00-04:00',
    venue: 'Manhattan NYC',
    venueAddress: 'Lower Manhattan, New York, NY 10007',
    afterpartyVenue: 'Pier 17 Rooftop, Seaport District',
    photo:
      'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6aba0d3c368357c6ba5a7ef9_f94891f766a9eda7fdb7bedbf167e3a7_new-york-skyline-one-world-trade-center-token2049-2027.avif',
    photoAlt: 'New York skyline with One World Trade Center ahead of TOKEN2049 New York',
    wordmark:
      'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6b06a3999f0c3307dc30b246_token2049-new-york-2027-logo-white.svg',
    wordmarkWidthClass: 'w-[70%]',
    stats: {
      attendees: '12,000+',
      companies: '3,500+',
      speakers: '180+',
      exhibitors: '150+',
      cLevel: '>70%',
    },
    exhibitCopy:
      'Bring your team straight to the intersection of Wall Street capital and onchain infrastructure in Manhattan. Our New York floorplan puts 150+ exhibitors face to face with asset managers, custodians, policy leaders, and builders shaping regulated digital finance. Custom lounges and briefing rooms are allocated on a first-confirmed basis.',
    joinCopy:
      'For the first time at global scale, TOKEN2049 plants its flag in Lower Manhattan with 12,000+ institutional allocators, founders, and macro strategists. Reserve your seat early and lock in preferred access to every stage and side track.',
    festivalCopy:
      'From private penthouse roundtables above Hudson Yards to late-night sets along the East River, Manhattan becomes a week-long celebration of crypto and global markets. Expect tightly curated summits, investor breakfasts, and partner showcases across all five boroughs.',
  },
  {
    slug: 'singapore',
    name: 'Singapore',
    tagline: "The World's Largest Crypto Event",
    headlineLines: ["The World's Largest", 'Crypto Event'],
    ctaLabel: 'Join us in Singapore',
    dates: '6–7 October 2027',
    targetIso: '2027-10-06T09:00:00+08:00',
    venue: 'Marina Bay Sands',
    venueAddress: '10 Bayfront Ave, Singapore 018956',
    afterpartyVenue: 'AFTER 2049 at Marina Bay Sands Observation Deck',
    photo:
      'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/694710e56a9a8de410383ac7_Singapore.avif',
    photoAlt: 'Singapore Marina Bay skyline ahead of TOKEN2049 Singapore',
    wordmark:
      'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6ac7022ae8e5c051bc2baaf2_Token2049-singapore-logo-06-07-10-27.avif',
    wordmarkWidthClass: 'w-[66%]',
    stats: {
      attendees: '25,000+',
      companies: '7,000+',
      speakers: '300+',
      exhibitors: '300+',
      cLevel: '>70%',
    },
    exhibitCopy:
      'Take over three full levels of Marina Bay Sands during the largest annual gathering in the digital asset calendar. With 300+ booths, flagship stage integrations, and live developer demos, TOKEN2049 Singapore delivers unmatched global brand gravity across Asia-Pacific and beyond. Anchor placements are limited and reviewed in order of submission.',
    joinCopy:
      'Every October, 25,000+ attendees from 160+ countries fill Marina Bay Sands for two days of high-signal keynotes, debates, and dealmaking. Claim your ticket now before general release allocations sell out.',
    festivalCopy:
      'Singapore turns electric during TOKEN2049 Week, pairing the flagship conference with 500+ side events stretching from Sentosa to the CBD. Cap the week at AFTER 2049 overlooking the skyline as global founders celebrate the future of the ecosystem.',
  },
];

export const CITY_MAP: Record<CitySlug, CityInfo> = {
  dubai: CITIES[0],
  'new-york': CITIES[1],
  singapore: CITIES[2],
};

export const HOME_STATS = [
  {
    label: 'A truly global event',
    value: '160+',
    unit: 'countries',
    detail: 'Founders, regulators, and allocators flying in from six continents.',
  },
  {
    label: 'Connecting decision makers',
    value: '>70%',
    unit: 'C-level',
    detail: 'Direct access to founders, managing partners, and protocol leads.',
  },
  {
    label: 'The largest crypto gathering',
    value: '500+',
    unit: 'side events',
    detail: 'City-wide summits, dinners, hackathons, and closing parties.',
  },
];

const LOGO_BASE = 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/';

export const PARTNER_LOGOS: PartnerLogo[] = [
  {
    name: 'Binance',
    url: `${LOGO_BASE}6a87ec19f951cb4995625bb0_67aa50228ac6bffe5dab17de_67aa445c6702d33dff531a60_Binance.svg`,
  },
  {
    name: 'Coinbase',
    url: `${LOGO_BASE}6a87e8d0b35418223e285d83_67aa5021066e082eac19cd58_67aa445c2951dfc413e39327_Coinbase.svg`,
  },
  {
    name: 'BlackRock',
    url: `${LOGO_BASE}6a87e9f4d6cba1489d1906b7_67aa502296a9c2947d4d5249_67aa445c3207ac3b1e8c24f2_BlackRock.svg`,
  },
  {
    name: 'Solana',
    url: `${LOGO_BASE}6a87ebe8cf43971b3315763d_67aa502297cbfb84d8302f6a_67aa48a6fc3be7a61f69f98d_Solana.svg`,
  },
  {
    name: 'Google',
    url: `${LOGO_BASE}6a87ea44c6aead9bf7316722_67aa50216647a5e5748a5141_67aa445d3e44c4d854588970_Google.svg`,
  },
  {
    name: 'OpenAI',
    url: `${LOGO_BASE}6a87eafd7abd46ca13a74069_67aa50224ca54fa08412d9c6_67aa48a54ae0bbbd13be982c_OpenAI.svg`,
  },
  {
    name: 'Goldman Sachs',
    url: `${LOGO_BASE}6a87ebcf5e4a25cebcb7e329_67aa5022488c26c0df1246c9_67aa445da329632e135d965d_GoldmanSachs.svg`,
  },
  {
    name: 'Sequoia',
    url: `${LOGO_BASE}6a87ea26c9ac804cba5aa529_67aa502924834e6707a7c878_67aa48a77825d8393fba1f54_Sequoia.svg`,
  },
  {
    name: 'Tether',
    url: `${LOGO_BASE}6a87eaeac7c915b2ad71dbf8_67aa50250722864ed07b7f31_67aa48a661467b9a26cf4cde_Tether.svg`,
  },
  {
    name: 'Andreessen Horowitz',
    url: `${LOGO_BASE}6a87ea4d47067c0b80a30ecc_67aa536ad6ca01e35bc49b3d_Andreessen_Horowitz.svg`,
  },
  {
    name: 'Paradigm',
    url: `${LOGO_BASE}6a87e8a3f4766e2cedf7a548_67aa5024cb3c46b1216c26d7_67aa48a5779db3bea892bdb0_Paradigm.svg`,
  },
  {
    name: 'Polygon',
    url: `${LOGO_BASE}6a87ea94341fcfa955684f47_67aa50236ad57fb76e78cfe7_67aa445e72f08720283b4375_Polygon.svg`,
  },
  {
    name: 'Chainlink',
    url: `${LOGO_BASE}6a87e91f59ab090b5b632e02_67aa50273f683a257a19abfa_67aa48a4995b2d4a35ce74ed_Chainlink.svg`,
  },
  {
    name: 'OKX',
    url: `${LOGO_BASE}6a87e9307abd46ca13a640cb_67aa50216647a5e5748a513e_67aa445d7356f39ecf6e22c3_OKX.svg`,
  },
  {
    name: 'Circle',
    url: `${LOGO_BASE}6a87e94d341fcfa955679485_67aa50223654dc168aa1cfb9_67aa48a45c4fecf5f90b3ec6_Circle.svg`,
  },
  {
    name: 'Bybit',
    url: `${LOGO_BASE}6a87e8eee96a5d9287630273_67aa50271ff2cfcf8b2a555c_67aa446201731f182502226f_Bybit.svg`,
  },
  {
    name: 'Ledger',
    url: `${LOGO_BASE}6a87eada6c179ae30fd7475e_67aa54707637a3630ae96136_Ledger.svg`,
  },
  {
    name: 'MetaMask',
    url: `${LOGO_BASE}6a87eabbc6aead9bf731ad8d_67aa543c982189c6a60df7ef_Metamask.svg`,
  },
  {
    name: 'Microsoft',
    url: `${LOGO_BASE}6a87ea4e47067c0b80a30ef6_67aa5021779db3bea899ce68_67aa445d422b97cb7f2c88c4_Microsoft.svg`,
  },
  {
    name: 'Uniswap',
    url: `${LOGO_BASE}6a87e9307abd46ca13a640f3_67aa5a1c0722864ed084e332_Uniswap.svg`,
  },
  {
    name: 'Ripple',
    url: `${LOGO_BASE}6a87e9fca4c88055226463f7_67aa5026a7aca49ff1f54157_67aa445feb22f210aadbf495_Ripple.svg`,
  },
  {
    name: 'AWS',
    url: `${LOGO_BASE}6a87ea8fa4c880552264b285_67aa502174fbeb56805225de_67aa445c0c744109b22ed880_AWS.svg`,
  },
  {
    name: 'Arbitrum',
    url: `${LOGO_BASE}6a87eba433c007495d97aa40_67aa5a0b2be9a54a9cdf657d_Arbitrum.svg`,
  },
  {
    name: 'Dragonfly',
    url: `${LOGO_BASE}6a87e870ef69ca226f6799a6_67aa50276702d33dff5e28c3_67aa445c02740c2abe53161_Dragonfly.svg`,
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g1',
    src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6b73eec2b0fd73e1a5_dubai%20gallery%201.avif',
    alt: 'Main stage keynote packed with attendees at TOKEN2049',
    caption: 'Opening Keynote',
    subcaption: 'Main Stage · Global Markets',
  },
  {
    id: 'g2',
    src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6b5637bb157bf02813_dubai%20gallery%202.avif',
    alt: 'Exhibition floor showcasing global crypto infrastructure builders',
    caption: 'Exhibition Hall',
    subcaption: 'Binance · OKX · Solana Ecosystem',
  },
  {
    id: 'g3',
    src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6beebdd9c317bedd81_dubai%20gallery%203.avif',
    alt: 'Fireside chat between institutional asset managers and founders',
    caption: 'Institutional Dialogue',
    subcaption: 'BlackRock · Dragonfly',
  },
  {
    id: 'g4',
    src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6bc6c08bbfcb4ed6ce_dubai%20gallery%204.avif',
    alt: 'Founders discussing stablecoin settlement rails on Stage B',
    caption: 'Protocol Forum',
    subcaption: 'Circle · Tether · Ripple',
  },
  {
    id: 'g5',
    src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6b561d7a6977fe58fd_dubai%20gallery%205.avif',
    alt: 'Attendees mingling in the sunlit courtyard between sessions',
    caption: 'Executive Courtyard',
    subcaption: 'Dealmaking · Partner Lounges',
  },
  {
    id: 'g6',
    src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcbbff24c208c670a4aa3_dubai%20gallery%206.avif',
    alt: 'Outdoor arena lit up for the official TOKEN2049 afterparty',
    caption: 'AFTER 2049',
    subcaption: 'Outdoor Arena · Official Closing Night',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote:
      'Every meaningful counterparty we needed to meet this year was inside the same building for forty-eight hours. We closed more partnerships in two days than in the previous two quarters.',
    author: 'Marcus Lindholm',
    role: 'Managing Partner',
    company: 'Northstar Digital Capital',
  },
  {
    id: 't2',
    quote:
      'TOKEN2049 is the only event on the calendar where protocol founders, sovereign wealth funds, and exchange CEOs share the same hallway without friction.',
    author: 'Priya Subramanian',
    role: 'Head of Institutional Markets',
    company: 'Meridian Custody',
  },
  {
    id: 't3',
    quote:
      'The production standard is on another level. Our keynote drove immediate inbound from global banks and liquidity providers before we even stepped off stage.',
    author: 'Daniel Okafor',
    role: 'Co-Founder & CEO',
    company: 'Helios Settlement',
  },
  {
    id: 't4',
    quote:
      'If you only fly to one crypto week in the year, this is it. The side events alone rival standalone conferences in every major capital.',
    author: 'Claire Beaumont',
    role: 'General Partner',
    company: 'Arcadia Ventures',
  },
  {
    id: 't5',
    quote:
      'Sharp programming, disciplined curation, and zero wasted panels. Every session felt directly tied to how capital and infrastructure are actually moving.',
    author: 'Kenji Takahashi',
    role: 'Chief Strategy Officer',
    company: 'Kuroda Labs',
  },
];

export const SPEAKERS: Speaker[] = [
  {
    id: 'cz',
    name: 'Changpeng Zhao',
    company: 'Binance',
    role: 'Founder',
    bio: 'Founder of Binance, the world’s largest digital asset exchange by trading volume and global user base.',
    initials: 'CZ',
    accentHue: '#0776FE',
    track: 'Global Markets',
    sessionTime: 'Day 1 · 10:00',
  },
  {
    id: 'durov',
    name: 'Pavel Durov',
    company: 'Telegram',
    role: 'Founder & CEO',
    bio: 'Founder of Telegram, steering encrypted messaging and consumer mini-app distribution for over a billion users.',
    initials: 'PD',
    accentHue: '#211CE5',
    track: 'Consumer Crypto',
    sessionTime: 'Day 1 · 16:00',
  },
  {
    id: 'pal',
    name: 'Raoul Pal',
    company: 'Real Vision',
    role: 'Co-Founder & CEO',
    bio: 'Macro investor and co-founder of Real Vision focused on global liquidity cycles and digital asset adoption.',
    initials: 'RP',
    accentHue: '#0776FE',
    track: 'Macro & Allocation',
    sessionTime: 'Day 1 · 10:40',
  },
  {
    id: 'qureshi',
    name: 'Haseeb Qureshi',
    company: 'Dragonfly',
    role: 'Managing Partner',
    bio: 'Managing Partner at Dragonfly backing core crypto infrastructure, stablecoin rails, and global trading venues.',
    initials: 'HQ',
    accentHue: '#1C5CF5',
    track: 'Infrastructure',
    sessionTime: 'Day 1 · 13:30',
  },
  {
    id: 'eric-trump',
    name: 'Eric Trump',
    company: 'The Trump Organization',
    role: 'Executive Vice President',
    bio: 'Executive Vice President at The Trump Organization overseeing global real estate and emerging digital finance ventures.',
    initials: 'ET',
    accentHue: '#FC3838',
    track: 'Institutional Policy',
    sessionTime: 'Day 2 · 15:00',
  },
  {
    id: 'balaji',
    name: 'Balaji Srinivasan',
    company: 'The Network State',
    role: 'Founder & Author',
    bio: 'Entrepreneur, investor, and author exploring sovereign crypto networks and internet-native capital formation.',
    initials: 'BS',
    accentHue: '#211CE5',
    track: 'Founder Stories',
    sessionTime: 'Day 1 · 14:10',
  },
  {
    id: 'cathie-wood',
    name: 'Cathie Wood',
    company: 'ARK Invest',
    role: 'CEO & CIO',
    bio: 'Chief Executive and Chief Investment Officer at ARK Invest researching disruptive innovation and digital assets.',
    initials: 'CW',
    accentHue: '#0776FE',
    track: 'Macro & Allocation',
    sessionTime: 'Day 1 · 10:40',
  },
  {
    id: 'garlinghouse',
    name: 'Brad Garlinghouse',
    company: 'Ripple',
    role: 'CEO',
    bio: 'Chief Executive Officer of Ripple advancing institutional cross-border settlement and enterprise liquidity rails.',
    initials: 'BG',
    accentHue: '#1462FF',
    track: 'Payments & Rails',
    sessionTime: 'Day 1 · 11:20',
  },
  {
    id: 'kulechov',
    name: 'Stani Kulechov',
    company: 'Aave',
    role: 'Founder',
    bio: 'Founder of Aave Labs, architecting decentralized lending liquidity and institutional onchain credit markets.',
    initials: 'SK',
    accentHue: '#2B4EFF',
    track: 'Onchain Finance',
    sessionTime: 'Day 2 · 10:00',
  },
  {
    id: 'demirors',
    name: 'Meltem Demirors',
    company: 'Crucible Capital',
    role: 'General Partner',
    bio: 'General Partner at Crucible Capital investing across energy, compute, and institutional crypto market structure.',
    initials: 'MD',
    accentHue: '#FC3838',
    track: 'Institutional Policy',
    sessionTime: 'Day 1 · 15:00',
  },
  {
    id: 'saylor',
    name: 'Michael Saylor',
    company: 'Strategy',
    role: 'Executive Chairman',
    bio: 'Executive Chairman of Strategy pioneering corporate bitcoin treasury adoption on global public markets.',
    initials: 'MS',
    accentHue: '#0776FE',
    track: 'Closing Keynote',
    sessionTime: 'Day 1 · 17:00',
  },
  {
    id: 'lynn-martin',
    name: 'Lynn Martin',
    company: 'NYSE Group',
    role: 'President',
    bio: 'President of NYSE Group guiding market structure modernization and the bridge to tokenized capital markets.',
    initials: 'LM',
    accentHue: '#211CE5',
    track: 'Global Markets',
    sessionTime: 'Day 2 · 10:40',
  },
];

export const AGENDA_SESSIONS: AgendaSession[] = [
  {
    id: 'd1-01',
    day: 1,
    time: '09:00',
    title: 'Registration and welcome coffee',
    type: 'Networking',
    stage: 'Break',
    description: 'Badge collection opens across all delegate entrances with espresso service in the main foyer.',
  },
  {
    id: 'd1-02',
    day: 1,
    time: '10:00',
    title: 'Opening keynote: the next decade of onchain finance',
    type: 'Keynote',
    stage: 'Main Stage',
    speaker: 'Changpeng Zhao · Binance',
    description: 'Setting the global frame for liquidity, institutional custody, and open financial infrastructure.',
  },
  {
    id: 'd1-03',
    day: 1,
    time: '10:40',
    title: 'Institutional allocation panel: sizing the trade',
    type: 'Panel',
    stage: 'Main Stage',
    speaker: 'Cathie Wood · Raoul Pal',
    description: 'Portfolio construction, ETF inflows, and sovereign balance sheet demand entering the next cycle.',
  },
  {
    id: 'd1-04',
    day: 1,
    time: '11:20',
    title: 'Stablecoins as settlement rails',
    type: 'Fireside',
    stage: 'Stage B',
    speaker: 'Brad Garlinghouse · Ripple',
    description: 'How programmable dollars are replacing legacy correspondent banking across emerging corridors.',
  },
  {
    id: 'd1-05',
    day: 1,
    time: '12:00',
    title: 'Lunch and networking',
    type: 'Break',
    stage: 'Break',
    description: 'Hosted delegate dining across the exhibition terrace and private sponsor lounges.',
  },
  {
    id: 'd1-06',
    day: 1,
    time: '13:30',
    title: 'The modular stack, three years on',
    type: 'Panel',
    stage: 'Stage B',
    speaker: 'Haseeb Qureshi · Dragonfly',
    description: 'Assessing rollup economics, shared sequencing, and data availability competition in production.',
  },
  {
    id: 'd1-07',
    day: 1,
    time: '14:10',
    title: 'Founder stories: from zero to mainnet',
    type: 'Fireside',
    stage: 'Main Stage',
    speaker: 'Balaji Srinivasan · The Network State',
    description: 'Unfiltered lessons on shipping protocols through bear markets and scaling developer ecosystems.',
  },
  {
    id: 'd1-08',
    day: 1,
    time: '15:00',
    title: 'Policy hour: what regulators actually want',
    type: 'Panel',
    stage: 'Stage C',
    speaker: 'Meltem Demirors · Crucible Capital',
    description: 'Comparing licensing frameworks across the US, Europe, Singapore, and the UAE.',
  },
  {
    id: 'd1-09',
    day: 1,
    time: '16:00',
    title: 'Consumer crypto: what finally works',
    type: 'Fireside',
    stage: 'Stage B',
    speaker: 'Pavel Durov · Telegram',
    description: 'Distribution lessons from mini-apps, embedded wallets, and mobile-first onchain products.',
  },
  {
    id: 'd1-10',
    day: 1,
    time: '17:00',
    title: 'Closing keynote and awards',
    type: 'Keynote',
    stage: 'Main Stage',
    speaker: 'Michael Saylor · Strategy',
    description: 'Corporate treasury conviction, capital structure engineering, and annual ecosystem honors.',
  },
  {
    id: 'd1-11',
    day: 1,
    time: '19:00',
    title: 'Official afterparty',
    type: 'Social',
    stage: 'Outdoor Arena',
    description: 'Sunset sets and late-night hospitality uniting speakers, sponsors, and global founders.',
  },
  {
    id: 'd2-01',
    day: 2,
    time: '09:00',
    title: 'Morning coffee and founder roundtables',
    type: 'Networking',
    stage: 'Break',
    description: 'Small-group tables organized by vertical: DeFi, payments, gaming, and institutional custody.',
  },
  {
    id: 'd2-02',
    day: 2,
    time: '10:00',
    title: 'Onchain credit and real-world yield',
    type: 'Keynote',
    stage: 'Main Stage',
    speaker: 'Stani Kulechov · Aave',
    description: 'Connecting permissionless lending markets directly with tokenized treasuries and credit.',
  },
  {
    id: 'd2-03',
    day: 2,
    time: '10:40',
    title: 'Tokenized equities and 24/7 market structure',
    type: 'Fireside',
    stage: 'Main Stage',
    speaker: 'Lynn Martin · NYSE Group',
    description: 'Where traditional exchange infrastructure meets continuous global settlement.',
  },
  {
    id: 'd2-04',
    day: 2,
    time: '11:30',
    title: 'Cross-chain liquidity without bridge risk',
    type: 'Panel',
    stage: 'Stage B',
    description: 'Intent-based routing, solver auctions, and native interoperability standards.',
  },
  {
    id: 'd2-05',
    day: 2,
    time: '12:15',
    title: 'Lunch and partner demos',
    type: 'Break',
    stage: 'Break',
    description: 'Live product showcases inside the exhibition pavilion and delegate dining halls.',
  },
  {
    id: 'd2-06',
    day: 2,
    time: '13:45',
    title: 'Autonomous agents and onchain commerce',
    type: 'Panel',
    stage: 'Stage B',
    description: 'Micropayments, verifiable compute, and identity layers designed for software actors.',
  },
  {
    id: 'd2-07',
    day: 2,
    time: '15:00',
    title: 'Global capital hubs: competing for talent',
    type: 'Panel',
    stage: 'Stage C',
    speaker: 'Eric Trump · The Trump Organization',
    description: 'Examining tax clarity, banking access, and regulatory speed across leading jurisdictions.',
  },
  {
    id: 'd2-08',
    day: 2,
    time: '16:30',
    title: 'Closing town hall: looking ahead to 2028',
    type: 'Keynote',
    stage: 'Main Stage',
    description: 'Synthesizing the sharpest signals from across two days of programming.',
  },
  {
    id: 'd2-09',
    day: 2,
    time: '19:30',
    title: 'AFTER 2049 closing night',
    type: 'Social',
    stage: 'Outdoor Arena',
    description: 'Headline performances and rooftop hospitality closing out TOKEN2049 Week.',
  },
];

export const TICKET_TIERS: TicketTier[] = [
  {
    id: 'early-bird',
    name: 'General Pass',
    price: 499,
    label: 'Super Early Bird',
    description: 'Full access to all conference stages, exhibition floors, and official daytime hospitality.',
    perks: ['2-day stage access', 'Exhibition hall entry', 'Official mobile app'],
  },
  {
    id: 'pro',
    name: 'Pro Delegate',
    price: 1199,
    label: 'Most Popular',
    description: 'Priority seating, fast-track registration, and invitations to curated evening receptions.',
    perks: ['Fast-track badge pickup', 'Executive lounge access', 'AFTER 2049 priority entry'],
  },
  {
    id: 'vip',
    name: 'VIP / Allocator',
    price: 2999,
    label: 'Limited Allocation',
    description: 'Dedicated concierge, private meeting suites, and front-row seating alongside headline speakers.',
    perks: ['Private meeting suite booking', 'Speaker dinner invite', 'Dedicated host team'],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What is included with a TOKEN2049 pass?',
    answer:
      'Every pass includes two full days of access across all conference stages, the exhibition hall, delegate networking lounges, and official coffee and lunch breaks. Pro and VIP tiers add fast-track registration, executive lounges, and priority entry to AFTER 2049.',
  },
  {
    id: 'faq-2',
    question: 'Can I transfer or upgrade my ticket later?',
    answer:
      'Yes. Ticket holder names can be reassigned free of charge up to 14 days before the event opening date. Tier upgrades are available anytime by paying the difference between your original purchase price and the current release tier.',
  },
  {
    id: 'faq-3',
    question: 'How do I book exhibition space or sponsor a stage?',
    answer:
      'Submit your company details and estimated budget on our Partners page. Our partnerships team responds within one business day with the current floorplan, available custom build footprints, and keynote integration packages.',
  },
  {
    id: 'faq-4',
    question: 'Are side events included in my conference registration?',
    answer:
      'TOKEN2049 Week features hundreds of independently hosted side events across the city. Your official mobile app badge unlocks fast access to curated partner calendars, though individual hosts manage their own RSVPs and venue capacity.',
  },
  {
    id: 'faq-5',
    question: 'Do you offer group or enterprise ticket rates?',
    answer:
      'Teams purchasing five or more passes qualify for structured enterprise allocations with consolidated invoicing and dedicated badge pickup. Select multiple passes in the ticket selector or contact our delegate desk for custom team blocks.',
  },
];

export const SPONSORSHIP_TIERS: SponsorshipTier[] = [
  {
    id: 'title',
    name: 'Title partner',
    investment: '$200k+',
    deliverables:
      'Exclusive main stage naming rights, flagship 100 sqm custom pavilion, opening keynote slot, and 40 VIP delegate passes.',
  },
  {
    id: 'platinum',
    name: 'Platinum',
    investment: '$75k–$200k',
    deliverables:
      'Prime island exhibition build, panel speaking opportunity, private executive meeting suite, and 20 Pro delegate passes.',
  },
  {
    id: 'gold',
    name: 'Gold',
    investment: '$25k–$75k',
    deliverables:
      'Turnkey branded booth in the central concourse, logo placement across event signage, app listing, and 10 delegate passes.',
  },
  {
    id: 'community',
    name: 'Community',
    investment: 'Under $25k',
    deliverables:
      'Official side-event calendar inclusion, digital partner directory feature, co-branded media kit, and 4 delegate passes.',
  },
];

export const TERMS_CLAUSES: LegalClause[] = [
  {
    number: '01',
    title: 'Scope of agreement',
    body: 'These Terms govern access to TOKEN2049 websites, mobile applications, conference venues, and official side events hosted in Dubai, New York, and Singapore. By registering for a pass or entering any event venue, you agree to comply with these Terms and any venue-specific safety directives issued by our team.',
  },
  {
    number: '02',
    title: 'Tickets and credentials',
    body: 'All passes are issued to a single named delegate and must be matched with valid government-issued photo identification at badge collection. Badges remain non-transferable once printed and must be worn visibly throughout conference hours. Reselling passes through unauthorized brokers voids entry rights immediately.',
  },
  {
    number: '03',
    title: 'Refunds and substitutions',
    body: 'Confirmed ticket purchases are non-refundable unless an edition is cancelled in full by the organizer. Delegates may request a complimentary name substitution up to 14 calendar days prior to the event opening date by submitting written confirmation from the original purchaser email address.',
  },
  {
    number: '04',
    title: 'Code of conduct',
    body: 'TOKEN2049 maintains a professional environment free from harassment, unsolicited promotional disruption, and unlawful conduct. Unauthorized leaflet distribution, ambush marketing, or recording of private meeting suites is strictly prohibited. The organizer reserves the right to revoke credentials without refund for violations.',
  },
  {
    number: '05',
    title: 'Program and speaker data',
    body: 'Speaker lineups, stage schedules, room capacities, and afterparty access rules are published in good faith and may evolve prior to event doors opening. No financial, legal, or investment advice is provided during any stage session, panel, or fireside discussion.',
  },
  {
    number: '06',
    title: 'Media and intellectual property',
    body: 'By entering TOKEN2049 venues, attendees consent to photography, audio, and video capture used for editorial recaps, press coverage, and future promotional materials. All trademarks, wordmarks, stage graphics, and recorded content remain the exclusive property of TOKEN2049 and its licensors.',
  },
];

export const PRIVACY_CLAUSES: LegalClause[] = [
  {
    number: '01',
    title: 'Scope of this policy',
    body: 'This Privacy Policy explains how TOKEN2049 collects, stores, and processes personal information across our event registration sites, newsletter sign-ups, sponsorship enquiry forms, and official delegate applications. It applies globally across our Singapore, Dubai, and New York editions.',
  },
  {
    number: '02',
    title: 'Information collected for tickets',
    body: 'When you reserve or hold passes, we collect contact information such as your name, work email, organization, role, and ticket tier selections. In this preview site, ticket cart holds and newsletter subscriptions are stored strictly in your browser’s localStorage and are never transmitted to external servers.',
  },
  {
    number: '03',
    title: 'Payments, cancellations, and refunds',
    body: 'For live registrations, billing records are retained solely to satisfy statutory accounting obligations, process permitted name transfers, and verify refund eligibility in the event of an edition cancellation. Sensitive card credentials are handled directly by PCI-compliant payment processors.',
  },
  {
    number: '04',
    title: 'Community safety and conduct records',
    body: 'Security incidents or venue conduct reports are logged on a restricted basis to protect attendees, exhibitors, and staff. Access to these records is limited to senior operations personnel and disclosed only when required by applicable local law or venue authorities.',
  },
  {
    number: '05',
    title: 'Data minimization and retention',
    body: 'We do not sell personal email lists to third-party brokers. Partner badge-scan data is shared only when you explicitly consent to have your credential scanned at an exhibitor booth or sponsor hospitality suite. You may unsubscribe from updates or clear local browser data at any time.',
  },
  {
    number: '06',
    title: 'Your privacy rights',
    body: 'Depending on your jurisdiction, you may have the right to access, rectify, export, or request deletion of your personal records. To exercise any data right or submit a privacy question, contact our delegate operations desk via the email link provided in the site footer.',
  },
];
