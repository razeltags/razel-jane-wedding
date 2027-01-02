export interface StoryMilestone {
  year: string;
  title: string;
  description: string;
  image: string;
  video?: string;
  poster?: string;
  slides?: string[];
}

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  aspect: 'portrait' | 'landscape' | 'square';
}

export interface VenueDetails {
  id: 'ceremony' | 'reception';
  label: string;
  title: string;
  name: string;
  address: string;
  timeDisplay: string;
  note: string;
  startIso: string; // Asia/Manila ISO string with +08:00
  endIso: string;
  lat: number;
  lng: number;
  googleMapsUrl: string;
  wazeUrl: string;
  image: string;
}

export interface SponsorPair {
  ninong: string;
  ninang: string;
}

export interface SecondarySponsor {
  role?: 'Candle' | 'Veil' | 'Cord';
  subtitle?: string;
  male: string;
  female: string;
}

export interface ColorSwatch {
  name: string;
  hex: string;
  description: string;
}

export interface AttireLookbookItem {
  colorName: string;
  hex: string;
  category: 'Ladies' | 'Gentlemen';
  outfitLabel: string;
  image: string;
}

export interface GiftAccount {
  id: 'gcash' | 'maya' | 'bank';
  label: string;
  provider: string;
  accountName: string;
  accountNumber: string;
  branchOrNote?: string;
  qrImage?: string; // Place your QR image in /public/images/ and set e.g. '/images/qr-gcash.png'
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const weddingData = {
  couple: {
    groomFirst: 'Razel',
    groomFull: 'Razel Tagalog',
    brideFirst: 'Jane',
    brideFull: 'Jane Amamince',
    monogram: 'R & J',
    initials: { first: 'R', second: 'J' },
    hashtag: '',
    formalLine: 'Together with our beloved families, we joyfully invite you to celebrate the beginning of our lifelong commitment.',
    bibleVerse: {
      text: 'God has poured out His love into our hearts.',
      reference: 'Romans 5:5',
    },
  },

  date: {
    displayDate: 'Wednesday, 05 May 2027',
    shortDate: '05 • 05 • 2027',
    dayAndTime: 'Ceremony at 3:00 PM',
    locationSummary: 'Cebu City',
    /** Ceremony start in Asia/Manila (UTC+8) for the live countdown timer */
    ceremonyStartIso: '2027-05-05T15:00:00+08:00',
    rsvpDeadline: 'April 5, 2027',
  },

  media: {
    /** Place your MP3 at /public/music/libu-libong-buwan-tahanan-std.mp3 */
    backgroundMusicPath: './music/libu-libong-buwan-tahanan-std.mp3',
    musicTitle: 'Libu-Libong Buwan x Tahanan',
    heroImage:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85',
    coverBackgroundImage:
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1400&q=80',
  },

  story: [
    {
      year: '2024',
      title: 'MBA Classmates to Forever',
      description:
        'What began as simple interactions during our virtual MBA classes blossomed into something more. What first caught our minds soon won our hearts, and before we knew it, we had officially become a couple.',
      image: './images/mba-01.jpg',
      slides: [
        './images/mba-01.jpg',
        './images/mba-02.jpg?v=2',
        './images/mba-03.jpg?v=2',
        './images/mba-04.jpg',
        './images/mba-05.jpg?v=2',
        './images/mba-06.jpg',
        './images/mba-07.jpg',
        './images/mba-08.jpg',
        './images/mba-09.jpg',
        './images/mba-10.jpg',
        './images/mba-11.jpg',
        './images/mba-12.jpg',
        './images/mba-13.jpg',
        './images/mba-14.jpg',
      ],
    },
    {
      year: '2025',
      title: 'Travels & New Horizons',
      description:
        'They say you get to know someone better when you travel together. Every journey brought new adventures, deeper understanding, and cherished memories that drew our hearts even closer.',
      image: './images/travel-poster-v2.jpg',
      poster: './images/travel-poster-v2.jpg',
      video: './videos/travels-2025-full.mp4',
    },
    {
      year: '2026',
      title: 'The Proposal',
      description:
        'In a moment when time seemed to stand still, one question spoke what our hearts already knew—and began our promise of forever.',
      image: './images/proposal-2026.jpg',
      slides: ['./images/proposal-2026.jpg'],
    },
    {
      year: '2027',
      title: 'The Wedding',
      description:
        'Surrounded by our beloved family and friends, we joyfully exchange our vows and say “I do” on May 5, 2027—celebrating love, commitment, and the beginning of our forever.',
      image:
        'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
    },
  ] as StoryMilestone[],

  gallery: [
    {
      id: 'g1',
      src: './images/gallery-rings.jpg',
      alt: 'Gold wedding rings in a seafoam velvet box',
      caption: 'Two rings, one lifelong promise',
      aspect: 'portrait',
    },
    {
      id: 'g2',
      src: './images/gallery-tablescape.jpg',
      alt: 'Candlelit wedding reception table setting with aqua and gold accents',
      caption: 'Set for an unforgettable celebration',
      aspect: 'landscape',
    },
    {
      id: 'g3',
      src: './images/gallery-bouquet.jpg',
      alt: 'Bridal bouquet of white roses and eucalyptus with aqua silk ribbon',
      caption: 'Blooms for May 5, 2027',
      aspect: 'square',
    },
    {
      id: 'g4',
      src: './images/gallery-chapel-aisle.jpg',
      alt: 'Sunlit chapel aisle lined with white floral arrangements',
      caption: 'Walking toward forever',
      aspect: 'portrait',
    },
    {
      id: 'g5',
      src: './images/gallery-toast.jpg',
      alt: 'Sparkling champagne flutes beside white roses and candlelight',
      caption: 'A toast to love & new beginnings',
      aspect: 'landscape',
    },
    {
      id: 'g6',
      src: './images/gallery-cake.jpg',
      alt: 'Minimalist three-tier ivory wedding cake with soft gold and greenery',
      caption: 'Sweet moments ahead',
      aspect: 'square',
    },
  ] as GalleryPhoto[],

  venues: [
    {
      id: 'ceremony',
      label: '01 • THE CEREMONY',
      title: 'Holy Matrimony',
      name: "Archbishop's Palace Chapel",
      address: 'D. Jakosalem St, Cebu City',
      timeDisplay: 'Call Time: 2:30 PM  •  Processional: 3:00 PM',
      note: 'Please arrive at least 30 minutes early for parking and seating.',
      startIso: '2027-05-05T15:00:00+08:00',
      endIso: '2027-05-05T16:30:00+08:00',
      lat: 10.3065,
      lng: 123.8995,
      googleMapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Archbishop%27s+Palace+Chapel+D.+Jakosalem+St+Cebu+City',
      wazeUrl: 'https://waze.com/ul?ll=10.3065,123.8995&navigate=yes',
      image: './images/venue-chapel.jpg',
    },
    {
      id: 'reception',
      label: '02 • THE RECEPTION',
      title: 'Cocktails & Dinner',
      name: 'Circa 1900 Casa Dos Belvedere',
      address: 'Lahug, Cebu City',
      timeDisplay: 'Cocktails: 5:00 PM  •  Program & Dinner: 6:00 PM',
      note: 'On-site parking is available at Circa 1900 Casa Dos Belvedere.',
      startIso: '2027-05-05T17:00:00+08:00',
      endIso: '2027-05-05T22:00:00+08:00',
      lat: 10.327,
      lng: 123.9001,
      googleMapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Circa+1900+Casa+Dos+Belvedere+Lahug+Cebu+City',
      wazeUrl: 'https://waze.com/ul?ll=10.3270,123.9001&navigate=yes',
      image: './images/venue-reception.jpg',
    },
  ] as VenueDetails[],

  entourage: {
    isTbd: false,
    tbdMessage:
      'We are currently finalizing our beloved parents, principal sponsors (Ninongs & Ninangs), secondary sponsors, and bridal party. Please check back soon!',
    parentsOfGroom: ['Alejandro Tagalog', 'Sylvana Tagalog'],
    parentsOfBride: ['Renato Amamince', 'Anita Amamince'],
    principalSponsors: [
      { ninong: 'George Daan', ninang: 'Vicky Daan' },
      { ninong: 'Fidel Llave', ninang: 'Lourdes Llave' },
    ] as SponsorPair[],
    bestMan: 'John Patrick Seno',
    maidOfHonor: 'Jenelle Amamince',
    secondarySponsors: [
      {
        role: 'Candle',
        subtitle: 'To light our path',
        male: 'Esmeraldo Ybañez Jr.',
        female: 'Dianne Ybañez',
      },
      {
        role: 'Veil',
        subtitle: 'To clothe us as one',
        male: 'Jaynard Amamince',
        female: 'Johana Marie Amamince',
      },
      {
        role: 'Cord',
        subtitle: 'To bind us together',
        male: 'George Miguel Remotigue',
        female: 'Trish Janel Remotigue',
      },
    ] as SecondarySponsor[],
    groomsmen: [
      'Lee James Felisilda',
      'George Miguel Remotigue',
      'Auje Mark Tuquib',
    ],
    bridesmaids: [
      'Janette Amamince',
      'Reeva Calapatia',
      'Maria Camille Bote',
    ],
    bearers: [
      { role: 'Ring Bearer', name: 'Joshirou Jion Amamince' },
      { role: 'Coin Bearer', name: 'Lucas Alexriel Amamince' },
      { role: 'Bible Bearer', name: 'John Matthew Amamince' },
    ],
    flowerGirls: ['Maria Natalia Lucero'],
  },

  dressCode: {
    isTbd: false,
    tbdMessage:
      'We are currently finalizing our attire guide and wedding motif color palette. Stay tuned for updates!',
    title: 'Semi-Formal • Aqua Splash',
    subtitle:
      'We invite you to celebrate with us in shades of aqua, seafoam green, dusty blue, or muted teal.',
    ladies:
      'Modest midi or maxi dress with sleeves, elegant separates, or a dressy jumpsuit in our motif shades. Kindly avoid tube tops, sleeveless styles, or skimpy attire for the chapel ceremony.',
    gentlemen:
      'Colored Barong Tagalog or long-sleeved dress shirt in our motif shades, paired with dress trousers and dress shoes. Jackets and ties are optional.',
    chapelNote:
      'Archbishop’s Palace Chapel strictly requires decent, modest attire for all guests and entourage. Tube tops, sleeveless dresses, bare shoulders, and skimpy attire are strictly not allowed inside the chapel (a shawl or bolero may be worn over sleeveless outfits during the Mass and removed at the reception).',
    brideNote:
      'Our palette is a guide—no exact match needed! We kindly reserve pure white and ivory exclusively for the bride.',
    swatches: [
      { name: 'Aqua', hex: '#78C6C4', description: 'Main motif color' },
      { name: 'Seafoam Green', hex: '#A0CCC1', description: 'Soft coastal green' },
      { name: 'Dusty Blue', hex: '#9ABFD4', description: 'Breezy muted blue' },
      { name: 'Muted Teal', hex: '#438F91', description: 'Deep oceanic teal' },
    ] as ColorSwatch[],
    lookbook: [
      {
        colorName: 'Aqua',
        hex: '#78C6C4',
        category: 'Ladies',
        outfitLabel: 'Sleeved Chiffon Dress',
        image: './images/attire-aqua-sleeved.jpg',
      },
      {
        colorName: 'Seafoam Green',
        hex: '#A0CCC1',
        category: 'Ladies',
        outfitLabel: 'Maxi Dress with Shawl',
        image: './images/attire-seafoam-shawl-v2.jpg',
      },
      {
        colorName: 'Dusty Blue',
        hex: '#9ABFD4',
        category: 'Gentlemen',
        outfitLabel: 'Modern Colored Barong',
        image: './images/attire-dusty-blue.jpg',
      },
      {
        colorName: 'Muted Teal',
        hex: '#438F91',
        category: 'Gentlemen',
        outfitLabel: 'Long-Sleeved Dress Shirt',
        image: './images/attire-muted-teal.jpg',
      },
    ] as AttireLookbookItem[],
  },

  gifts: {
    isTbd: false,
    tbdMessage: 'GCash, Maya, and Bank Transfer details will be shared here soon.',
    note:
      "With all that we have, we've been truly blessed. Your presence and prayers are all that we request. However, if you desire to give nonetheless, a monetary gift is one we suggest as we begin our new home together.",
    accounts: [
      {
        id: 'gcash',
        label: 'GCash',
        provider: 'GCash • InstaPay QR',
        accountName: 'Razel Tagalog',
        accountNumber: '+63 995 980 ••••',
        branchOrNote:
          'Save or screenshot this QR code and upload it in GCash, Maya, or any InstaPay banking app.',
        qrImage: './images/qr-gcash.jpg',
      },
      {
        id: 'bank',
        label: 'Metrobank',
        provider: 'Metrobank • InstaPay QR',
        accountName: 'Razel Tagalog',
        accountNumber: 'Account ending in 6097',
        branchOrNote:
          'Save or screenshot this QR code and scan or upload via InstaPay from any bank or e-wallet.',
        qrImage: './images/qr-metrobank.jpg',
      },
    ] as GiftAccount[],
  },

  rsvp: {
    defaultWebhookUrl:
      'https://script.google.com/macros/s/AKfycbyi6sMbb85CqxRGCbLZkjnPun72UA0R61kCHcF-ua__8cl0FNWvQGXggwJ-ZCeLRf4NRA/exec',
    maxDefaultSeats: 1,
  },

  photoGallery: {
    /** Paste your deployed PhotoGalleryWebhook.gs Web App URL here to enable Instant-Live uploads */
    webhookUrl:
      'https://script.google.com/macros/s/AKfycbw5Mq09iygTk3PKxj3G9YT4IXGxT4fSCy8roit6g5PHHzfCKBbMw3C0psjWjUaOMdOi/exec',
    maxPhotosPerBatch: 5,
    shareUrl: 'https://razeltags.github.io/razel-jane-wedding/#captured-moments',
  },

  faqs: [
    {
      question: 'Are children invited to the wedding?',
      answer:
        'While we adore your little ones, we have chosen to make our celebration an intimate, mostly adults-only event—with the exception of our flower girls, bearers, and immediate family children named on the invitation.',
    },
    {
      question: 'Can I bring a plus-one?',
      answer:
        'Due to venue capacity, we can only accommodate the specific number of seats reserved on your personalized invitation link. Thank you so much for understanding!',
    },
    {
      question: 'Is parking available at both venues?',
      answer:
        "Yes! Both Archbishop's Palace Chapel and Circa 1900 offer on-site parking for guests.",
    },
    {
      question: 'What is an unplugged ceremony?',
      answer:
        'We warmly invite you to be fully present with us during the Mass. Kindly keep phones, cameras, and tablets tucked away during the ceremony so our official photo and video team can capture every moment unobstructed.',
    },
  ] as FaqItem[],

  generator: {
    /** Simple local PIN to access /generator */
    pin: '2027',
    defaultMessageTemplate: (guestName: string, seats: number, url: string) =>
      `Dearest ${guestName},\n\nWe are overjoyed to invite you to celebrate our wedding on ${weddingData.date.displayDate} in ${weddingData.date.locationSummary}!\n\nWe have reserved ${seats} ${seats === 1 ? 'seat' : 'seats'} in your honor. Tap the link below to open your personal invitation and kindly RSVP on or before ${weddingData.date.rsvpDeadline}:\n\n${url}\n\nWith love,\n${weddingData.couple.groomFirst} & ${weddingData.couple.brideFirst}`,
  },
};
