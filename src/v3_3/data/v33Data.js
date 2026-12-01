import { beforeAfterCases } from '../../data/portfolioData';

// Grounded V3.3 Portfolio Data — Live-Ready Edition (Q1 2027)
// Strictly grounded in Pronay Jalvi's verified experience & portfolio assets.

export const v33Profile = {
  name: 'Pronay Jalvi',
  first: 'PRONAY',
  last: 'JALVI',
  email: 'pronayjalvi@gmail.com',
  phoneDisplay: '+91 99874 15051',
  phoneRaw: '919987415051',
  location: 'Mumbai',
  linkedinUrl: 'https://www.linkedin.com/in/pronayjalvi',
  availability: 'Taking select projects & product collaborations · Q1 2027'
};

const caseCopyOverrides = {
  'case-jewellery': {
    description:
      'Velvet-tray catalogue photo elevated into a candlelit evening gala shoot—preserving Colombian emerald facet depth, gold reflection accuracy, and chandelier bokeh.',
    beforeLabel: 'Velvet Tray Packshot',
    afterLabel: 'High-Jewellery Gala Visual'
  },
  'case-saree': {
    description:
      'Single folded garment packshot transported into a golden-hour Udaipur courtyard film set—retaining authentic Banarasi silk drape and gold zari border weave.',
    beforeLabel: 'Folded Garment Sample',
    afterLabel: 'Palace Courtyard Editorial'
  },
  'case-couture': {
    description:
      'Ghost-mannequin corset shot restaged under dramatic Paris Fashion Week vertical spotlighting, preserving sculptural structure and deep crimson velvet texture.',
    beforeLabel: 'Mannequin Studio Shot',
    afterLabel: 'Runway Spotlight Editorial'
  },
  'case-lipstick': {
    description:
      'Clinical hardware packshot turned into a warm dewy beauty campaign—matching exact satin crimson pigment on skin across stills and vertical motion.',
    beforeLabel: 'Product Tube Packshot',
    afterLabel: 'Beauty Editorial Campaign'
  },
  'case-streetwear': {
    description:
      'Unstyled technical outer shell placed inside a brutalist concrete pavilion walk, capturing matte fabric response, origami pleat geometry, and real motion drape.',
    beforeLabel: 'Ghost Mannequin Sample',
    afterLabel: 'Architectural Lookbook'
  },
  'case-d2c': {
    description:
      'Client hanger garment sample translated into an outdoor rose-petal courtyard shoot—matching handpainted print scale from 4K PDP gallery frames to 9:16 ads.',
    beforeLabel: 'Client Hanger Sample',
    afterLabel: 'D2C Campaign Lookbook'
  }
};

export const v33Cases = beforeAfterCases.map((item) => ({
  ...item,
  ...(caseCopyOverrides[item.id] || {})
}));

export const v33ChessTrackRecord = [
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

export const v33Services = [
  {
    id: 'brand',
    title: 'Brand & AI Shoots',
    tagline: 'Editorial campaign stills & reels produced directly from raw samples.',
    iconColor: '#FF5D3A',
    shape: 'burst',
    items: [
      '4K On-Model Editorial Campaigns',
      'Uncropped 9:16 Runway & Ad Reels',
      'Jewellery, Saree & Beauty Lookbooks',
      'Packaging & Visual Identity'
    ]
  },
  {
    id: 'web',
    title: 'Websites & Storefronts',
    tagline: 'Conversion-focused sites that answer buyer doubts and capture inquiries.',
    iconColor: '#0E9F6E',
    shape: 'browser',
    items: [
      'Interactive Brand & Portfolio Sites',
      'Shopify & D2C Storefront CRO',
      'High-Speed Mobile Product Pages',
      'Context-Aware WhatsApp Lead Flows'
    ]
  },
  {
    id: 'product',
    title: 'Product & Ops Systems',
    tagline: 'Custom internal software structured around how your team actually fulfills.',
    iconColor: '#2548FF',
    shape: 'app',
    items: [
      'User Discovery & Drop-Off Audits',
      'Unified Lead & Fulfillment Dashboards',
      'AI-Assisted Internal Tool MVPs',
      'CRM & Ticketing Automation'
    ]
  },
  {
    id: 'motion',
    title: 'Motion & Interactive 3D',
    tagline: 'Memorable WebGL and tactile browser craft visitors actually play with.',
    iconColor: '#6D28D9',
    shape: 'cube',
    items: [
      'Three.js & Interactive 3D Scenes',
      'Scroll-Driven Narrative Choreography',
      'Haptic UI & Tactile Sound Design',
      'Playable Product Demonstrations'
    ]
  }
];

export const v33OfferingsPile = [
  {
    label: 'AI Editorial Shoots',
    detail: 'Photorealistic 4K campaign stills created straight from phone shots or flat-lays.',
    bg: '#FFE7DE',
    text: '#141413'
  },
  {
    label: '9:16 Ad & Runway Reels',
    detail: 'Uncropped vertical video creatives engineered for Instagram Reels and Meta Ads.',
    bg: '#FF5D3A',
    text: '#FFFFFF'
  },
  {
    label: '₹18.5k Boutique Capsule',
    detail: 'Starter pack for growing labels: 6 campaign stills + 1 vertical reel in 48 hours.',
    bg: '#F5A623',
    text: '#141413'
  },
  {
    label: 'Interactive 3D Websites',
    detail: 'Smooth Three.js web experiences that make products tangible before checkout.',
    bg: '#141413',
    text: '#C8FFE8'
  },
  {
    label: 'Storefront CRO',
    detail: 'High-clarity PDPs that remove hidden shipping/fit doubts to lift conversion.',
    bg: '#0E9F6E',
    text: '#FFFFFF'
  },
  {
    label: 'Unified Ops Cockpit',
    detail: 'Custom CRM & dispatch software replacing ad-hoc sheets and scattered threads.',
    bg: '#2548FF',
    text: '#FFFFFF'
  },
  {
    label: 'AI-Assisted MVPs',
    detail: 'Working customer-facing tools or internal dashboards shipped in lean sprint cycles.',
    bg: '#E6ECFF',
    text: '#141413'
  },
  {
    label: 'Customer Bottleneck Audit',
    detail: 'Structured discovery sessions isolating why buyers stall before any redesign begins.',
    bg: '#DCFCE7',
    text: '#141413'
  },
  {
    label: 'Brand & Packaging Kits',
    detail: 'Cohesive logos, unboxing collateral, and exhibition lookbooks ready for print.',
    bg: '#FEF3C7',
    text: '#141413'
  },
  {
    label: 'Instant WhatsApp Briefs',
    detail: 'Zero-leak inquiry routing pre-filled with SKU, budget bracket, and context.',
    bg: '#FFFFFF',
    text: '#141413'
  }
];

export const v33ScopePills = [
  'AI Fashion / Product Shoots',
  'Boutique Showcase Capsule',
  'Interactive Website',
  'Shopify Storefront',
  'Business Ops / AI MVP',
  '3D & Motion Experience',
  'Product Role / Advisory'
];

export const v33BudgetOptions = [
  { id: 'boutique', label: '₹18.5k ($240) Boutique Special', value: 'Boutique Showcase Capsule (₹18,500 / $240)' },
  { id: 'sprint', label: '₹45k–₹55k ($580–$650) Launch Sprint', value: 'Launch / Web Sprint (₹45k–₹55k / $580–$650)' },
  { id: 'mvp', label: '₹70k+ ($890+) Product / Ops Build', value: 'Product Discovery & AI Ops Build (₹70k+ / $890+)' },
  { id: 'custom', label: 'Custom / Monthly Partner', value: 'Custom Scope / Advisory Partnership' }
];

export const v33Faqs = [
  {
    q: 'How fast can we kick off a sprint?',
    a: 'Select what you’re building above or start a chat on WhatsApp. You speak directly with me—never an account middleman. We isolate your core bottleneck, agree on a realistic budget bracket, and begin within 24 hours.'
  },
  {
    q: 'What does the ₹18,500 ($240) Boutique tier actually include?',
    a: 'Designed specifically for emerging and exhibition labels: 6 high-resolution 4K campaign images plus 1 uncropped 9:16 vertical motion reel delivered in 48 hours with full commercial rights.'
  },
  {
    q: 'Do you build custom websites and internal apps, not just campaigns?',
    a: 'Yes. With an engineering degree, consumer startup co-founding experience, and Product Management training, I handle everything from WebGL storefronts to custom operations tools that replace messy spreadsheets.'
  },
  {
    q: 'Are you open to Product Manager or Founding PM collaborations?',
    a: 'Always open to the right problem. Pick "Product Role / Advisory" above or message me on LinkedIn (/in/pronayjalvi)—everything on this site demonstrates how I research, design, and ship.'
  }
];
