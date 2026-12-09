// Isolated V3.4 Studio Data — Zero personal email, phone, dialer, WhatsApp, or LinkedIn metadata exposed.

// Option 1 Config: Paste your deployed Google Apps Script Web App URL below
// (or set VITE_GOOGLE_SCRIPT_URL in Vercel Environment Variables).
export const GOOGLE_SCRIPT_URL =
  import.meta.env.VITE_GOOGLE_SCRIPT_URL || 'PASTE_YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';

export const v34Profile = {
  name: 'Pronay Jalvi',
  first: 'PRONAY',
  last: 'JALVI',
  location: 'Mumbai',
  availability: 'Taking select projects & product collaborations · Q1 2027'
};

export const v34Cases = [
  {
    id: 'case-jewellery',
    title: '18K Gold & Emerald Statement Necklace',
    category: 'Fine Jewellery',
    description:
      'Velvet-tray catalogue photo elevated into a candlelit evening gala shoot—preserving Colombian emerald facet depth, gold reflection accuracy, and chandelier bokeh.',
    beforeImage: '/images/cat_jewellery_before.jpg',
    beforeLabel: 'Velvet Tray Packshot',
    afterImage: '/images/cat_jewellery_after.jpg',
    afterLabel: 'High-Jewellery Gala Visual',
    turnaround: '24 Hours',
    savings: '~94% cheaper than a studio shoot',
    tags: ['Colombian Emerald', '18K Gold', 'Diamond Facets', 'Gala Editorial'],
    videoUrl: '/videos/video_jewellery.mp4'
  },
  {
    id: 'case-saree',
    title: 'Royal Emerald Banarasi Silk Saree',
    category: 'Ethnic & Heritage Silk',
    description:
      'Single folded garment packshot transported into a golden-hour Udaipur courtyard film set—retaining authentic Banarasi silk drape and gold zari border weave.',
    beforeImage: '/images/cat_saree_before.jpg',
    beforeLabel: 'Folded Garment Sample',
    afterImage: '/images/cat_saree_after.jpg',
    afterLabel: 'Palace Courtyard Editorial',
    turnaround: '48 Hours',
    savings: '~88% cheaper than a studio shoot',
    tags: ['Banarasi Silk', 'Gold Zari', 'Palace Courtyard', 'Magazine Editorial'],
    videoUrl: '/videos/real_video_saree.mp4'
  },
  {
    id: 'case-couture',
    title: 'Sculptural Crimson Velvet Couture',
    category: 'Haute Couture & Runway',
    description:
      'Ghost-mannequin corset shot restaged under dramatic runway-style vertical spotlighting, preserving sculptural structure and deep crimson velvet texture.',
    beforeImage: '/images/cat_couture_before.jpg',
    beforeLabel: 'Mannequin Studio Shot',
    afterImage: '/images/cat_couture_after.jpg',
    afterLabel: 'Runway Spotlight Editorial',
    turnaround: '36 Hours',
    savings: '~92% cheaper than a studio shoot',
    tags: ['Velvet Couture', 'Runway Walk', 'Spotlight', 'High-Fashion'],
    videoUrl: '/videos/real_video_corset.mp4'
  },
  {
    id: 'case-lipstick',
    title: 'Velvet Crimson 24K Gold Lipstick',
    category: 'Luxury Cosmetics & Beauty',
    description:
      'Clinical hardware packshot turned into a warm dewy beauty campaign—matching exact satin crimson pigment on skin across stills and vertical motion.',
    beforeImage: '/images/cat_lipstick_before.jpg',
    beforeLabel: 'Product Tube Packshot',
    afterImage: '/images/cat_lipstick_after.jpg',
    afterLabel: 'Beauty Editorial Campaign',
    turnaround: '24 Hours',
    savings: '~89% cheaper than a studio shoot',
    tags: ['Crimson Satin', '24K Gold Casing', 'Dewy Beauty', 'Beauty Editorial'],
    videoUrl: '/videos/video_lipstick.mp4'
  },
  {
    id: 'case-streetwear',
    title: 'Origami Architectural Techwear',
    category: 'Contemporary Streetwear',
    description:
      'Unstyled technical outer shell placed inside a brutalist concrete pavilion walk, capturing matte fabric response, origami pleat geometry, and real motion drape.',
    beforeImage: '/images/cat_streetwear_before.jpg',
    beforeLabel: 'Ghost Mannequin Sample',
    afterImage: '/images/cat_streetwear_after.jpg',
    afterLabel: 'Architectural Lookbook',
    turnaround: '48 Hours',
    savings: '~89% cheaper than a location shoot',
    tags: ['Techwear', 'Origami Pleats', 'Concrete Brutalism', 'Menswear Editorial'],
    videoUrl: '/videos/real_video_menswear.mp4'
  },
  {
    id: 'case-d2c',
    title: 'D2C Ethnic Kurta & Floral Dupatta',
    category: 'D2C Apparel & Ethnic Wear',
    description:
      'Hanger garment sample translated into an outdoor rose-petal courtyard shoot—matching handpainted print scale from 4K product-page frames to 9:16 ads.',
    beforeImage: '/images/cat_d2c_before.jpg',
    beforeLabel: 'Hanger Sample',
    afterImage: '/images/cat_d2c_after.jpg',
    afterLabel: 'D2C Campaign Lookbook',
    turnaround: '48 Hours',
    savings: '~89% cheaper than a location shoot',
    tags: ['D2C Launch', 'Handpainted Floral', 'Royal Courtyard', 'Editorial Lighting'],
    videoUrl: '/videos/video_d2c.mp4'
  }
];

export const v34ChessTrackRecord = [
  {
    id: 'king',
    pieceType: 'king',
    title: 'Pronay Jalvi',
    subtitle: 'Product Thinking · Engineering Foundation',
    period: '2018 – Present',
    company: 'Core Architecture',
    gridX: 0,
    gridZ: 0,
    summary:
      'B.E. Electrical & Electronics Engineering paired with Certified Product Management (CPM). Bridges qualitative buyer insight, brand aesthetics, and production web & AI software.',
    outcomes: [
      'Discovery-to-deployment execution without multi-agency handoff lag',
      'Ships interactive Three.js storefronts & AI-assisted internal ops apps',
      'Fluent across English, Hindi, Marathi & Bengali'
    ]
  },
  {
    id: 'queen',
    pieceType: 'queen',
    title: 'HUL @ OLIVER',
    subtitle: 'Account Executive · Campaign Delivery',
    period: 'Feb 2023 – May 2023',
    company: 'OLIVER Agency (Hindustan Unilever)',
    gridX: 1,
    gridZ: -1,
    summary:
      'Delivered high-velocity e-commerce, YouTube, and social creative across 10+ Hindustan Unilever campaigns in Mumbai under strict brand governance.',
    outcomes: [
      '10+ HUL digital & e-commerce rollouts shipped on schedule',
      'Turned campaign performance feedback directly into creative revisions',
      'Aligned senior creative leads & brand stakeholders seamlessly'
    ]
  },
  {
    id: 'rook',
    pieceType: 'rook',
    title: 'Bhoomi Farms',
    subtitle: 'Consumer Discovery · Brand Positioning',
    period: 'Nov 2021 – Dec 2022',
    company: 'Bhoomi Farms · Bengaluru',
    gridX: -1,
    gridZ: -1,
    summary:
      'Spoke directly with 60+ buyers weekly to map real purchasing hesitation, service gaps, and retention triggers—feeding grounded truth back into product and brand tweaks.',
    outcomes: [
      '60+ weekly customer discovery calls across active cohorts',
      'Distilled raw qualitative objections into service improvements',
      'Managed positioning updates and local community campaigns'
    ]
  },
  {
    id: 'bishop',
    pieceType: 'bishop',
    title: 'MONKe',
    subtitle: 'Co-Founder · Storefront & GTM',
    period: 'Jul 2019 – Dec 2020',
    company: 'MONKe · Mumbai',
    gridX: -1,
    gridZ: 1,
    summary:
      'Co-founded a D2C consumer label from scratch—owning storefront usability, Amazon Seller Central analytics, and lean paid acquisition under real P&L constraints.',
    outcomes: [
      'Built end-to-end storefront UX & buyer checkout flows',
      'Priced and positioned catalog using Seller Central conversion data',
      'First-hand founder accountability for ROAS and cash runway'
    ]
  },
  {
    id: 'knight',
    pieceType: 'knight',
    title: 'Founder Advisory',
    subtitle: 'Jewellery · Apparel · FMCG · Agri',
    period: 'Aug 2023 – Aug 2024',
    company: 'Independent Consultant',
    gridX: 1,
    gridZ: 1,
    summary:
      'Partnered with emerging founders across fine jewellery, sustainable fashion, FMCG, and agri-tech to launch packaging systems, paid landers, and digital identities.',
    outcomes: [
      'Packaged launch identities & exhibition booth touchpoints',
      'Built fast social lead-capture pages for early traction',
      'Tuned deliverables for agile boutique & startup budgets'
    ]
  },
  {
    id: 'pawn',
    pieceType: 'pawn',
    title: 'Systems & Film Ops',
    subtitle: 'Cognizant · AM Infotronix · Smart House',
    period: '2018 – 2021',
    company: 'Tech Support, IT Workflows & Film Sets',
    gridX: 0,
    gridZ: 1.4,
    summary:
      'Handled 100+ monthly technical resolutions at Cognizant (ITAM), structured 5+ ticketing pipelines in Bitrix & Freshdesk at AM Infotronix, and produced 2 short-film sets at Smart House.',
    outcomes: [
      'Systems root-cause rigor combined with on-set lighting & camera craft',
      'Designed clean multi-team ticketing & SLA pipelines',
      'Executed tight-turnaround film productions on budget'
    ]
  }
];

// Single source of truth for the four services. The hero 3D roles, the pricing
// cards, the "mix & match" tray and the brief form all read from here.
export const v34Services = [
  {
    id: 'brand',
    role: 'Artist',
    title: 'Brand & AI Shoots',
    tagline: 'On-model campaign stills, 9:16 reels and packaging, made from your plain product photos.',
    summary:
      'On-model campaign stills, 9:16 reels and packaging made from your plain product photos—in about 48 hours, without a ₹1L+ studio day.',
    iconColor: '#FF5D3A',
    shape: 'burst',
    items: [
      '4K on-model campaign stills',
      '9:16 reels for ads & Instagram',
      'Jewellery, saree & beauty lookbooks',
      'Packaging & visual identity'
    ],
    price: 'From ₹16,999 + GST',
    priceNote: '6 stills + 1 reel in 48h',
    scope: 'AI shoots & brand visuals',
    budgetId: 'boutique',
    demo: { target: 'atelier-envelope', label: 'Try the AI shoot demo' }
  },
  {
    id: 'web',
    role: 'Engineer',
    title: 'Websites & 3D Experiences',
    tagline: 'Storefronts and sites that answer buyer doubts on screen—with interactive 3D where it earns attention.',
    summary:
      'Storefronts and sites that answer buyer doubts on screen, load fast on mobile, and use interactive 3D (like this page) where it earns attention.',
    iconColor: '#0E9F6E',
    shape: 'browser',
    items: [
      'Shopify & D2C storefronts',
      'Brand & service websites',
      'Interactive 3D & motion, like this site',
      'Fast mobile product pages'
    ],
    price: 'From ₹43,999 + GST',
    priceNote: 'final quote after scoping',
    scope: 'Website or storefront',
    budgetId: 'sprint',
    demo: { target: 'showcase-web', label: 'Try the storefront demo' }
  },
  {
    id: 'product',
    role: 'Operator',
    title: 'Ops Systems & AI Tools',
    tagline: 'One calm app for the orders, leads and approvals now scattered across chats, sheets and email.',
    summary:
      'One calm app for the orders, leads and approvals your team loses across chat groups, spreadsheets and email—AI-assisted where it saves real hours.',
    iconColor: '#2548FF',
    shape: 'app',
    items: [
      'Order, lead & fulfilment dashboards',
      'AI-assisted internal tool MVPs',
      'CRM & ticketing automation',
      'Spreadsheet-to-app rebuilds'
    ],
    price: 'From ₹70,999 + GST',
    priceNote: 'final quote after our first call',
    scope: 'Ops system or AI tool',
    budgetId: 'mvp',
    demo: { target: 'showcase-ops', label: 'Try the ops app demo' }
  },
  {
    id: 'strategy',
    role: 'Strategist',
    title: 'Product Strategy & PM',
    tagline: 'Customer discovery, drop-off audits and go-to-market maths, so you build what buyers actually want.',
    summary:
      'Customer discovery, drop-off audits and go-to-market maths—so you build what buyers actually want. Also open to founding-PM roles.',
    iconColor: '#6D28D9',
    shape: 'cube',
    items: [
      'Customer discovery & interviews',
      'Drop-off & conversion audits',
      'Go-to-market & unit economics',
      'Fractional or founding PM roles'
    ],
    price: 'Custom or monthly + GST',
    priceNote: 'audits or retainers',
    scope: 'Product strategy / PM role',
    budgetId: 'custom',
    demo: { target: 'manifesto', label: 'See how I work' }
  }
];

export const v34OfferingsPile = [
  {
    label: 'AI Editorial Shoots',
    detail: 'Photorealistic 4K campaign stills created straight from phone shots or flat-lays.',
    scope: 'AI shoots & brand visuals',
    bg: '#FFE7DE',
    text: '#141413'
  },
  {
    label: '9:16 Ad & Runway Reels',
    detail: 'Uncropped vertical video for Instagram Reels and Meta ads.',
    scope: 'AI shoots & brand visuals',
    bg: '#FF5D3A',
    text: '#FFFFFF'
  },
  {
    label: '₹16,999+ Boutique Capsule',
    detail: 'Starter pack for growing labels: 6 campaign stills + 1 vertical reel in 48 hours.',
    scope: 'AI shoots & brand visuals',
    budgetId: 'boutique',
    bg: '#F5A623',
    text: '#141413'
  },
  {
    label: 'Interactive 3D Websites',
    detail: 'Smooth Three.js experiences that make products tangible before checkout.',
    scope: 'Interactive 3D / motion',
    bg: '#141413',
    text: '#C8FFE8'
  },
  {
    label: 'Storefront CRO',
    detail: 'Product pages that answer shipping, fit and proof doubts upfront to lift conversion.',
    scope: 'Website or storefront',
    bg: '#0E9F6E',
    text: '#FFFFFF'
  },
  {
    label: 'Unified Ops Cockpit',
    detail: 'Custom CRM & dispatch software replacing ad-hoc sheets and scattered threads.',
    scope: 'Ops system or AI tool',
    bg: '#2548FF',
    text: '#FFFFFF'
  },
  {
    label: 'AI-Assisted MVPs',
    detail: 'Working customer-facing tools or internal dashboards, shipped in lean sprints.',
    scope: 'Ops system or AI tool',
    bg: '#E6ECFF',
    text: '#141413'
  },
  {
    label: 'Customer Bottleneck Audit',
    detail: 'Structured discovery sessions that find why buyers stall—before any redesign begins.',
    scope: 'Product strategy / PM role',
    bg: '#DCFCE7',
    text: '#141413'
  },
  {
    label: 'Brand & Packaging Kits',
    detail: 'Cohesive logos, unboxing collateral and exhibition lookbooks, ready for print.',
    scope: 'AI shoots & brand visuals',
    bg: '#FEF3C7',
    text: '#141413'
  },
  {
    label: 'Lead Capture Forms',
    detail: 'Enquiry forms that log scope and budget straight into your sheet or CRM—like the brief below.',
    scope: 'Website or storefront',
    bg: '#FFFFFF',
    text: '#141413'
  }
];

export const v34ScopePills = [
  'AI shoots & brand visuals',
  'Website or storefront',
  'Interactive 3D / motion',
  'Ops system or AI tool',
  'Product strategy / PM role'
];

export const v34BudgetOptions = [
  { id: 'boutique', label: 'From ₹16,999', hint: 'AI shoot capsule · + GST', value: 'Boutique AI shoot capsule (from ₹16,999 + GST)' },
  { id: 'sprint', label: 'From ₹43,999', hint: 'Website sprint · + GST', value: 'Launch / web sprint (from ₹43,999 + GST)' },
  { id: 'mvp', label: 'From ₹70,999', hint: 'Ops or product build · + GST', value: 'Product discovery & ops build (from ₹70,999 + GST)' },
  { id: 'custom', label: 'Custom or monthly', hint: 'Advisory or retainer', value: 'Custom scope / advisory partnership' },
  { id: 'unsure', label: 'Not sure yet', hint: "We'll scope it together", value: 'Not sure yet' }
];

export const v34Faqs = [
  {
    q: 'Can I see past client work?',
    a: 'This page is the portfolio. The AI shoots, the ops app and the storefront comparison above are working demos of what I would build for you, so you can try the work before you commit. My career history is on the Experience board.'
  },
  {
    q: 'How fast can we start?',
    a: 'Send the brief below. I reply personally within 24 hours—never through an account manager—and we agree on scope and next steps in that first reply.'
  },
  {
    q: 'What does the ₹16,999 boutique capsule include?',
    a: 'Built for emerging and exhibition labels: 6 high-resolution 4K campaign images plus 1 uncropped 9:16 reel, delivered in 48 hours with full commercial rights. Prices are plus GST. The "from" is for bigger drops: more looks, extra reels or packaging are quoted on top, so the price fits your scope instead of capping it.'
  },
  {
    q: 'Do you build websites and internal tools, not just campaigns?',
    a: 'Yes. With an engineering degree, a consumer-startup co-founding stint and product-management training, I build everything from 3D storefronts to the custom ops tools that replace messy spreadsheets.'
  },
  {
    q: 'Are you open to product manager or founding PM roles?',
    a: 'Yes, for the right problem. Pick "Product strategy / PM role" in the brief below—everything on this page shows how I research, design and ship.'
  }
];
