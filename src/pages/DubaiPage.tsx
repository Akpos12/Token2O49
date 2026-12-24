import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ASSETS, CITY_GALLERIES, CITY_MAP, CitySlug } from '../data';
import { EventNavbar, EventNavbarConfig } from '../components/EventNavbar';
import { EventTicketsModal } from '../components/EventTicketsModal';
import { PartnerLogoMarquee } from '../components/PartnerLogoMarquee';
import { Footer } from '../components/Footer';

interface StatItem {
  value: string;
  label: string;
}

interface GalleryTile {
  className: string;
  src: string;
  alt: string;
  name?: string;
  company?: string;
}

interface TestimonialItem {
  quote: string;
  name: string;
  role: string;
}

interface EventStatsItem {
  value: string;
  label: string;
}

interface EventPageConfig {
  slug: CitySlug;
  meta: {
    title: string;
    description: string;
    canonical: string;
    ogImage: string;
    jsonLd: Record<string, unknown>;
  };
  navbar: EventNavbarConfig;
  modalSubtitle: string;
  usdCheckoutUrl: string;
  cryptoCheckoutUrl: string;
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    videoSrc?: string;
    videoPoster?: string;
    fallbackImage: string;
    fallbackAlt: string;
  };
  statistics: {
    srHeading: string;
    items: StatItem[];
  };
  carousel: {
    slide1: {
      tagline: string;
      headingStart: string;
      headingBlue: string;
      body: string;
      ctaLabel: string;
    };
    slide2: {
      taglinePrefix: string;
      taglineDate: string;
      headingStart: string;
      headingBlue: string;
      body: string;
      ctaLabel: string;
      ctaHref: string;
    };
  };
  gallery: {
    youtubeEmbedUrl: string;
    videoPoster: string;
    videoOverlayLine1: string;
    videoOverlayLine2: string;
    testimonials: TestimonialItem[];
    tiles: GalleryTile[];
    tagline: string;
    heading: string;
    body: string;
  };
  eventStats: {
    tagline: string;
    heading: string;
    body: string;
    items: EventStatsItem[];
    ctaLabel: string;
    ctaHref: string;
    images: { src: string; alt: string }[];
  };
  cta: {
    tagline: string;
    heading: string;
    cards: {
      src: string;
      alt: string;
      label: string;
      href?: string;
      isTickets?: boolean;
    }[];
  };
}

const SHARED_ASSETS = {
  filmIcon:
    'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6756df8f05088bc3e51c6641_film-icon.svg',
  carouselLeft:
    'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/689ac76587c9aa3cb52435d7_LEFT.png',
  carouselRight:
    'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/689ac7653d73c9664baf6403_RIGHT.png',
  eventStatsShapeRight:
    'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/689acfc38d153d231d21c4d7_3c6728071e2ca617a9d540b74c00a9cf_Shape%20big%20right.png',
  ctaCard1:
    'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/68f0ac83afbc729b54a53f8b_1e40daa83683d171f3d85a41763d9487_CTA%20Card%201.avif',
  ctaCard2:
    'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/68f0ac8314294e6594203a54_3c74095e8a237dfd7b33e3f2512cd151_CTA%20Card%202.avif',
  ctaCard3:
    'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/690454b24031b39ab0feeb57_36ef0c4e8f056eed5fad1cc15607ec2f_CTA%20Card%203.avif',
};

const EVENT_PAGE_CONFIGS: Record<CitySlug, EventPageConfig> = {
  dubai: {
    slug: 'dubai',
    meta: {
      title: 'TOKEN2049 Dubai | The Premier Crypto Event | 21-22 April 2027',
      description:
        'TOKEN2049 Dubai brings the global crypto ecosystem to Madinat Jumeirah on 21-22 April 2027. Join 15,000+ attendees, 4,000+ companies, and 200+ speakers.',
      canonical: 'https://www.token2049.com/dubai',
      ogImage:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/698095fc4e4b28f77296b5fd_homepage-hero-posterimage.avif',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: 'TOKEN2049 Dubai',
        startDate: '2027-04-21T09:00:00+04:00',
        endDate: '2027-04-22T18:00:00+04:00',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        eventStatus: 'https://schema.org/EventScheduled',
        location: {
          '@type': 'Place',
          name: 'Madinat Jumeirah',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Dubai',
            addressCountry: 'AE',
          },
        },
        image: [
          'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/698095fc4e4b28f77296b5fd_homepage-hero-posterimage.avif',
        ],
        description:
          'TOKEN2049 Dubai brings together the global crypto industry at Madinat Jumeirah on 21-22 April 2027.',
        organizer: {
          '@type': 'Organization',
          name: 'TOKEN2049',
          url: 'https://www.token2049.com',
        },
        performer: [
          { '@type': 'Person', name: 'Pavel Durov' },
          { '@type': 'Person', name: 'Changpeng Zhao' },
          { '@type': 'Person', name: 'Eric Trump' },
          { '@type': 'Person', name: 'Balaji Srinivasan' },
          { '@type': 'Person', name: 'Paolo Ardoino' },
          { '@type': 'Person', name: 'Arthur Hayes' },
        ],
      },
    },
    navbar: {
      slug: 'dubai',
      logoSrc:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/6916c2161f74674fae2e8f93_606536fdeb10fcf4db3fafc31a8b7d10_Token2049%20Dubai%20with%20Location.png',
      logoAlt:
        "White text logo reading 'TOKEN2049 Dubai' with smaller text below saying '21-22 April 2027'",
      reportPath: '/dubai/reports/2025-report',
      reportLabel: '2025 Event Report',
      weekUrl: 'https://week.token2049.com/',
    },
    modalSubtitle: 'Super Early Bird tickets now available for a limited time',
    usdCheckoutUrl: 'https://checkout.token2049.com/events/dubai',
    cryptoCheckoutUrl: 'https://crypto.token2049.com/events/dubai',
    hero: {
      badge: 'Super Early Bird Tickets Live',
      title: 'THE PREMIER CRYPTO EVENT',
      subtitle: '21-22 April 2027 • Madinat Jumeirah',
      videoSrc:
        'https://token2049.nyc3.cdn.digitaloceanspaces.com/Dubai/Homepage/Homepage%20Video%20%5BFeb-2026%5D/T2049_DXB25_WebsiteUpdate_16x9_01_5mbs.mp4',
      videoPoster:
        'https://token2049.nyc3.cdn.digitaloceanspaces.com/Dubai/Homepage/homepage-hero-posterimage.avif',
      fallbackImage:
        'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/698095fc4e4b28f77296b5fd_homepage-hero-posterimage.avif',
      fallbackAlt:
        'Aerial view of the Burj Al Arab hotel surrounded by turquoise sea and nearby coastal buildings under a clear blue sky.',
    },
    statistics: {
      srHeading: 'Why 15,000+ Attendees Choose TOKEN2049',
      items: [
        { value: '15,000+', label: 'attendees' },
        { value: '4,000+', label: 'companies' },
        { value: '200+', label: 'speakers' },
        { value: '200+', label: 'EXHIBITORS' },
        { value: '>70%', label: 'C-LEVEL' },
      ],
    },
    carousel: {
      slide1: {
        tagline: 'Super Early Bird Tickets Live',
        headingStart: 'Join us in dubai',
        headingBlue: '21-22 April 2027',
        body: "TOKEN2049 will bring the global crypto ecosystem back to Dubai in 2027. The industry's decision-makers will gather to connect, exchange ideas, network, and shape the future. Secure your ticket now.",
        ctaLabel: 'Get Tickets',
      },
      slide2: {
        taglinePrefix: 'EXHIBIT AT TOKEN2049 DUBAI, ',
        taglineDate: '21-22 April 2027',
        headingStart: 'BE THE FIRST TO SECURE ',
        headingBlue: 'EXHIBITION SPACE',
        body: 'TOKEN2049 Dubai will be in the global spotlight, and floor space will sell out fast. Reach targeted audiences, connect with senior-decision makers, form strategic partnerships, and showcase your brand or product on a global stage.',
        ctaLabel: 'EXHIBIT WITH US',
        ctaHref: '/dubai/partners',
      },
    },
    gallery: {
      youtubeEmbedUrl: 'https://www.youtube.com/embed/CwEDsYGjLVQ',
      videoPoster:
        'https://token2049.nyc3.cdn.digitaloceanspaces.com/Dubai/Homepage/homepage-grid-videoposter.avif',
      videoOverlayLine1: 'RELIVE TOKEN2049 DUBAI',
      videoOverlayLine2: '2025',
      testimonials: [
        {
          quote:
            'This is the single conference where everybody comes together and the most important conversations are happening.',
          name: 'Haseeb Qureshi',
          role: 'Managing Partner, Dragonfly',
        },
        {
          quote: 'This event is unbelievable.',
          name: 'Eric Trump',
          role: 'Executive VP, The Trump Organization',
        },
        {
          quote: "The energy is amazing... It's a fantastic conference.",
          name: 'Changpeng Zhao',
          role: 'Founder, Binance',
        },
        {
          quote: 'It really is one of the most energetic and incredible events.',
          name: 'Raoul Pal',
          role: 'Co-Founder and CEO, Real Vision',
        },
      ],
      tiles: [
        {
          className: 'gallery-v2_tile gallery-v2_image1 hide-mobile-landscape',
          src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6b561d7a6977fe58fd_dubai%20gallery%205.avif',
          alt: 'Changpeng Zhao speaking at TOKEN2049 Dubai',
          name: 'CHANGPENG ZHAO',
          company: 'BINANCE',
        },
        {
          className: 'gallery-v2_tile gallery-v2_image3',
          src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6beebdd9c317bedd81_dubai%20gallery%203.avif',
          alt: 'Eric Trump on stage at TOKEN2049 Dubai',
          name: 'Eric Trump',
          company: 'THE TRUMP ORGANIZATION',
        },
        {
          className: 'gallery-v2_tile gallery-v2_image4',
          src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6b73eec2b0fd73e1a5_dubai%20gallery%201.avif',
          alt: 'Balaji Srinivasan delivering keynote at TOKEN2049 Dubai',
          name: 'balaji srinivasan',
          company: 'the network state',
        },
        {
          className: 'gallery-v2_tile gallery-v2_image2',
          src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6bc6c08bbfcb4ed6ce_dubai%20gallery%204.avif',
          alt: 'Stage session at TOKEN2049 Dubai',
        },
        {
          className: 'gallery-v2_tile gallery-v2_image6',
          src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcb6b5637bb157bf02813_dubai%20gallery%202.avif',
          alt: 'Pavel Durov speaking at TOKEN2049 Dubai',
          name: 'pavel durov',
          company: 'TELEGRAM',
        },
        {
          className: 'gallery-v2_tile gallery-v2_image5',
          src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695dcbbff24c208c670a4aa3_dubai%20gallery%206.avif',
          alt: 'Attendees and production at TOKEN2049 Dubai',
        },
      ],
      tagline: 'Join the premier crypto event in Dubai',
      heading: 'A GLOBAL GATHERING, LIKE NO OTHER',
      body: "TOKEN2049 Dubai is the destination where the global crypto industry unites. Founders, executives, investors, and builders come together for two days of high-signal content, dealmaking, and unforgettable experiences at Madinat Jumeirah.",
    },
    eventStats: {
      tagline: 'Unmatched networking opportunities',
      heading: 'Connect with the industry leaders',
      body: "Meet the decision-makers shaping digital assets across the Middle East, Europe, Asia, and the Americas — all under one roof in Dubai.",
      items: [
        { value: '15,000+', label: 'Attendees from 160+ countries' },
        { value: '4,000+', label: 'Companies represented' },
        { value: '>70%', label: 'C-level executives & founders' },
      ],
      ctaLabel: 'PARTNER WITH US',
      ctaHref: '/dubai/partners',
      images: [
        {
          src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695cf9917c1d2955f6ee91f6_networking%20image%203.avif',
          alt: 'Evening reception bringing together protocols, funds, and exchanges',
        },
        {
          src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695cf99117e983c0003494de_networking%20image%201.avif',
          alt: 'Senior crypto founders meeting inside the executive lounge at TOKEN2049',
        },
        {
          src: 'https://cdn.prod.website-files.com/6756df8f05088bc3e51c64c0/695cf9917fa66115e3587c59_networking%20image%202.avif',
          alt: 'Institutional investors networking between main stage sessions',
        },
      ],
    },
    cta: {
      tagline: 'Be part of TOKEN2049 Dubai',
      heading: 'GET INVOLVED',
      cards: [
        {
          src: SHARED_ASSETS.ctaCard1,
          alt: 'Speak at TOKEN2049 Dubai',
          label: 'Become a Speaker',
          href: '/dubai/speakers#join-speaker',
        },
        {
          src: SHARED_ASSETS.ctaCard2,
          alt: 'Attend TOKEN2049 Dubai',
          label: 'Get Tickets',
          isTickets: true,
        },
        {
          src: SHARED_ASSETS.ctaCard3,
          alt: 'Sponsor TOKEN2049 Dubai',
          label: 'BECOME A SPONSOR',
          href: '/dubai/partners',
        },
      ],
    },
  },
  'new-york': {
    slug: 'new-york',
    meta: {
      title: 'TOKEN2049 New York | The Global Crypto Gathering | 16-17 June 2027',
      description:
        'TOKEN2049 New York brings the global crypto industry to the Javits Center on 16-17 June 2027. Join 15,000+ attendees, 3,000+ companies, and 250+ speakers.',
      canonical: 'https://www.token2049.com/new-york',
      ogImage: CITY_MAP['new-york'].photo,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: 'TOKEN2049 New York',
        startDate: '2027-06-16T09:00:00-04:00',
        endDate: '2027-06-17T18:00:00-04:00',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        eventStatus: 'https://schema.org/EventScheduled',
        location: {
          '@type': 'Place',
          name: 'Javits Center',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'New York',
            addressRegion: 'NY',
            addressCountry: 'US',
          },
        },
        organizer: {
          '@type': 'Organization',
          name: 'TOKEN2049',
          url: 'https://www.token2049.com',
        },
      },
    },
    navbar: {
      slug: 'new-york',
      logoSrc: CITY_MAP['new-york'].wordmark,
      logoAlt: 'TOKEN2049 New York 16-17 June 2027',
      reportPath: '/new-york/reports/2025-report',
      reportLabel: '2025 Event Report',
      weekUrl: 'https://week.token2049.com/',
    },
    modalSubtitle: 'Super Early Bird tickets now available for a limited time',
    usdCheckoutUrl: 'https://checkout.token2049.com/events/new-york',
    cryptoCheckoutUrl: 'https://crypto.token2049.com/events/new-york',
    hero: {
      badge: 'Super Early Bird Tickets Live',
      title: 'THE GLOBAL CRYPTO GATHERING',
      subtitle: '16-17 June 2027 • Javits Center',
      videoSrc: CITY_MAP['new-york'].heroVideo,
      videoPoster: CITY_MAP['new-york'].photo,
      fallbackImage: CITY_MAP['new-york'].photo,
      fallbackAlt: CITY_MAP['new-york'].photoAlt,
    },
    statistics: {
      srHeading: 'Why 15,000+ Attendees Choose TOKEN2049 New York',
      items: [
        { value: '15,000+', label: 'attendees' },
        { value: '3,000+', label: 'companies' },
        { value: '250+', label: 'speakers' },
        { value: '200+', label: 'EXHIBITORS' },
        { value: '>70%', label: 'C-LEVEL' },
      ],
    },
    carousel: {
      slide1: {
        tagline: 'Super Early Bird Tickets Live',
        headingStart: 'Join us in new york',
        headingBlue: '16-17 June 2027',
        body: CITY_MAP['new-york'].joinCopy,
        ctaLabel: 'Get Tickets',
      },
      slide2: {
        taglinePrefix: 'EXHIBIT AT TOKEN2049 NEW YORK, ',
        taglineDate: '16-17 June 2027',
        headingStart: 'BE THE FIRST TO SECURE ',
        headingBlue: 'EXHIBITION SPACE',
        body: CITY_MAP['new-york'].exhibitCopy,
        ctaLabel: 'EXHIBIT WITH US',
        ctaHref: '/new-york/partners',
      },
    },
    gallery: {
      youtubeEmbedUrl: 'https://www.youtube.com/embed/CwEDsYGjLVQ',
      videoPoster: CITY_MAP['new-york'].photo,
      videoOverlayLine1: 'RELIVE TOKEN2049',
      videoOverlayLine2: 'HIGHLIGHTS',
      testimonials: [
        {
          quote:
            'This is the single conference where everybody comes together and the most important conversations are happening.',
          name: 'Haseeb Qureshi',
          role: 'Managing Partner, Dragonfly',
        },
        {
          quote: 'This event is unbelievable.',
          name: 'Eric Trump',
          role: 'Executive VP, The Trump Organization',
        },
        {
          quote: "The energy is amazing... It's a fantastic conference.",
          name: 'Changpeng Zhao',
          role: 'Founder, Binance',
        },
        {
          quote: 'It really is one of the most energetic and incredible events.',
          name: 'Raoul Pal',
          role: 'Co-Founder and CEO, Real Vision',
        },
      ],
      tiles: CITY_GALLERIES['new-york'].map((item, idx) => ({
        className: `gallery-v2_tile gallery-v2_image${[1, 3, 4, 2, 6, 5][idx] || 5}${idx === 0 ? ' hide-mobile-landscape' : ''}`,
        src: item.src,
        alt: item.alt,
        name: item.caption,
        company: item.subcaption,
      })),
      tagline: 'Join the global crypto gathering in New York',
      heading: 'A GLOBAL GATHERING, LIKE NO OTHER',
      body: CITY_MAP['new-york'].festivalCopy,
    },
    eventStats: {
      tagline: 'Unmatched networking opportunities',
      heading: 'Connect with the industry leaders',
      body: 'Meet the institutional allocators, Wall Street leaders, and crypto founders shaping regulated digital finance in Manhattan.',
      items: [
        { value: '15,000+', label: 'Attendees from 160+ countries' },
        { value: '3,000+', label: 'Companies represented' },
        { value: '>70%', label: 'C-level executives & founders' },
      ],
      ctaLabel: 'PARTNER WITH US',
      ctaHref: '/new-york/partners',
      images: [ASSETS.networking[2], ASSETS.networking[0], ASSETS.networking[1]],
    },
    cta: {
      tagline: 'Be part of TOKEN2049 New York',
      heading: 'GET INVOLVED',
      cards: [
        {
          src: SHARED_ASSETS.ctaCard1,
          alt: 'Speak at TOKEN2049 New York',
          label: 'Become a Speaker',
          href: '/new-york/speakers#join-speaker',
        },
        {
          src: SHARED_ASSETS.ctaCard2,
          alt: 'Attend TOKEN2049 New York',
          label: 'Get Tickets',
          isTickets: true,
        },
        {
          src: SHARED_ASSETS.ctaCard3,
          alt: 'Sponsor TOKEN2049 New York',
          label: 'BECOME A SPONSOR',
          href: '/new-york/partners',
        },
      ],
    },
  },
  singapore: {
    slug: 'singapore',
    meta: {
      title: "TOKEN2049 Singapore | The World's Largest Crypto Event | 6-7 Oct 2027",
      description:
        'TOKEN2049 Singapore returns to Marina Bay Sands on 6-7 October 2027 with 25,000+ attendees, 7,000+ companies, and 300+ speakers.',
      canonical: 'https://www.token2049.com/singapore',
      ogImage: CITY_MAP.singapore.photo,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: 'TOKEN2049 Singapore',
        startDate: '2027-10-06T09:00:00+08:00',
        endDate: '2027-10-07T18:00:00+08:00',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        eventStatus: 'https://schema.org/EventScheduled',
        location: {
          '@type': 'Place',
          name: 'Marina Bay Sands',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Singapore',
            addressCountry: 'SG',
          },
        },
        organizer: {
          '@type': 'Organization',
          name: 'TOKEN2049',
          url: 'https://www.token2049.com',
        },
      },
    },
    navbar: {
      slug: 'singapore',
      logoSrc: CITY_MAP.singapore.wordmark,
      logoAlt: 'TOKEN2049 Singapore 6-7 October 2027',
      reportPath: '/singapore/reports/2025-report',
      reportLabel: '2025 Event Report',
      weekUrl: 'https://week.token2049.com/',
    },
    modalSubtitle: 'Super Early Bird tickets now available for a limited time',
    usdCheckoutUrl: 'https://checkout.token2049.com/events/singapore',
    cryptoCheckoutUrl: 'https://crypto.token2049.com/events/singapore',
    hero: {
      badge: 'Super Early Bird Tickets Live',
      title: "THE WORLD'S LARGEST CRYPTO EVENT",
      subtitle: '6-7 October 2027 • Marina Bay Sands',
      videoSrc: CITY_MAP.singapore.heroVideo,
      videoPoster: CITY_MAP.singapore.photo,
      fallbackImage: CITY_MAP.singapore.photo,
      fallbackAlt: CITY_MAP.singapore.photoAlt,
    },
    statistics: {
      srHeading: 'Why 25,000+ Attendees Choose TOKEN2049 Singapore',
      items: [
        { value: '25,000+', label: 'attendees' },
        { value: '7,000+', label: 'companies' },
        { value: '300+', label: 'speakers' },
        { value: '500+', label: 'EXHIBITORS' },
        { value: '>70%', label: 'C-LEVEL' },
      ],
    },
    carousel: {
      slide1: {
        tagline: 'Super Early Bird Tickets Live',
        headingStart: 'Join us in singapore',
        headingBlue: '6-7 October 2027',
        body: CITY_MAP.singapore.joinCopy,
        ctaLabel: 'Get Tickets',
      },
      slide2: {
        taglinePrefix: 'EXHIBIT AT TOKEN2049 SINGAPORE, ',
        taglineDate: '6-7 October 2027',
        headingStart: 'BE THE FIRST TO SECURE ',
        headingBlue: 'EXHIBITION SPACE',
        body: CITY_MAP.singapore.exhibitCopy,
        ctaLabel: 'EXHIBIT WITH US',
        ctaHref: '/singapore/partners',
      },
    },
    gallery: {
      youtubeEmbedUrl: 'https://www.youtube.com/embed/CwEDsYGjLVQ',
      videoPoster: CITY_MAP.singapore.photo,
      videoOverlayLine1: 'RELIVE TOKEN2049',
      videoOverlayLine2: 'SINGAPORE',
      testimonials: [
        {
          quote:
            'This is the single conference where everybody comes together and the most important conversations are happening.',
          name: 'Haseeb Qureshi',
          role: 'Managing Partner, Dragonfly',
        },
        {
          quote: 'This event is unbelievable.',
          name: 'Eric Trump',
          role: 'Executive VP, The Trump Organization',
        },
        {
          quote: "The energy is amazing... It's a fantastic conference.",
          name: 'Changpeng Zhao',
          role: 'Founder, Binance',
        },
        {
          quote: 'It really is one of the most energetic and incredible events.',
          name: 'Raoul Pal',
          role: 'Co-Founder and CEO, Real Vision',
        },
      ],
      tiles: CITY_GALLERIES.singapore.map((item, idx) => ({
        className: `gallery-v2_tile gallery-v2_image${[1, 3, 4, 2, 6, 5][idx] || 5}${idx === 0 ? ' hide-mobile-landscape' : ''}`,
        src: item.src,
        alt: item.alt,
        name: item.caption,
        company: item.subcaption,
      })),
      tagline: "Join the world's largest crypto event",
      heading: 'A GLOBAL GATHERING, LIKE NO OTHER',
      body: CITY_MAP.singapore.festivalCopy,
    },
    eventStats: {
      tagline: 'Unmatched networking opportunities',
      heading: 'Connect with the industry leaders',
      body: 'Across all five floors of Marina Bay Sands, meet the founders, funds, and exchanges defining the next chapter of crypto.',
      items: [
        { value: '25,000+', label: 'Attendees from 160+ countries' },
        { value: '7,000+', label: 'Companies represented' },
        { value: '>70%', label: 'C-level executives & founders' },
      ],
      ctaLabel: 'PARTNER WITH US',
      ctaHref: '/singapore/partners',
      images: [ASSETS.networking[2], ASSETS.networking[0], ASSETS.networking[1]],
    },
    cta: {
      tagline: 'Be part of TOKEN2049 Singapore',
      heading: 'GET INVOLVED',
      cards: [
        {
          src: SHARED_ASSETS.ctaCard1,
          alt: 'Speak at TOKEN2049 Singapore',
          label: 'Become a Speaker',
          href: '/singapore/speakers#join-speaker',
        },
        {
          src: SHARED_ASSETS.ctaCard2,
          alt: 'Attend TOKEN2049 Singapore',
          label: 'Get Tickets',
          isTickets: true,
        },
        {
          src: SHARED_ASSETS.ctaCard3,
          alt: 'Sponsor TOKEN2049 Singapore',
          label: 'BECOME A SPONSOR',
          href: '/singapore/partners',
        },
      ],
    },
  },
};

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function DubaiPage({ slug = 'dubai' }: { slug?: CitySlug }) {
  const config = EVENT_PAGE_CONFIGS[slug] || EVENT_PAGE_CONFIGS.dubai;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const wheelLockRef = useRef(false);

  const [videoHidden, setVideoHidden] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);

  // Sync light event body theme, head metadata, and JSON-LD
  useEffect(() => {
    document.body.classList.add('theme-event-body');
    const prevTitle = document.title;

    document.title = config.meta.title;
    upsertMetaTag('name', 'description', config.meta.description);
    upsertMetaTag('property', 'og:title', config.meta.title);
    upsertMetaTag('property', 'og:description', config.meta.description);
    upsertMetaTag('property', 'og:image', config.meta.ogImage);
    upsertMetaTag('property', 'og:url', config.meta.canonical);
    upsertMetaTag('name', 'twitter:title', config.meta.title);
    upsertMetaTag('name', 'twitter:description', config.meta.description);
    upsertMetaTag('name', 'twitter:image', config.meta.ogImage);
    upsertCanonical(config.meta.canonical);

    const jsonLdId = 'event-jsonld';
    const existing = document.getElementById(jsonLdId);
    if (existing) existing.remove();
    const script = document.createElement('script');
    script.id = jsonLdId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(config.meta.jsonLd);
    document.head.appendChild(script);

    return () => {
      document.body.classList.remove('theme-event-body');
      document.title = prevTitle;
      const toRemove = document.getElementById(jsonLdId);
      if (toRemove) toRemove.remove();
    };
  }, [config]);

  // Reset interactive states when switching city
  useEffect(() => {
    setVideoHidden(false);
    setCarouselIndex(0);
    setTestimonialIndex(0);
    setVideoPlaying(false);
  }, [slug]);

  // Hero video autoplay + 2000ms fallback
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !config.hero.videoSrc) {
      setVideoHidden(true);
      return;
    }

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('muted', '');

    let cancelled = false;
    const hideVideo = () => {
      if (!cancelled) setVideoHidden(true);
    };

    const timer = window.setTimeout(() => {
      if (video.paused) {
        hideVideo();
      }
    }, 2000);

    const onPlaying = () => {
      window.clearTimeout(timer);
      if (!cancelled) setVideoHidden(false);
    };

    video.addEventListener('playing', onPlaying);

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        window.clearTimeout(timer);
        hideVideo();
      });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      video.removeEventListener('playing', onPlaying);
    };
  }, [config.hero.videoSrc]);

  // Testimonial autoplay every 30s
  useEffect(() => {
    const count = config.gallery.testimonials.length;
    if (count <= 1) return;
    const interval = window.setInterval(() => {
      setTestimonialIndex((prev) => (prev + 1) % count);
    }, 30000);
    return () => window.clearInterval(interval);
  }, [config.gallery.testimonials.length]);

  const goPrevSlide = useCallback(() => {
    setCarouselIndex((prev) => (prev === 0 ? 1 : 0));
  }, []);

  const goNextSlide = useCallback(() => {
    setCarouselIndex((prev) => (prev === 1 ? 0 : 1));
  }, []);

  const handleCarouselKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrevSlide();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNextSlide();
    }
  };

  const handleCarouselWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 18) return;
    if (wheelLockRef.current) return;
    wheelLockRef.current = true;
    if (e.deltaX > 0) {
      goNextSlide();
    } else {
      goPrevSlide();
    }
    window.setTimeout(() => {
      wheelLockRef.current = false;
    }, 650);
  };

  const youtubeSrc = videoPlaying
    ? `${config.gallery.youtubeEmbedUrl}?autoplay=1&playsinline=1&rel=0`
    : config.gallery.youtubeEmbedUrl;

  return (
    <div className={`page-wrapper theme-${slug}`}>
      {/* 1. Navbar */}
      <EventNavbar config={config.navbar} />

      {/* 2. Tickets Modal (hidden until .get-tickets click) */}
      <EventTicketsModal
        subtitle={config.modalSubtitle}
        usdCheckoutUrl={config.usdCheckoutUrl}
        cryptoCheckoutUrl={config.cryptoCheckoutUrl}
      />

      <main id="main-content">
        {/* 3. Hero */}
        <section className="section_hero-header">
          <div className="padding-global max-width-full">
            <div className="container-large is-full-width">
              <div className="hero-header_component is-wider">
                <div className="hero-header_content">
                  <div
                    className="ui-tag get-tickets"
                    data-tickets-button=""
                    data-location="hero callout"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        (e.currentTarget as HTMLElement).click();
                      }
                    }}
                  >
                    <img
                      src={SHARED_ASSETS.filmIcon}
                      alt=""
                      width={18}
                      height={18}
                      aria-hidden="true"
                      className="relative z-10 shrink-0"
                    />
                    <span className="relative z-10">{config.hero.badge}</span>
                    <div className="ui-tag-overlay" aria-hidden="true" />
                  </div>

                  <div className="hero-header_heading-wrapper text-wrap-balance">
                    <h1 tabIndex={-1} className="heading-style-h0">
                      {config.hero.title}
                    </h1>
                  </div>

                  <p className="text-size-regular text-style-allcaps text-white/90 m-0">
                    {config.hero.subtitle}
                  </p>

                  <div className="spacer-medium" />

                  <button
                    type="button"
                    className="button-enchanced is-secondary get-tickets"
                  >
                    <span className="button-v2-label">Get Tickets</span>
                    <span className="button-v2-pulse" aria-hidden="true" />
                  </button>
                </div>

                {/* Background stacking order: overlay hue -> video -> fallback image */}
                <div className="hero-header_background-wrapper" aria-hidden="true">
                  <div className="ui-style-hue-element strength-2-5">
                    <div className="ui-style-hue-element-overlay1" />
                    <div className="ui-style-hue-element-overlay2" />
                  </div>

                  {config.hero.videoSrc && (
                    <video
                      ref={videoRef}
                      className={`hero-header_video${videoHidden ? ' is-hidden' : ''}`}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="auto"
                      poster={config.hero.videoPoster}
                    >
                      <source src={config.hero.videoSrc} type="video/mp4" />
                    </video>
                  )}

                  <img
                    src={config.hero.fallbackImage}
                    alt={config.hero.fallbackAlt}
                    width={1465}
                    height={783}
                    loading="eager"
                    className="hero-header_fallback-image"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Statistics Bar */}
        <section className="section_statistics" data-heading-inherit="color">
          <h2 className="sr-only">{config.statistics.srHeading}</h2>

          {/* Desktop (>= 992px) */}
          <div className="hidden lg:block padding-global">
            <div className="container-large">
              <div className="statistics_list">
                {config.statistics.items.map((item) => (
                  <div key={item.label} className="statistics_item">
                    <h3 className="statistics_heading">{item.value}</h3>
                    <div className="statistics_tag">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile (< 992px) auto-scrolling loop */}
          <div className="lg:hidden statistics-splide-viewport" aria-label={config.statistics.srHeading}>
            <div className="statistics-splide-track">
              {[0, 1].map((copyIdx) =>
                config.statistics.items.map((item, idx) => (
                  <div
                    key={`stat-m-${copyIdx}-${idx}`}
                    className="statistics-splide-item"
                    aria-hidden={copyIdx === 1 ? true : undefined}
                  >
                    <div className="heading-style-h3 text-weight-normal text-style-body tabular-nums">
                      {item.value}
                    </div>
                    <div className="statistics_tag mt-1">{item.label}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* 5. Two-slide Carousel */}
        <section className="section_carousel">
          <div className="carousel_background-wrapper" data-hue-rotate="" aria-hidden="true">
            <img
              src={SHARED_ASSETS.carouselLeft}
              alt=""
              width={832}
              height={314}
              loading="lazy"
              className="carousel_bg-image"
            />
            <img
              src={SHARED_ASSETS.carouselRight}
              alt=""
              width={832}
              height={314}
              loading="lazy"
              className="carousel_bg-image is-right"
            />
          </div>

          <div className="padding-global">
            <div className="container-large">
              <div className="padding-section-large">
                <div className="carousel_component">
                  <div
                    className="carousel_slider-wrapper"
                    tabIndex={0}
                    role="region"
                    aria-roledescription="carousel"
                    aria-label="Event highlights"
                    onKeyDown={handleCarouselKeyDown}
                    onWheel={handleCarouselWheel}
                  >
                    <div className="carousel_overlay" aria-hidden="true" />

                    <div
                      className="carousel_track"
                      style={{ transform: `translate3d(-${carouselIndex * 100}%, 0, 0)` }}
                    >
                      {/* Slide 1 */}
                      <div className="carousel_slide" aria-hidden={carouselIndex !== 0}>
                        <div className="caroursel_card">
                          <p className="event-tagline">{config.carousel.slide1.tagline}</p>
                          <h2 className="heading-style-h2">
                            <span>{config.carousel.slide1.headingStart}</span>
                            <div className="text-color-blue">{config.carousel.slide1.headingBlue}</div>
                          </h2>
                          <p className="text-size-regular text-color-cyan-blue max-w-medium m-0">
                            {config.carousel.slide1.body}
                          </p>
                          <div className="pt-2">
                            <button
                              type="button"
                              className="button-enchanced is-secondary get-tickets"
                            >
                              <span className="button-v2-label">{config.carousel.slide1.ctaLabel}</span>
                              <span className="button-v2-pulse" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Slide 2 */}
                      <div className="carousel_slide" aria-hidden={carouselIndex !== 1}>
                        <div className="caroursel_card">
                          <p className="event-tagline">
                            {config.carousel.slide2.taglinePrefix}
                            <span className="text-style-inline">{config.carousel.slide2.taglineDate}</span>
                          </p>
                          <h2 className="heading-style-h2">
                            {config.carousel.slide2.headingStart}
                            <span className="text-color-blue">{config.carousel.slide2.headingBlue}</span>
                          </h2>
                          <p className="text-size-regular text-color-cyan-blue max-w-medium m-0">
                            {config.carousel.slide2.body}
                          </p>
                          <div className="pt-2">
                            <Link
                              to={config.carousel.slide2.ctaHref}
                              className="button-enchanced is-primary-dark"
                            >
                              <span className="button-v2-label">{config.carousel.slide2.ctaLabel}</span>
                              <span className="button-v2-pulse" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="carousel_controls">
                      <div className="carousel_control-buttlet-list" role="tablist" aria-label="Slide navigation">
                        {[0, 1].map((idx) => (
                          <button
                            key={idx}
                            type="button"
                            role="tab"
                            aria-selected={carouselIndex === idx}
                            aria-label={`Go to slide ${idx + 1}`}
                            className={`carousel_control-bullet${carouselIndex === idx ? ' is-active' : ''}`}
                            onClick={() => setCarouselIndex(idx)}
                          />
                        ))}
                      </div>

                      <div className="carousel_nav-buttons">
                        <button
                          type="button"
                          className="carousel_control-button is-prev"
                          aria-label="Previous slide"
                          onClick={goPrevSlide}
                        >
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M15 18l-6-6 6-6" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          className="carousel_control-button is-next"
                          aria-label="Next slide"
                          onClick={goNextSlide}
                        >
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M9 18l6-6-6-6" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Gallery Bento */}
        <section className="section_gallery-bento">
          <div className="padding-global padding-section-medium">
            <div className="container-large">
              <div className="gallery-v2_component">
                {/* Top row: 16:9 YouTube card + 4-slide testimonial slider */}
                <div className="gallery-v2_top-grid">
                  <div className="gallery-v2_video-wrapper is-regular">
                    <div className="gallery-video-wrapper">
                      <iframe
                        src={youtubeSrc}
                        title={`Relive TOKEN2049 ${slug}`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                        className="gallery-video-iframe"
                      />
                      <button
                        type="button"
                        aria-label={`Play TOKEN2049 ${slug} highlight video`}
                        className={`gallery-video-overlay${videoPlaying ? ' is-hidden' : ''}`}
                        onClick={() => setVideoPlaying(true)}
                      >
                        <img
                          src={config.gallery.videoPoster}
                          alt=""
                          loading="lazy"
                          className="gallery-video-thumbnail"
                        />
                        <div className="gallery-video-overlay-gradient" aria-hidden="true" />
                        <div className="gallery-video-overlay-content">
                          <svg
                            width="61"
                            height="61"
                            viewBox="0 0 61 61"
                            fill="none"
                            aria-hidden="true"
                          >
                            <circle cx="30.5" cy="30.5" r="30" fill="rgba(2, 8, 26, 0.55)" stroke="#FFFFFF" strokeOpacity="0.85" />
                            <path d="M25 20.5L41 30.5L25 40.5V20.5Z" fill="#FFFFFF" />
                          </svg>
                          <div className="text-style-allcaps font-semibold text-sm tracking-widest">
                            <div>{config.gallery.videoOverlayLine1}</div>
                            <div className="text-white/80 text-xs mt-1">
                              {config.gallery.videoOverlayLine2}
                            </div>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="gallery-v2_testimonial">
                    <div className="gallery-v2_dots" aria-hidden="true" />

                    <div className="relative z-10 mb-5 text-[var(--_primitives---colors--blue)]">
                      <svg width="28" height="22" viewBox="0 0 28 22" fill="currentColor" aria-hidden="true">
                        <path d="M0 22V12.8C0 9.6 0.65 6.85 1.95 4.55C3.25 2.25 5.35 0.733333 8.25 0L9.9 3.2C8.03333 3.86667 6.66667 4.9 5.8 6.3C4.93333 7.7 4.5 9.16667 4.5 10.7H10.3V22H0ZM17.7 22V12.8C17.7 9.6 18.35 6.85 19.65 4.55C20.95 2.25 23.05 0.733333 25.95 0L27.6 3.2C25.7333 3.86667 24.3667 4.9 23.5 6.3C22.6333 7.7 22.2 9.16667 22.2 10.7H28V22H17.7Z" />
                      </svg>
                    </div>

                    <div className="gallery-v2_testimonial-stage">
                      {config.gallery.testimonials.map((t, idx) => (
                        <div
                          key={t.name}
                          className={`gallery-v2_testimonial-slide${testimonialIndex === idx ? ' is-active' : ''}`}
                          aria-hidden={testimonialIndex !== idx}
                        >
                          <p className="gallery-v2_testimonial-rct">“{t.quote}”</p>
                          <div className="gallery-v2_testimonial-meta">
                            <strong>{t.name}</strong>
                            <span>{t.role}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="gallery-v2_testimonial-pagination" role="tablist" aria-label="Testimonials">
                      {config.gallery.testimonials.map((t, idx) => (
                        <button
                          key={t.name}
                          type="button"
                          role="tab"
                          aria-selected={testimonialIndex === idx}
                          aria-label={`View quote from ${t.name}`}
                          className={`gallery-v2_testimonial-bullet${testimonialIndex === idx ? ' is-active' : ''}`}
                          onClick={() => setTestimonialIndex(idx)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* 6-image bento grid */}
                <div className="gallery-v2_images-grid">
                  {config.gallery.tiles.map((tile) => (
                    <div key={tile.className} className={tile.className}>
                      <img src={tile.src} alt={tile.alt} loading="lazy" />
                      {(tile.name || tile.company) && (
                        <div className="floating-text_component">
                          {tile.name && <div className="floating-text_name">{tile.name}</div>}
                          {tile.company && <div className="floating-text_company">{tile.company}</div>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Bottom text block */}
                <div className="gallery-v2_content is-db max-w-medium">
                  <p className="event-tagline mb-3">{config.gallery.tagline}</p>
                  <h2 className="gallery-bento_heading mb-4">{config.gallery.heading}</h2>
                  <p className="text-size-regular text-color-cyan-blue m-0">
                    {config.gallery.body}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Event Stats / Networking Block */}
        <section className="section_event-stats">
          <img
            src={SHARED_ASSETS.eventStatsShapeRight}
            alt=""
            width={775}
            height={1171}
            loading="lazy"
            data-hue-rotate=""
            aria-hidden="true"
            className="event-stats_background-image"
          />

          <div className="padding-global padding-section-large">
            <div className="container-large">
              <div className="event-stats_component">
                <div className="event-stats_content">
                  <p className="event-tagline">{config.eventStats.tagline}</p>
                  <h2 className="heading-style-h2-fix">{config.eventStats.heading}</h2>
                  <p className="text-size-regular text-color-cyan-blue m-0">
                    {config.eventStats.body}
                  </p>

                  <div className="event-stats_list">
                    {config.eventStats.items.map((item) => (
                      <div key={item.label} className="event-stats_item">
                        <div className="heading-style-h3 tabular-nums">{item.value}</div>
                        <div className="statistics_tag">{item.label}</div>
                      </div>
                    ))}
                  </div>

                  <Link
                    to={config.eventStats.ctaHref}
                    className="button-enchanced is-secondary"
                  >
                    <span className="button-v2-label">{config.eventStats.ctaLabel}</span>
                    <span className="button-v2-pulse" aria-hidden="true" />
                  </Link>
                </div>

                <div className="event-stats_images-grid">
                  {config.eventStats.images.map((img, idx) => (
                    <div
                      key={img.src}
                      className={`event-stats_image-wrapper decor-block--${idx + 1}`}
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        loading="lazy"
                        className="home-partners__decor-img"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Partner Logo Marquee */}
        <PartnerLogoMarquee variant="event" />

        {/* 9. Bottom CTA Row */}
        <section className="section_cta">
          <div className="padding-global padding-section-large">
            <div className="container-large">
              <div className="cta_component">
                <div className="cta_heading-wrapper">
                  <p className="event-tagline mb-3">{config.cta.tagline}</p>
                  <h2 className="heading-style-h4">{config.cta.heading}</h2>
                </div>

                <div className="cta_list">
                  {config.cta.cards.map((card) => (
                    <div key={card.label} className="cta_card">
                      <img
                        src={card.src}
                        alt={card.alt}
                        width={364}
                        height={240}
                        loading="lazy"
                        className="cta_image"
                      />
                      <div className="cta_button-wrapper">
                        {card.isTickets ? (
                          <button
                            type="button"
                            className="button-enchanced is-secondary get-tickets w-full"
                          >
                            <span className="button-v2-label">{card.label}</span>
                            <span className="button-v2-pulse" aria-hidden="true" />
                          </button>
                        ) : (
                          <Link
                            to={card.href || `/${slug}`}
                            className="button-enchanced is-primary-dark w-full"
                          >
                            <span className="button-v2-label">{card.label}</span>
                            <span className="button-v2-pulse" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Footer */}
      <Footer citySlug={slug} />
    </div>
  );
}
