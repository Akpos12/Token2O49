import nyGalleryKeynote from './assets/images/ny_gallery_keynote_1797623939726.jpg';
import nyGalleryExpo from './assets/images/ny_gallery_expo_1797623939179.jpg';
import nyGalleryAfterparty from './assets/images/ny_gallery_afterparty_1797623940077.jpg';
import sgGalleryKeynote from './assets/images/sg_gallery_keynote_1797623940115.jpg';
import sgGalleryExpo from './assets/images/sg_gallery_expo_1797623941458.jpg';
import sgGalleryAfterparty from './assets/images/sg_gallery_afterparty_1797623941108.jpg';

export type CitySlug = 'dubai' | 'singapore' | 'new-york';

export interface CityInfo {
  slug: CitySlug;
  code: string;
  name: string;
  country: string;
  tagline: string;
  headlineLines: [string, string];
  ctaLabel: string;
  dates: string;
  weekDates: string;
  targetIso: string;
  venue: string;
  airport: string;
  photo: string;
  photoAlt: string;
  heroVideo: string;
  wordmark: string;
  wordmarkWidthClass: string;
  stats: {
    attendees: string;
    companies: string;
    speakers: string;
    exhibitors: string;
    sideEvents: string;
    cLevel: string;
  };
  exhibitCopy: string;
  joinCopy: string;
  festivalCopy: string;
  venueAddress: string;
  afterpartyVenue: string;
}

export type SpeakerCategory =
  | 'All'
  | 'Exchanges'
  | 'Protocols'
  | 'Institutional'
  | 'Founders & Macro'
  | 'Special Guests';

export interface Speaker {
  id: string;
  name: string;
  company: string;
  role: string;
  bio: string;
  initials: string;
  category: Exclude<SpeakerCategory, 'All'>;
  track: string;
  sessionTime: string;
  sessionTitle: string;
  stage: SessionStage;
  photo: string;
  logoUrl?: string;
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
  originalPrice?: number;
  label: string;
  availability: string;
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
  speakerBackdrop:
    'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/68ac5a2579972cd700290e0a_Dot%20Backdrop.png',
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

const LOGO_BASE = 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/';

const LOGO_URLS = {
  binance: `${LOGO_BASE}6a87ec19f951cb4995625bb0_67aa50228ac6bffe5dab17de_67aa445c6702d33dff531a60_Binance.svg`,
  coinbase: `${LOGO_BASE}6a87e8d0b35418223e285d83_67aa5021066e082eac19cd58_67aa445c2951dfc413e39327_Coinbase.svg`,
  blackrock: `${LOGO_BASE}6a87e9f4d6cba1489d1906b7_67aa502296a9c2947d4d5249_67aa445c3207ac3b1e8c24f2_BlackRock.svg`,
  solana: `${LOGO_BASE}6a87ebe8cf43971b3315763d_67aa502297cbfb84d8302f6a_67aa48a6fc3be7a61f69f98d_Solana.svg`,
  tether: `${LOGO_BASE}6a87eaeac7c915b2ad71dbf8_67aa50250722864ed07b7f31_67aa48a661467b9a26cf4cde_Tether.svg`,
  polygon: `${LOGO_BASE}6a87ea94341fcfa955684f47_67aa50236ad57fb76e78cfe7_67aa445e72f08720283b4375_Polygon.svg`,
  chainlink: `${LOGO_BASE}6a87e91f59ab090b5b632e02_67aa50273f683a257a19abfa_67aa48a4995b2d4a35ce74ed_Chainlink.svg`,
  okx: `${LOGO_BASE}6a87e9307abd46ca13a640cb_67aa50216647a5e5748a513e_67aa445d7356f39ecf6e22c3_OKX.svg`,
  circle: `${LOGO_BASE}6a87e94d341fcfa955679485_67aa50223654dc168aa1cfb9_67aa48a45c4fecf5f90b3ec6_Circle.svg`,
  metamask: `${LOGO_BASE}6a87eabbc6aead9bf731ad8d_67aa543c982189c6a60df7ef_Metamask.svg`,
  dragonfly: `${LOGO_BASE}6a87e870ef69ca226f6799a6_67aa50276702d33dff5e28c3_67aa445c02740c2abe53161_Dragonfly.svg`,
};

export const CITIES: CityInfo[] = [
  {
    slug: 'dubai',
    code: 'DXB',
    name: 'Dubai',
    country: 'United Arab Emirates',
    tagline: 'The Premier Crypto Event',
    headlineLines: ['The Premier', 'Crypto Event'],
    ctaLabel: 'Join us in Dubai',
    dates: '21–22 April 2027',
    weekDates: '18–25 April 2027',
    targetIso: '2027-04-21T09:00:00+04:00',
    venue: 'Madinat Jumeirah',
    airport: 'DXB · Dubai International Airport (25 min)',
    venueAddress: 'Al Sufouh 1, Dubai, United Arab Emirates',
    afterpartyVenue: 'AFTER 2049 · Madinat Jumeirah Amphitheatre',
    photo:
      'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/694710e59901c383ae073d5c_Dubai.avif',
    photoAlt: 'Dubai skyline at twilight ahead of TOKEN2049 Dubai',
    heroVideo: '/assets/aistudio/savetikdubai_51c0f20c.MP4',
    wordmark:
      'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6916c2161f74674fae2e8f93_606536fdeb10fcf4db3fafc31a8b7d10_Token2049%20Dubai%20with%20Location.png',
    wordmarkWidthClass: 'w-[68%]',
    stats: {
      attendees: '15,000+',
      companies: '4,000+',
      speakers: '250+',
      exhibitors: '200+',
      sideEvents: '300+',
      cLevel: '>70%',
    },
    exhibitCopy:
      'Position your protocol, exchange, or fund at the center of the MENA digital asset hub inside Madinat Jumeirah. With over 200 custom exhibition builds and dedicated private meeting suites, exhibitors turn two days on the floor into a year of institutional pipeline. Early floorplan allocations close ahead of the spring demand surge.',
    joinCopy:
      'Over 15,000 founders, sovereign allocators, and exchange executives converge in Dubai every April to set the agenda for the cycle. Secure your pass during the Super Early Bird window before release pricing steps up.',
    festivalCopy:
      'TOKEN2049 Week transforms the Dubai coastline into a city-wide festival of founder dinners, rooftop forums, desert retreats, and beach club sessions. Across 300+ side events, the sharpest conversations happen long after the closing keynote.',
  },
  {
    slug: 'new-york',
    code: 'NYC',
    name: 'New York',
    country: 'United States',
    tagline: 'The Global Crypto Gathering',
    headlineLines: ['The Global', 'Crypto Gathering'],
    ctaLabel: 'Join us in New York',
    dates: '16–17 June 2027',
    weekDates: '13–19 June 2027',
    targetIso: '2027-06-16T09:00:00-04:00',
    venue: 'Javits Center',
    airport: 'JFK / EWR / LGA (35–50 min to Hudson Yards)',
    venueAddress: '429 11th Ave, New York, NY 10001, United States',
    afterpartyVenue: 'AFTER 2049 · Hudson Yards Pier Rooftop',
    photo:
      'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6aba0d3c368357c6ba5a7ef9_f94891f766a9eda7fdb7bedbf167e3a7_new-york-skyline-one-world-trade-center-token2049-2027.avif',
    photoAlt: 'New York skyline with One World Trade Center ahead of TOKEN2049 New York',
    heroVideo: '/assets/aistudio/savetiknew_376c5323.MP4',
    wordmark:
      'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6b06a3999f0c3307dc30b246_token2049-new-york-2027-logo-white.svg',
    wordmarkWidthClass: 'w-[70%]',
    stats: {
      attendees: '15,000+',
      companies: '3,000+',
      speakers: '250+',
      exhibitors: '200+',
      sideEvents: '350+',
      cLevel: '>70%',
    },
    exhibitCopy:
      'Bring your team straight to the intersection of Wall Street capital and onchain infrastructure inside the Javits Center. Our inaugural US edition puts 200+ exhibitors face to face with asset managers, custodians, policy leaders, and builders shaping regulated digital finance.',
    joinCopy:
      'Marking TOKEN2049’s flagship expansion into the United States, 15,000+ institutional allocators, founders, and macro strategists gather at the Javits Center in June 2027. Reserve your seat early and lock in Super Early Bird pricing.',
    festivalCopy:
      'From private penthouse roundtables above Hudson Yards to late-night sets along the Hudson River, Manhattan becomes a week-long celebration of crypto and global markets with 350+ curated summits, investor breakfasts, and partner showcases.',
  },
  {
    slug: 'singapore',
    code: 'SIN',
    name: 'Singapore',
    country: 'Singapore',
    tagline: "The World's Largest Crypto Event",
    headlineLines: ["The World's Largest", 'Crypto Event'],
    ctaLabel: 'Join us in Singapore',
    dates: '6–7 October 2027',
    weekDates: '4–10 October 2027',
    targetIso: '2027-10-06T09:00:00+08:00',
    venue: 'Marina Bay Sands',
    airport: 'SIN · Singapore Changi Airport (20 min)',
    venueAddress: '10 Bayfront Ave, Singapore 018956',
    afterpartyVenue: 'AFTER 2049 · Marina Bay Sands SkyPark Observation Deck',
    photo:
      'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/694710e56a9a8de410383ac7_Singapore.avif',
    photoAlt: 'Singapore Marina Bay skyline ahead of TOKEN2049 Singapore',
    heroVideo: '/assets/aistudio/savetiksigna_b6792609.MP4',
    wordmark:
      'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6ac7022ae8e5c051bc2baaf2_Token2049-singapore-logo-06-07-10-27.avif',
    wordmarkWidthClass: 'w-[66%]',
    stats: {
      attendees: '25,000+',
      companies: '7,000+',
      speakers: '300+',
      exhibitors: '500+',
      sideEvents: '500+',
      cLevel: '>70%',
    },
    exhibitCopy:
      'Take over all five floors of Marina Bay Sands during the largest annual gathering in the digital asset calendar. With 500+ exhibitors, flagship stage integrations, and live developer demos, TOKEN2049 Singapore delivers unmatched global brand gravity across Asia-Pacific and beyond.',
    joinCopy:
      'Every October, 25,000+ attendees from 160+ countries fill Marina Bay Sands for two days of high-signal keynotes, debates, and dealmaking. Claim your pass now before release allocations sell out.',
    festivalCopy:
      'Singapore turns electric during TOKEN2049 Week, pairing the flagship conference with 500+ side events stretching from Sentosa to the CBD. Cap the week at AFTER 2049 high above Marina Bay as global founders celebrate the future of the ecosystem.',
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

export const PARTNER_LOGOS: PartnerLogo[] = [
  { name: 'Binance', url: LOGO_URLS.binance },
  { name: 'Coinbase', url: LOGO_URLS.coinbase },
  { name: 'BlackRock', url: LOGO_URLS.blackrock },
  { name: 'Solana', url: LOGO_URLS.solana },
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
  { name: 'Tether', url: LOGO_URLS.tether },
  {
    name: 'Andreessen Horowitz',
    url: `${LOGO_BASE}6a87ea4d47067c0b80a30ecc_67aa536ad6ca01e35bc49b3d_Andreessen_Horowitz.svg`,
  },
  {
    name: 'Paradigm',
    url: `${LOGO_BASE}6a87e8a3f4766e2cedf7a548_67aa5024cb3c46b1216c26d7_67aa48a5779db3bea892bdb0_Paradigm.svg`,
  },
  { name: 'Polygon', url: LOGO_URLS.polygon },
  { name: 'Chainlink', url: LOGO_URLS.chainlink },
  { name: 'OKX', url: LOGO_URLS.okx },
  { name: 'Circle', url: LOGO_URLS.circle },
  {
    name: 'Bybit',
    url: `${LOGO_BASE}6a87e8eee96a5d9287630273_67aa50271ff2cfcf8b2a555c_67aa446201731f182502226f_Bybit.svg`,
  },
  {
    name: 'Ledger',
    url: `${LOGO_BASE}6a87eada6c179ae30fd7475e_67aa54707637a3630ae96136_Ledger.svg`,
  },
  { name: 'MetaMask', url: LOGO_URLS.metamask },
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
  { name: 'Dragonfly', url: LOGO_URLS.dragonfly },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'dxb-g1',
    src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6b73eec2b0fd73e1a5_dubai%20gallery%201.avif',
    alt: 'Main stage keynote packed with attendees at TOKEN2049 Dubai',
    caption: 'Opening Keynote',
    subcaption: 'Main Stage · Madinat Jumeirah',
  },
  {
    id: 'dxb-g2',
    src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6b5637bb157bf02813_dubai%20gallery%202.avif',
    alt: 'Exhibition floor showcasing global crypto infrastructure builders in Dubai',
    caption: 'Exhibition Hall',
    subcaption: 'Binance · OKX · Solana Ecosystem',
  },
  {
    id: 'dxb-g3',
    src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6beebdd9c317bedd81_dubai%20gallery%203.avif',
    alt: 'Fireside chat between institutional asset managers and founders in Dubai',
    caption: 'Institutional Dialogue',
    subcaption: 'BlackRock · Maelstrom',
  },
  {
    id: 'dxb-g4',
    src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6bc6c08bbfcb4ed6ce_dubai%20gallery%204.avif',
    alt: 'Founders discussing stablecoin settlement rails on Stage B in Dubai',
    caption: 'Protocol Forum',
    subcaption: 'Tether · Chainlink · Polygon',
  },
  {
    id: 'dxb-g5',
    src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6b561d7a6977fe58fd_dubai%20gallery%205.avif',
    alt: 'Attendees mingling in the sunlit courtyard at Madinat Jumeirah',
    caption: 'Executive Courtyard',
    subcaption: 'Dealmaking · Partner Lounges',
  },
  {
    id: 'dxb-g6',
    src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcbbff24c208c670a4aa3_dubai%20gallery%206.avif',
    alt: 'Outdoor amphitheatre lit up for the official TOKEN2049 Dubai afterparty',
    caption: 'AFTER 2049',
    subcaption: 'Outdoor Arena · Official Closing Night',
  },
];

export const CITY_GALLERIES: Record<CitySlug, GalleryItem[]> = {
  dubai: GALLERY_ITEMS,
  'new-york': [
    {
      id: 'nyc-g1',
      src: nyGalleryKeynote,
      alt: 'Main stage keynote packed inside the Javits Center for TOKEN2049 New York',
      caption: 'Javits Main Stage',
      subcaption: 'Keynotes · Institutional Policy',
    },
    {
      id: 'nyc-g2',
      src: nyGalleryExpo,
      alt: 'Minimalist institutional exhibition concourse in Manhattan',
      caption: 'Manhattan Expo Floor',
      subcaption: '200+ Exhibitors · Wall Street Meets Onchain',
    },
    {
      id: 'nyc-g3',
      src: nyGalleryAfterparty,
      alt: 'Evening rooftop reception overlooking One World Trade Center at blue hour',
      caption: 'AFTER 2049 NYC',
      subcaption: 'Hudson River Rooftop · Closing Reception',
    },
    {
      id: 'nyc-g4',
      src: ASSETS.networking[0].src,
      alt: 'Institutional executives meeting inside the speaker lounge',
      caption: 'Executive Briefings',
      subcaption: 'Private Suites · Allocator Roundtables',
    },
    {
      id: 'nyc-g5',
      src: ASSETS.networking[1].src,
      alt: 'Founders and traditional finance leaders connecting between panels',
      caption: 'Capital Markets Track',
      subcaption: 'ETFs · Tokenized Treasuries · Custody',
    },
    {
      id: 'nyc-g6',
      src: ASSETS.networking[2].src,
      alt: 'Evening hospitality bringing together US exchanges and funds',
      caption: 'Partner Showcases',
      subcaption: '350+ TOKEN2049 Week Side Events',
    },
  ],
  singapore: [
    {
      id: 'sin-g1',
      src: sgGalleryKeynote,
      alt: 'Monumental multi-tier keynote hall at Marina Bay Sands for TOKEN2049 Singapore',
      caption: 'Marina Bay Main Stage',
      subcaption: 'Flagship Keynotes · 300+ Speakers',
    },
    {
      id: 'sin-g2',
      src: sgGalleryExpo,
      alt: 'Multi-floor exhibition atrium bustling with attendees in Singapore',
      caption: 'Five-Floor Expo',
      subcaption: '500+ Exhibitors · Marina Bay Sands',
    },
    {
      id: 'sin-g3',
      src: sgGalleryAfterparty,
      alt: 'Rooftop closing night overlooking the illuminated Singapore Marina Bay skyline',
      caption: 'AFTER 2049 SkyPark',
      subcaption: 'Observation Deck · Official Closing Night',
    },
    {
      id: 'sin-g4',
      src: ASSETS.networking[0].src,
      alt: 'Global crypto founders networking in Singapore executive lounge',
      caption: 'Founders Lounge',
      subcaption: '7,000+ Companies · 160+ Countries',
    },
    {
      id: 'sin-g5',
      src: ASSETS.networking[1].src,
      alt: 'APAC institutional investors conversing between stages',
      caption: 'Institutional Forum',
      subcaption: 'Sovereign Allocators · Market Makers',
    },
    {
      id: 'sin-g6',
      src: ASSETS.networking[2].src,
      alt: 'TOKEN2049 Week evening gathering in Singapore',
      caption: 'TOKEN2049 Week',
      subcaption: '500+ City-Wide Side Events',
    },
  ],
};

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

/* ───────────────────────────────────────────────────────────────────────────
   CITY-SPECIFIC GUEST SPEAKERS (12 unique speakers per city = 36 total)
   Based on official TOKEN2049 Dubai, New York, and Singapore lineups
   ─────────────────────────────────────────────────────────────────────────── */

export const CITY_SPEAKERS: Record<CitySlug, Speaker[]> = {
  dubai: [
    {
      id: 'dxb-durov',
      name: 'Pavel Durov',
      company: 'Telegram',
      role: 'CEO',
      bio: 'CEO of Telegram, steering encrypted messaging and consumer mini-app distribution across more than a billion monthly active users worldwide.',
      initials: 'PD',
      category: 'Founders & Macro',
      track: 'Consumer Crypto',
      sessionTime: 'Day 1 · 10:00',
      sessionTitle: 'Opening keynote: messaging meets onchain distribution',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6980c2642f6d6294dcdb3e04_Pavel-Durov.avif',
    },
    {
      id: 'dxb-coplan',
      name: 'Shayne Coplan',
      company: 'Polymarket',
      role: 'Founder and CEO',
      bio: 'Founder and CEO of Polymarket, building the world’s largest decentralized prediction market for global news, macro events, and finance.',
      initials: 'SC',
      category: 'Founders & Macro',
      track: 'Information Markets',
      sessionTime: 'Day 1 · 10:45',
      sessionTitle: 'Prediction markets as real-time global intelligence',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6996a4da188e2f6a3950a83a_Shayne-Coplan.avif',
    },
    {
      id: 'dxb-balaji',
      name: 'Balaji Srinivasan',
      company: 'The Network State',
      role: 'Founder, Investor, and Author',
      bio: 'Founder, investor, and author of The Network State exploring internet-native communities, sovereign startups, and global capital formation.',
      initials: 'BS',
      category: 'Founders & Macro',
      track: 'Founder Stories',
      sessionTime: 'Day 1 · 11:30',
      sessionTitle: 'Network states and the rise of internet-native cities',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6971e2966066c7056e1e90e5_Balaji-Srinivasan.avif',
    },
    {
      id: 'dxb-ardoino',
      name: 'Paolo Ardoino',
      company: 'Tether',
      role: 'CEO',
      bio: 'CEO of Tether, overseeing the world’s largest digital dollar rail serving emerging economies, remittances, and global markets.',
      initials: 'PA',
      category: 'Institutional',
      track: 'Stablecoins',
      sessionTime: 'Day 1 · 13:30',
      sessionTitle: 'Digital dollars as sovereign liquidity infrastructure',
      stage: 'Stage B',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/696dbd89b8bb4adae735e517_Paolo-Ardoino.avif',
      logoUrl: LOGO_URLS.tether,
    },
    {
      id: 'dxb-hayes',
      name: 'Arthur Hayes',
      company: 'Maelstrom',
      role: 'CIO',
      bio: 'CIO at Maelstrom and co-founder of BitMEX, known for incisive commentary on global central bank policy, liquidity, and crypto markets.',
      initials: 'AH',
      category: 'Founders & Macro',
      track: 'Closing Keynote',
      sessionTime: 'Day 2 · 16:30',
      sessionTitle: 'Closing keynote: fiscal dominance and digital scarcity',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/696dbbe932e0709806b20ed0_Arthur-Hayes.avif',
    },
    {
      id: 'dxb-teng',
      name: 'Richard Teng',
      company: 'Binance',
      role: 'Co-CEO',
      bio: 'Co-CEO of Binance, guiding institutional compliance, global licensing frameworks, and exchange infrastructure across EMEA and Asia.',
      initials: 'RT',
      category: 'Exchanges',
      track: 'Regulation & Scale',
      sessionTime: 'Day 1 · 14:15',
      sessionTitle: 'Building regulated exchange rails for the next billion users',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6971e05174fe23006de808f4_Richard-Teng.avif',
      logoUrl: LOGO_URLS.binance,
    },
    {
      id: 'dxb-allaire',
      name: 'Jeremy Allaire',
      company: 'Circle',
      role: 'Co-Founder, Chairman, and CEO',
      bio: 'Co-Founder, Chairman, and CEO of Circle, issuer of USDC powering compliant dollar settlement across global capital markets and fintech apps.',
      initials: 'JA',
      category: 'Institutional',
      track: 'Stablecoins & Policy',
      sessionTime: 'Day 1 · 15:00',
      sessionTitle: 'Regulated internet dollars and cross-border treasury rails',
      stage: 'Stage B',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/69a6a154168782c1ef4b59c3_Jeremy-Allaire.avif',
      logoUrl: LOGO_URLS.circle,
    },
    {
      id: 'dxb-kulechov',
      name: 'Stani Kulechov',
      company: 'Aave Labs',
      role: 'Founder',
      bio: 'Founder of Aave Labs, architecting decentralized lending liquidity and institutional credit infrastructure onchain.',
      initials: 'SK',
      category: 'Protocols',
      track: 'DeFi & Credit',
      sessionTime: 'Day 2 · 10:00',
      sessionTitle: 'Onchain credit rails and real-world yield markets',
      stage: 'Stage B',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/696dbdf38ee74ff295049b35_Stani-Kulechov.avif',
    },
    {
      id: 'dxb-mitchnick',
      name: 'Robert Mitchnick',
      company: 'BlackRock',
      role: 'Global Head of Digital Assets',
      bio: 'Global Head of Digital Assets at BlackRock, directing institutional crypto product strategy, spot ETF adoption, and tokenized fund rails.',
      initials: 'RM',
      category: 'Institutional',
      track: 'Institutional Allocation',
      sessionTime: 'Day 1 · 16:00',
      sessionTitle: 'Sovereign and institutional allocation in 2027',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/696dbdb50d3e9d6101d2ef00_Robert-Mitchnick.avif',
      logoUrl: LOGO_URLS.blackrock,
    },
    {
      id: 'dxb-polosukhin',
      name: 'Illia Polosukhin',
      company: 'NEAR Protocol',
      role: 'Co-Founder',
      bio: 'Co-Founder of NEAR Protocol, advancing chain abstraction, user-owned AI infrastructure, and scalable decentralized applications.',
      initials: 'IP',
      category: 'Protocols',
      track: 'AI & Core Protocol',
      sessionTime: 'Day 2 · 10:45',
      sessionTitle: 'Chain abstraction and user-owned AI agents',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/696dbcbdbf22f1b6f2683bf6_Illia-Polosukhin.avif',
    },
    {
      id: 'dxb-horsley',
      name: 'Hunter Horsley',
      company: 'Bitwise Asset Management',
      role: 'Co-Founder and CEO',
      bio: 'Co-Founder and CEO of Bitwise Asset Management, serving thousands of wealth managers, RIAs, and institutional allocators.',
      initials: 'HH',
      category: 'Institutional',
      track: 'Institutional Allocation',
      sessionTime: 'Day 2 · 13:30',
      sessionTitle: 'Global wealth managers entering digital asset portfolios',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/696dbcb8bd86c721886552db_Hunter-Horsley.avif',
    },
    {
      id: 'dxb-sun',
      name: 'Justin Sun',
      company: 'TRON',
      role: 'Founder',
      bio: 'Founder of TRON, advancing high-throughput stablecoin settlement rails widely adopted across emerging market payment corridors.',
      initials: 'JS',
      category: 'Protocols',
      track: 'Payments & Rails',
      sessionTime: 'Day 2 · 14:30',
      sessionTitle: 'Settlement velocity: stablecoins at global retail scale',
      stage: 'Stage C',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6980c2642f6d6294dcdb3e0b_Justin-Sun.avif',
    },
  ],
  'new-york': [
    {
      id: 'nyc-coplan',
      name: 'Shayne Coplan',
      company: 'Polymarket',
      role: 'Founder and CEO',
      bio: 'Founder and CEO of Polymarket, building the world’s largest decentralized prediction market for global news and finance.',
      initials: 'SC',
      category: 'Founders & Macro',
      track: 'Information Markets',
      sessionTime: 'Day 1 · 10:00',
      sessionTitle: 'Opening keynote: prediction markets as a truth engine',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a59f76ee57e0b61fe62a872_Shayne-Coplan-2.avif',
    },
    {
      id: 'nyc-tenev',
      name: 'Vlad Tenev',
      company: 'Robinhood',
      role: 'Chairman and CEO',
      bio: 'Chairman and CEO of Robinhood, democratizing access to equities, tokenized assets, and global retail crypto markets.',
      initials: 'VT',
      category: 'Exchanges',
      track: 'Retail & Equities',
      sessionTime: 'Day 1 · 10:45',
      sessionTitle: '24/7 tokenized equities and the future of brokerage',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/696e0cef4e45671e5c3ab554_68bb068d69dd9998cf6a85b4_YDKOfskHIosYI_gNsQ0NzMZ3tEkQ_Ds0h2EJ3x9RZ58.avif',
    },
    {
      id: 'nyc-yan',
      name: 'Jeff Yan',
      company: 'Hyperliquid Labs',
      role: 'CEO',
      bio: 'CEO of Hyperliquid Labs, building a high-performance fully onchain orderbook powering global perpetual liquidity.',
      initials: 'JY',
      category: 'Exchanges',
      track: 'Onchain Markets',
      sessionTime: 'Day 1 · 11:30',
      sessionTitle: 'Fully onchain orderbooks: matching centralized speed',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a391d928b0e8ea8faa85d7e_Speaker-Name-Jeff-Yan.avif',
    },
    {
      id: 'nyc-cz',
      name: 'Changpeng Zhao',
      company: 'Binance',
      role: 'Founder',
      bio: 'Founder of Binance, shaping global digital asset liquidity, cross-border adoption, and sovereign blockchain education initiatives.',
      initials: 'CZ',
      category: 'Exchanges',
      track: 'Global Markets',
      sessionTime: 'Day 1 · 13:30',
      sessionTitle: 'Global liquidity flows and the next decade of crypto',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a95cc14898713187f3b8823_Changpeng-Zhao.avif',
      logoUrl: LOGO_URLS.binance,
    },
    {
      id: 'nyc-eric-trump',
      name: 'Eric Trump',
      company: 'World Liberty Financial',
      role: 'Co-Founder',
      bio: 'Co-Founder of World Liberty Financial, focusing on global real estate, digital finance innovation, and US capital markets.',
      initials: 'ET',
      category: 'Special Guests',
      track: 'Institutional Policy',
      sessionTime: 'Day 1 · 14:15',
      sessionTitle: 'Capital formation, policy clarity, and US competitiveness',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a391d8fb1f4c722d3b8eed5_Speaker-Name-Eric-Trump.avif',
    },
    {
      id: 'nyc-friedman',
      name: 'Adena Friedman',
      company: 'Nasdaq',
      role: 'Chair and CEO',
      bio: 'Chair and CEO of Nasdaq, guiding global market technology modernization, surveillance, and digital asset infrastructure.',
      initials: 'AF',
      category: 'Institutional',
      track: 'Capital Markets',
      sessionTime: 'Day 1 · 15:15',
      sessionTitle: 'Modernizing Wall Street market structure for 2027',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a8d6dbfdb6a9150b391f113_6a391d896d13fa9fe9e99b7f_Speaker-Name-Adena-Friedman.avif',
    },
    {
      id: 'nyc-johnson',
      name: 'Jenny Johnson',
      company: 'Franklin Templeton',
      role: 'CEO',
      bio: 'CEO of Franklin Templeton, overseeing over $1.6T in assets and pioneering regulated onchain money market funds.',
      initials: 'JJ',
      category: 'Institutional',
      track: 'Tokenization',
      sessionTime: 'Day 1 · 16:15',
      sessionTitle: 'Asset management moves onchain: lessons from production funds',
      stage: 'Stage B',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a6c5f3ee6ebbaea90b580f4_Jenny-Johnson.avif',
    },
    {
      id: 'nyc-vitalik',
      name: 'Vitalik Buterin',
      company: 'Ethereum',
      role: 'Co-Founder',
      bio: 'Co-Founder of Ethereum, advancing protocol scalability, zero-knowledge cryptography, and open decentralized public goods worldwide.',
      initials: 'VB',
      category: 'Protocols',
      track: 'Core Protocol',
      sessionTime: 'Day 2 · 10:00',
      sessionTitle: 'Ethereum roadmap and verifiable computing at global scale',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6abf576fc87e91c1c6aeaf55_Vitalik-Buterin.avif',
    },
    {
      id: 'nyc-lee',
      name: 'Tom Lee',
      company: 'Fundstrat / BitMine',
      role: 'CIO and Portfolio Manager / Chairman',
      bio: 'CIO and Portfolio Manager at Fundstrat and Chairman of BitMine, leading institutional macro and digital asset equity strategy.',
      initials: 'TL',
      category: 'Founders & Macro',
      track: 'Macro & Allocation',
      sessionTime: 'Day 2 · 10:45',
      sessionTitle: 'Institutional inflows and equity market convergence',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a4213cb165bccbc824fbc57_Tom-Lee.avif',
    },
    {
      id: 'nyc-allaire',
      name: 'Jeremy Allaire',
      company: 'Circle',
      role: 'Co-Founder, Chairman, and CEO',
      bio: 'Co-Founder, Chairman, and CEO of Circle, issuer of USDC powering compliant dollar settlement across global capital markets and fintech apps.',
      initials: 'JA',
      category: 'Protocols',
      track: 'Stablecoins & Policy',
      sessionTime: 'Day 2 · 13:30',
      sessionTitle: 'Regulated internet dollars and global payment networks',
      stage: 'Stage B',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/69a6a154168782c1ef4b59c3_Jeremy-Allaire.avif',
      logoUrl: LOGO_URLS.circle,
    },
    {
      id: 'nyc-lubin',
      name: 'Joseph Lubin',
      company: 'Ethereum / MetaMask',
      role: 'Co-Founder / Chairman and CEO',
      bio: 'Co-Founder of Ethereum and Chairman and CEO of MetaMask, driving self-custody and institutional Ethereum infrastructure.',
      initials: 'JL',
      category: 'Protocols',
      track: 'Infrastructure',
      sessionTime: 'Day 2 · 14:30',
      sessionTitle: 'Self-custody and enterprise Ethereum at Wall Street scale',
      stage: 'Stage C',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a4fb575128e59cc41ca140a_Joseph-Lubin.avif',
      logoUrl: LOGO_URLS.metamask,
    },
    {
      id: 'nyc-cameron',
      name: 'Cameron Winklevoss',
      company: 'Gemini',
      role: 'Co-Founder and President',
      bio: 'Co-Founder and President of Gemini, long-standing US digital asset exchange and custody leader advocating clear regulatory standards.',
      initials: 'CW',
      category: 'Exchanges',
      track: 'US Regulation',
      sessionTime: 'Day 2 · 16:30',
      sessionTitle: 'Closing fireside: institutional custody and the US market',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6ab0a1cb7e10c6ac95c85bd8_Cameron-Winklevoss.avif',
    },
  ],
  singapore: [
    {
      id: 'sin-coplan',
      name: 'Shayne Coplan',
      company: 'Polymarket',
      role: 'Founder and CEO',
      bio: 'Founder and CEO of Polymarket, building the world’s largest decentralized prediction market for global news and finance.',
      initials: 'SC',
      category: 'Founders & Macro',
      track: 'Information Markets',
      sessionTime: 'Day 1 · 10:00',
      sessionTitle: 'Opening keynote: global truth markets onchain',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a59f76ee57e0b61fe62a872_Shayne-Coplan-2.avif',
    },
    {
      id: 'sin-balaji',
      name: 'Balaji Srinivasan',
      company: 'The Network State',
      role: 'Founder',
      bio: 'Founder of The Network State exploring sovereign internet communities, global talent mobility, and crypto-native capital formation.',
      initials: 'BS',
      category: 'Founders & Macro',
      track: 'Founder Stories',
      sessionTime: 'Day 1 · 10:45',
      sessionTitle: 'Network states and the rise of internet-native cities',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a5a08b3cf35f2ba3603c1de_Balaji-Srinivasan.avif',
    },
    {
      id: 'sin-yan',
      name: 'Jeff Yan',
      company: 'Hyperliquid Labs',
      role: 'CEO',
      bio: 'CEO of Hyperliquid Labs, building a high-performance fully onchain orderbook powering global perpetual liquidity.',
      initials: 'JY',
      category: 'Exchanges',
      track: 'Onchain Markets',
      sessionTime: 'Day 1 · 11:30',
      sessionTitle: 'Fully onchain orderbooks: matching centralized speed',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a391d928b0e8ea8faa85d7e_Speaker-Name-Jeff-Yan.avif',
    },
    {
      id: 'sin-friedman',
      name: 'Adena Friedman',
      company: 'Nasdaq',
      role: 'Chair and CEO',
      bio: 'Chair and CEO of Nasdaq, guiding global market technology modernization, surveillance, and digital asset infrastructure.',
      initials: 'AF',
      category: 'Institutional',
      track: 'Capital Markets',
      sessionTime: 'Day 1 · 13:30',
      sessionTitle: 'Global market infrastructure and digital asset clearing',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a8d6dbfdb6a9150b391f113_6a391d896d13fa9fe9e99b7f_Speaker-Name-Adena-Friedman.avif',
    },
    {
      id: 'sin-eric-trump',
      name: 'Eric Trump',
      company: 'World Liberty Financial',
      role: 'Co-Founder',
      bio: 'Co-Founder of World Liberty Financial, focusing on global real estate, cross-border digital finance, and capital markets.',
      initials: 'ET',
      category: 'Special Guests',
      track: 'Policy & Markets',
      sessionTime: 'Day 1 · 14:15',
      sessionTitle: 'Global capital formation and regulatory alignment',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a391d8fb1f4c722d3b8eed5_Speaker-Name-Eric-Trump.avif',
    },
    {
      id: 'sin-verstappen',
      name: 'Max Verstappen',
      company: 'Oracle Red Bull Racing',
      role: '4 x Formula One World Champion',
      bio: 'Four-time Formula One World Champion joining TOKEN2049 Singapore during race week to discuss precision engineering and global fandom.',
      initials: 'MV',
      category: 'Special Guests',
      track: 'Main Stage Special',
      sessionTime: 'Day 2 · 15:00',
      sessionTitle: 'Precision at 300 km/h: performance, data, and culture',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6aa80362681bae8c1f52ca2a_Max-Verstappen.avif',
    },
    {
      id: 'sin-norris',
      name: 'Lando Norris',
      company: 'McLaren Mastercard Formula 1 Team',
      role: 'Driver',
      bio: 'Driver for McLaren Mastercard Formula 1 Team sharing insights on telemetry, technology partnerships, and connecting with global fans.',
      initials: 'LN',
      category: 'Special Guests',
      track: 'Closing Fireside',
      sessionTime: 'Day 2 · 16:30',
      sessionTitle: 'Closing fireside: racing, digital culture, and global community',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6abe212bdba0e8fb43e797dc_Lando-Norris.avif',
    },
    {
      id: 'sin-hayes',
      name: 'Arthur Hayes',
      company: 'Maelstrom',
      role: 'CIO',
      bio: 'CIO at Maelstrom and co-founder of BitMEX, examining Asian liquidity flows, global central bank policy, and crypto markets.',
      initials: 'AH',
      category: 'Founders & Macro',
      track: 'Macro & Allocation',
      sessionTime: 'Day 1 · 15:15',
      sessionTitle: 'Asian liquidity regimes and the global macro cycle',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a59fd7b06d1a13aaf66a776_Arthur-Hayes.avif',
    },
    {
      id: 'sin-cameron',
      name: 'Cameron Winklevoss',
      company: 'Gemini',
      role: 'Co-Founder and President',
      bio: 'Co-Founder and President of Gemini, building regulated digital asset exchange, custody, and institutional access globally.',
      initials: 'CW',
      category: 'Exchanges',
      track: 'Global Regulation',
      sessionTime: 'Day 2 · 10:00',
      sessionTitle: 'Building trusted global exchanges across jurisdictions',
      stage: 'Stage B',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6ab0a1cb7e10c6ac95c85bd8_Cameron-Winklevoss.avif',
    },
    {
      id: 'sin-tyler',
      name: 'Tyler Winklevoss',
      company: 'Gemini',
      role: 'Co-Founder and CEO',
      bio: 'Co-Founder and CEO of Gemini, advancing institutional custody standards and digital asset adoption across global markets.',
      initials: 'TW',
      category: 'Exchanges',
      track: 'Global Regulation',
      sessionTime: 'Day 2 · 10:45',
      sessionTitle: 'Scaling secure custody for the next wave of institutions',
      stage: 'Stage B',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6ab0a1c58e2dba155719489f_Tyler-Winklevoss.avif',
    },
    {
      id: 'sin-xu',
      name: 'Star Xu',
      company: 'OKX',
      role: 'Founder and CEO',
      bio: 'Founder and CEO of OKX, leading one of the world’s largest unified trading venues and self-custody Web3 wallets.',
      initials: 'SX',
      category: 'Exchanges',
      track: 'Global Markets',
      sessionTime: 'Day 1 · 16:15',
      sessionTitle: 'Unifying centralized liquidity with onchain execution',
      stage: 'Stage B',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a43cc39350a47253546bb39_Star-Xu-(1).avif',
      logoUrl: LOGO_URLS.okx,
    },
    {
      id: 'sin-lee',
      name: 'Tom Lee',
      company: 'Fundstrat / BitMine',
      role: 'CIO and Portfolio Manager / Chairman',
      bio: 'CIO and Portfolio Manager at Fundstrat and Chairman of BitMine, analyzing institutional flows across crypto and public equities.',
      initials: 'TL',
      category: 'Institutional',
      track: 'Macro & Allocation',
      sessionTime: 'Day 2 · 13:30',
      sessionTitle: 'Institutional inflows and equity market convergence',
      stage: 'Main Stage',
      photo:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64ea/6a4213cb165bccbc824fbc57_Tom-Lee.avif',
    },
  ],
};

// Default compatibility alias
export const SPEAKERS: Speaker[] = CITY_SPEAKERS.dubai;

export const CITY_AGENDAS: Record<CitySlug, AgendaSession[]> = {
  dubai: [
    {
      id: 'dxb-d1-01',
      day: 1,
      time: '09:00',
      title: 'Registration and welcome coffee',
      type: 'Networking',
      stage: 'Break',
      description: 'Badge collection opens across Madinat Jumeirah entrances with espresso service in the main foyer.',
    },
    {
      id: 'dxb-d1-02',
      day: 1,
      time: '10:00',
      title: 'Opening keynote: messaging meets onchain distribution',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Pavel Durov · Telegram',
      description: 'Exploring encrypted messaging, embedded wallets, and consumer mini-app adoption at billion-user scale.',
    },
    {
      id: 'dxb-d1-03',
      day: 1,
      time: '10:45',
      title: 'Prediction markets as real-time global intelligence',
      type: 'Fireside',
      stage: 'Main Stage',
      speaker: 'Shayne Coplan · Polymarket',
      description: 'How liquid information markets are reshaping financial news, hedging, and forecasting.',
    },
    {
      id: 'dxb-d1-04',
      day: 1,
      time: '11:30',
      title: 'Network states and the rise of internet-native cities',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Balaji Srinivasan · The Network State',
      description: 'Capital coordination, sovereign communities, and global talent mobility.',
    },
    {
      id: 'dxb-d1-05',
      day: 1,
      time: '12:15',
      title: 'Lunch and exhibition floor networking',
      type: 'Break',
      stage: 'Break',
      description: 'Hosted delegate dining across the courtyard terrace and partner pavilions.',
    },
    {
      id: 'dxb-d1-06',
      day: 1,
      time: '13:30',
      title: 'Digital dollars as sovereign liquidity infrastructure',
      type: 'Fireside',
      stage: 'Stage B',
      speaker: 'Paolo Ardoino · Tether',
      description: 'How dollar-denominated stablecoins are reshaping cross-border trade and treasury settlement.',
    },
    {
      id: 'dxb-d1-07',
      day: 1,
      time: '14:15',
      title: 'Building regulated exchange rails for the next billion users',
      type: 'Fireside',
      stage: 'Main Stage',
      speaker: 'Richard Teng · Binance',
      description: 'Licensing progress across EMEA and APAC and operational standards for global scale.',
    },
    {
      id: 'dxb-d1-08',
      day: 1,
      time: '15:00',
      title: 'Regulated internet dollars and cross-border treasury rails',
      type: 'Keynote',
      stage: 'Stage B',
      speaker: 'Jeremy Allaire · Circle',
      description: 'Dollar stablecoin policy, reserve transparency, and enterprise treasury adoption.',
    },
    {
      id: 'dxb-d1-09',
      day: 1,
      time: '16:00',
      title: 'Sovereign and institutional allocation in 2027',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Robert Mitchnick · BlackRock',
      description: 'Inside institutional portfolio construction, spot ETFs, and tokenized treasury products.',
    },
    {
      id: 'dxb-d1-10',
      day: 1,
      time: '19:00',
      title: 'Dubai opening night reception',
      type: 'Social',
      stage: 'Outdoor Arena',
      description: 'Sunset hospitality overlooking the Arabian Gulf bringing together speakers and sponsors.',
    },
    {
      id: 'dxb-d2-01',
      day: 2,
      time: '09:00',
      title: 'Morning coffee and founder roundtables',
      type: 'Networking',
      stage: 'Break',
      description: 'Focused working tables across stablecoins, MENA licensing, DeFi, and institutional custody.',
    },
    {
      id: 'dxb-d2-02',
      day: 2,
      time: '10:00',
      title: 'Onchain credit rails and real-world yield markets',
      type: 'Fireside',
      stage: 'Stage B',
      speaker: 'Stani Kulechov · Aave Labs',
      description: 'Connecting decentralized lending liquidity with institutional fixed-income products.',
    },
    {
      id: 'dxb-d2-03',
      day: 2,
      time: '10:45',
      title: 'Chain abstraction and user-owned AI agents',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Illia Polosukhin · NEAR Protocol',
      description: 'Open AI coordination and seamless multi-chain UX for mainstream applications.',
    },
    {
      id: 'dxb-d2-04',
      day: 2,
      time: '12:00',
      title: 'Lunch and partner demos',
      type: 'Break',
      stage: 'Break',
      description: 'Live protocol showcases and private meeting suite sessions.',
    },
    {
      id: 'dxb-d2-05',
      day: 2,
      time: '13:30',
      title: 'Global wealth managers entering digital asset portfolios',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Hunter Horsley · Bitwise Asset Management',
      description: 'How RIAs, family offices, and institutions evaluate allocation sizing.',
    },
    {
      id: 'dxb-d2-06',
      day: 2,
      time: '14:30',
      title: 'Settlement velocity: stablecoins at global retail scale',
      type: 'Panel',
      stage: 'Stage C',
      speaker: 'Justin Sun · TRON',
      description: 'Throughput, fee economics, and payment corridor growth across developing economies.',
    },
    {
      id: 'dxb-d2-07',
      day: 2,
      time: '16:30',
      title: 'Closing keynote: fiscal dominance and digital scarcity',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Arthur Hayes · Maelstrom',
      description: 'Unfiltered macro closing remarks wrapping up two days at Madinat Jumeirah.',
    },
    {
      id: 'dxb-d2-08',
      day: 2,
      time: '19:30',
      title: 'AFTER 2049 Dubai closing night',
      type: 'Social',
      stage: 'Outdoor Arena',
      description: 'Official closing party at the Madinat Jumeirah Amphitheatre.',
    },
  ],
  'new-york': [
    {
      id: 'nyc-d1-01',
      day: 1,
      time: '09:00',
      title: 'Registration and welcome coffee',
      type: 'Networking',
      stage: 'Break',
      description: 'Delegate check-in opens inside the Javits Center North Pavilion.',
    },
    {
      id: 'nyc-d1-02',
      day: 1,
      time: '10:00',
      title: 'Opening keynote: prediction markets as a truth engine',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Shayne Coplan · Polymarket',
      description: 'How liquid information markets are reshaping financial news, hedging, and forecasting.',
    },
    {
      id: 'nyc-d1-03',
      day: 1,
      time: '10:45',
      title: '24/7 tokenized equities and the future of brokerage',
      type: 'Fireside',
      stage: 'Main Stage',
      speaker: 'Vlad Tenev · Robinhood',
      description: 'Closing the gap between retail brokerage apps and continuous global onchain markets.',
    },
    {
      id: 'nyc-d1-04',
      day: 1,
      time: '11:30',
      title: 'Fully onchain orderbooks: matching centralized speed',
      type: 'Fireside',
      stage: 'Main Stage',
      speaker: 'Jeff Yan · Hyperliquid Labs',
      description: 'Architecting transparent, high-throughput perpetual markets directly onchain.',
    },
    {
      id: 'nyc-d1-05',
      day: 1,
      time: '12:15',
      title: 'Lunch and institutional networking',
      type: 'Break',
      stage: 'Break',
      description: 'Delegate lunch across the Javits glass concourse and private briefing suites.',
    },
    {
      id: 'nyc-d1-06',
      day: 1,
      time: '13:30',
      title: 'Global liquidity flows and the next decade of crypto',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Changpeng Zhao · Binance',
      description: 'Assessing emerging market adoption, institutional custody, and open financial rails.',
    },
    {
      id: 'nyc-d1-07',
      day: 1,
      time: '14:15',
      title: 'Capital formation, policy clarity, and US competitiveness',
      type: 'Fireside',
      stage: 'Main Stage',
      speaker: 'Eric Trump · World Liberty Financial',
      description: 'Discussing digital finance innovation and America’s leadership in global markets.',
    },
    {
      id: 'nyc-d1-08',
      day: 1,
      time: '15:15',
      title: 'Modernizing Wall Street market structure for 2027',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Adena Friedman · Nasdaq',
      description: 'How global exchange technology is evolving to support digital asset clearing and settlement.',
    },
    {
      id: 'nyc-d1-09',
      day: 1,
      time: '16:15',
      title: 'Asset management moves onchain: lessons from production funds',
      type: 'Keynote',
      stage: 'Stage B',
      speaker: 'Jenny Johnson · Franklin Templeton',
      description: 'Operational realities of issuing and settling regulated tokenized money market funds.',
    },
    {
      id: 'nyc-d1-10',
      day: 1,
      time: '19:00',
      title: 'Manhattan institutional welcome reception',
      type: 'Social',
      stage: 'Outdoor Arena',
      description: 'Evening reception overlooking Hudson Yards and the Manhattan skyline.',
    },
    {
      id: 'nyc-d2-01',
      day: 2,
      time: '09:00',
      title: 'Morning coffee and allocator roundtables',
      type: 'Networking',
      stage: 'Break',
      description: 'Private tables covering ETFs, custody, stablecoin legislation, and tokenized credit.',
    },
    {
      id: 'nyc-d2-02',
      day: 2,
      time: '10:00',
      title: 'Ethereum roadmap and verifiable computing at global scale',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Vitalik Buterin · Ethereum',
      description: 'Deep dive into scalability upgrades, interoperability, and privacy-preserving applications.',
    },
    {
      id: 'nyc-d2-03',
      day: 2,
      time: '10:45',
      title: 'Institutional inflows and equity market convergence',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Tom Lee · Fundstrat / BitMine',
      description: 'Quantifying institutional demand curves across Bitcoin, Ethereum, and public equities.',
    },
    {
      id: 'nyc-d2-04',
      day: 2,
      time: '12:00',
      title: 'Lunch and exhibition showcases',
      type: 'Break',
      stage: 'Break',
      description: 'Live product demos across 200+ exhibition builds inside the Javits Center.',
    },
    {
      id: 'nyc-d2-05',
      day: 2,
      time: '13:30',
      title: 'Regulated internet dollars and global payment networks',
      type: 'Keynote',
      stage: 'Stage B',
      speaker: 'Jeremy Allaire · Circle',
      description: 'Dollar stablecoin policy, reserve transparency, and enterprise treasury adoption.',
    },
    {
      id: 'nyc-d2-06',
      day: 2,
      time: '14:30',
      title: 'Self-custody and enterprise Ethereum at Wall Street scale',
      type: 'Fireside',
      stage: 'Stage C',
      speaker: 'Joseph Lubin · Ethereum / MetaMask',
      description: 'Enterprise adoption of programmable finance and decentralized identity standards.',
    },
    {
      id: 'nyc-d2-07',
      day: 2,
      time: '16:30',
      title: 'Closing fireside: institutional custody and the US market',
      type: 'Fireside',
      stage: 'Main Stage',
      speaker: 'Cameron Winklevoss · Gemini',
      description: 'Lessons from building regulated US digital asset infrastructure over the past decade.',
    },
    {
      id: 'nyc-d2-08',
      day: 2,
      time: '19:30',
      title: 'AFTER 2049 NYC closing night',
      type: 'Social',
      stage: 'Outdoor Arena',
      description: 'Official closing celebration at the Hudson Yards Pier Rooftop.',
    },
  ],
  singapore: [
    {
      id: 'sin-d1-01',
      day: 1,
      time: '09:00',
      title: 'Registration and welcome coffee',
      type: 'Networking',
      stage: 'Break',
      description: 'All five floors of Marina Bay Sands Expo open for badge collection and morning coffee.',
    },
    {
      id: 'sin-d1-02',
      day: 1,
      time: '10:00',
      title: 'Opening keynote: global truth markets onchain',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Shayne Coplan · Polymarket',
      description: 'Scaling real-time prediction markets across global news, macro, and sports.',
    },
    {
      id: 'sin-d1-03',
      day: 1,
      time: '10:45',
      title: 'Network states and the rise of internet-native cities',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Balaji Srinivasan · The Network State',
      description: 'Capital coordination, sovereign communities, and global talent mobility.',
    },
    {
      id: 'sin-d1-04',
      day: 1,
      time: '11:30',
      title: 'Fully onchain orderbooks: matching centralized speed',
      type: 'Fireside',
      stage: 'Main Stage',
      speaker: 'Jeff Yan · Hyperliquid Labs',
      description: 'Architecting transparent, high-throughput perpetual markets directly onchain.',
    },
    {
      id: 'sin-d1-05',
      day: 1,
      time: '12:15',
      title: 'Lunch and exhibition floor networking',
      type: 'Break',
      stage: 'Break',
      description: 'Explore 500+ exhibitors across all Marina Bay Sands expo levels.',
    },
    {
      id: 'sin-d1-06',
      day: 1,
      time: '13:30',
      title: 'Global market infrastructure and digital asset clearing',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Adena Friedman · Nasdaq',
      description: 'How global exchange technology supports continuous clearing and institutional trust.',
    },
    {
      id: 'sin-d1-07',
      day: 1,
      time: '14:15',
      title: 'Global capital formation and regulatory alignment',
      type: 'Fireside',
      stage: 'Main Stage',
      speaker: 'Eric Trump · World Liberty Financial',
      description: 'Cross-border investment flows and digital finance infrastructure.',
    },
    {
      id: 'sin-d1-08',
      day: 1,
      time: '15:15',
      title: 'Asian liquidity regimes and the global macro cycle',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Arthur Hayes · Maelstrom',
      description: 'Tracking global liquidity, rates, and macro catalysts across APAC.',
    },
    {
      id: 'sin-d1-09',
      day: 1,
      time: '16:15',
      title: 'Unifying centralized liquidity with onchain execution',
      type: 'Fireside',
      stage: 'Stage B',
      speaker: 'Star Xu · OKX',
      description: 'Bridging deep exchange orderbooks with frictionless self-custody wallet experiences.',
    },
    {
      id: 'sin-d1-10',
      day: 1,
      time: '19:00',
      title: 'Marina Bay networking drinks',
      type: 'Social',
      stage: 'Outdoor Arena',
      description: 'Evening reception connecting global founders, funds, and APAC protocols.',
    },
    {
      id: 'sin-d2-01',
      day: 2,
      time: '09:00',
      title: 'Morning coffee and builder roundtables',
      type: 'Networking',
      stage: 'Break',
      description: 'Small-group discussions spanning L1 execution, DeFi risk, gaming, and payments.',
    },
    {
      id: 'sin-d2-02',
      day: 2,
      time: '10:00',
      title: 'Building trusted global exchanges across jurisdictions',
      type: 'Fireside',
      stage: 'Stage B',
      speaker: 'Cameron Winklevoss · Gemini',
      description: 'Operating regulated digital asset platforms across US, Europe, and APAC.',
    },
    {
      id: 'sin-d2-03',
      day: 2,
      time: '10:45',
      title: 'Scaling secure custody for the next wave of institutions',
      type: 'Fireside',
      stage: 'Stage B',
      speaker: 'Tyler Winklevoss · Gemini',
      description: 'Institutional governance, security architecture, and global compliance standards.',
    },
    {
      id: 'sin-d2-04',
      day: 2,
      time: '12:00',
      title: 'Lunch and partner demos',
      type: 'Break',
      stage: 'Break',
      description: 'Live product showcases inside the flagship exhibition concourse.',
    },
    {
      id: 'sin-d2-05',
      day: 2,
      time: '13:30',
      title: 'Institutional inflows and equity market convergence',
      type: 'Keynote',
      stage: 'Main Stage',
      speaker: 'Tom Lee · Fundstrat / BitMine',
      description: 'Quantifying institutional demand curves across crypto and public equities.',
    },
    {
      id: 'sin-d2-06',
      day: 2,
      time: '15:00',
      title: 'Precision at 300 km/h: performance, data, and culture',
      type: 'Fireside',
      stage: 'Main Stage',
      speaker: 'Max Verstappen · Oracle Red Bull Racing',
      description: 'Inside championship engineering, real-time telemetry, and global sports partnerships.',
    },
    {
      id: 'sin-d2-07',
      day: 2,
      time: '16:30',
      title: 'Closing fireside: racing, digital culture, and global community',
      type: 'Fireside',
      stage: 'Main Stage',
      speaker: 'Lando Norris · McLaren Mastercard Formula 1 Team',
      description: 'Wrapping up TOKEN2049 Singapore with reflections on technology and fandom.',
    },
    {
      id: 'sin-d2-08',
      day: 2,
      time: '19:30',
      title: 'AFTER 2049 SkyPark closing night',
      type: 'Social',
      stage: 'Outdoor Arena',
      description: 'Headline performances high atop the Marina Bay Sands SkyPark Observation Deck.',
    },
  ],
};

// Compatibility alias
export const AGENDA_SESSIONS: AgendaSession[] = CITY_AGENDAS.dubai;

/* ───────────────────────────────────────────────────────────────────────────
   CITY-SPECIFIC TICKET TIERS & PRICING (mirroring www.token2049.com)
   ─────────────────────────────────────────────────────────────────────────── */

export const CITY_TICKET_TIERS: Record<CitySlug, TicketTier[]> = {
  dubai: [
    {
      id: 'super-early-bird',
      name: 'Super Early Bird',
      price: 399,
      originalPrice: 599,
      label: 'Current Release',
      availability: 'Limited allocation remaining',
      description:
        'Full two-day conference access across all Madinat Jumeirah stages, exhibition hall, and networking drinks.',
      perks: [
        '2-day access to all stages & expo floor',
        'Official TOKEN2049 Dubai networking app',
        'Hosted coffee, lunch & networking drinks',
      ],
    },
    {
      id: 'general-release',
      name: 'General Pass',
      price: 599,
      label: 'Flexible Transfer',
      availability: 'Open registration',
      description:
        'Standard delegate pass with complimentary name substitution up to 14 days prior to doors opening.',
      perks: [
        'Everything in Super Early Bird',
        'Priority badge collection lane',
        'Flexible attendee name transfer included',
      ],
    },
    {
      id: 'special-access',
      name: 'Special Access Pass',
      price: 4999,
      label: '4-Day VIP Experience',
      availability: 'Only 18 passes left',
      description:
        'Curated four-day hospitality including headline speaker receptions, private suites, and closing night entry.',
      perks: [
        'VIP front-row seating & dedicated concierge',
        'Headline speaker & Institutional Forum access',
        'AFTER 2049 Amphitheatre VIP table zone',
      ],
    },
  ],
  'new-york': [
    {
      id: 'super-early-bird',
      name: 'Super Early Bird',
      price: 599,
      originalPrice: 899,
      label: 'Inaugural Release',
      availability: 'Selling fast',
      description:
        'Full two-day access to the inaugural TOKEN2049 New York at the Javits Center, expo floor, and official app.',
      perks: [
        '2-day access to all Javits Center stages',
        'Exhibition hall & partner showcase entry',
        'Official TOKEN2049 NYC networking app',
      ],
    },
    {
      id: 'general-release',
      name: 'Institutional Pass',
      price: 1299,
      label: 'Most Popular',
      availability: 'Open registration',
      description:
        'Designed for funds, banks, and allocators seeking fast-track entry, lounge access, and reserved seating.',
      perks: [
        'Fast-track registration & executive lounge',
        'Priority seating on Main Stage & Policy tracks',
        'Invite-only institutional breakfast briefings',
      ],
    },
    {
      id: 'special-access',
      name: 'Special Access Pass',
      price: 5999,
      label: '4-Day VIP Experience',
      availability: 'Limited allocation',
      description:
        'All-access pass spanning headline speaker dinners, private briefing suites, and AFTER 2049 NYC rooftop entry.',
      perks: [
        'Dedicated VIP host & private meeting suites',
        'Headline speaker welcome reception invite',
        'AFTER 2049 Hudson Yards Rooftop VIP entry',
      ],
    },
  ],
  singapore: [
    {
      id: 'super-early-bird',
      name: 'Super Early Bird',
      price: 399,
      originalPrice: 699,
      label: 'Current Release',
      availability: 'Limited allocation remaining',
      description:
        'Two-day conference pass spanning all five floors of Marina Bay Sands, 500+ exhibitors, and networking lounges.',
      perks: [
        '2-day access across 5 Marina Bay Sands floors',
        'Official TOKEN2049 Singapore networking app',
        'Hosted refreshments & evening networking drinks',
      ],
    },
    {
      id: 'general-release',
      name: 'General Pass',
      price: 699,
      label: 'Flexible Transfer',
      availability: 'Open registration',
      description:
        'Full conference access with flexible name reassignment and expedited badge pickup ahead of race week.',
      perks: [
        'Everything in Super Early Bird',
        'Expedited delegate badge collection lane',
        'Complimentary name transfer until 22 Sep 2027',
      ],
    },
    {
      id: 'special-access',
      name: 'Special Access Pass',
      price: 4999,
      label: '4-Day VIP Experience',
      availability: 'Only 12 passes left',
      description:
        'Expanded four-day flagship access featuring Institutional Forum, private showcases, and SkyPark closing night.',
      perks: [
        'Priority Main Stage seating & VIP concierge',
        'Headline speaker reception & private brand access',
        'AFTER 2049 SkyPark Observation Deck VIP entry',
      ],
    },
  ],
};

// Compatibility alias for global ticket count / modal
export const TICKET_TIERS: TicketTier[] = CITY_TICKET_TIERS.dubai;

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What is included with a TOKEN2049 pass?',
    answer:
      'Every pass includes two full days of access across all conference stages, the exhibition hall, delegate networking lounges, and official coffee and lunch breaks. Institutional and Special Access tiers add fast-track registration, executive lounges, speaker receptions, and priority entry to AFTER 2049.',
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
      'TOKEN2049 Week features hundreds of independently hosted side events across each city. Your official mobile app badge unlocks fast access to curated partner calendars, though individual hosts manage their own RSVPs and venue capacity.',
  },
  {
    id: 'faq-5',
    question: 'Do you offer group or enterprise ticket rates?',
    answer:
      'Teams purchasing five or more passes automatically receive a 10% group discount inside our Tickets checkout page, along with consolidated crypto settlement and dedicated badge pickup.',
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
      'Prime island exhibition build, panel speaking opportunity, private executive meeting suite, and 20 delegate passes.',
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
    body: 'When you reserve or hold passes, we collect contact information such as your name, work email, organization, role, and ticket tier selections. In this preview site, ticket cart holds, booking confirmations, and newsletter subscriptions are stored strictly in your browser’s localStorage and are never transmitted to external servers.',
  },
  {
    number: '03',
    title: 'Payments, cancellations, and refunds',
    body: 'For live registrations, billing records are retained solely to satisfy statutory accounting obligations, process permitted name transfers, and verify refund eligibility in the event of an edition cancellation. Onchain settlement references and transaction receipts are handled exclusively for pass verification and refund processing.',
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
