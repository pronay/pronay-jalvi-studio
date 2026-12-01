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
    category: 'Fine Jewellery & Horology',
    description:
      'Velvet-tray catalogue photo elevated into a candlelit evening gala shoot—preserving Colombian emerald facet depth, gold reflection accuracy, and chandelier bokeh.',
    beforeImage: '/images/cat_jewellery_before.jpg',
    beforeLabel: 'Velvet Tray Packshot',
    afterImage: '/images/cat_jewellery_after.jpg',
    afterLabel: 'High-Jewellery Gala Visual',
    turnaround: '24 Hours',
    savings: '94% vs Studio Shoot',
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
    savings: '88% vs Traditional Shoot',
    tags: ['Banarasi Silk', 'Gold Zari', 'Palace Courtyard', 'Vogue Editorial'],
    videoUrl: '/videos/real_video_saree.mp4'
  },
  {
    id: 'case-couture',
    title: 'Sculptural Crimson Velvet Couture',
    category: 'Haute Couture & Runway',
    description:
      'Ghost-mannequin corset shot restaged under dramatic Paris Fashion Week vertical spotlighting, preserving sculptural structure and deep crimson velvet texture.',
    beforeImage: '/images/cat_couture_before.jpg',
    beforeLabel: 'Mannequin Studio Shot',
    afterImage: '/images/cat_couture_after.jpg',
    afterLabel: 'Runway Spotlight Editorial',
    turnaround: '36 Hours',
    savings: '92% vs European Studio',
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
    savings: '89% vs Studio Shoot',
    tags: ['Crimson Satin', '24K Gold Casing', 'Dewy Beauty', 'Vogue Cosmetics'],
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
    savings: '89% vs Location Shoot',
    tags: ['Techwear', 'Origami Pleats', 'Tokyo Brutalism', 'GQ Style'],
    videoUrl: '/videos/real_video_menswear.mp4'
  },
  {
    id: 'case-d2c',
    title: 'D2C Ethnic Kurta & Floral Dupatta',
    category: 'D2C Apparel & Ethnic Wear',
    description:
      'Client hanger garment sample translated into an outdoor rose-petal courtyard shoot—matching handpainted print scale from 4K PDP gallery frames to 9:16 ads.',
    beforeImage: '/images/cat_d2c_before.jpg',
    beforeLabel: 'Client Hanger Sample',
    afterImage: '/images/cat_d2c_after.jpg',
    afterLabel: 'D2C Campaign Lookbook',
    turnaround: '48 Hours',
    savings: '89% vs Location Shoot',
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

export const v34Services = [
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
      'Pre-Filled Direct Brief Routing'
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

export const v34OfferingsPile = [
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
    label: 'Structured Lead Briefs',
    detail: 'Zero-leak inquiry capture logging exact deliverable scope and comfort bracket.',
    bg: '#FFFFFF',
    text: '#141413'
  }
];

export const v34ScopePills = [
  'AI Fashion / Product Shoots',
  'Boutique Showcase Capsule',
  'Interactive Website',
  'Shopify Storefront',
  'Business Ops / AI MVP',
  '3D & Motion Experience',
  'Product Role / Advisory'
];

export const v34BudgetOptions = [
  { id: 'boutique', label: '₹18.5k ($240) Boutique Special', value: 'Boutique Showcase Capsule (₹18,500 / $240)' },
  { id: 'sprint', label: '₹45k–₹55k ($580–$650) Launch Sprint', value: 'Launch / Web Sprint (₹45k–₹55k / $580–$650)' },
  { id: 'mvp', label: '₹70k+ ($890+) Product / Ops Build', value: 'Product Discovery & AI Ops Build (₹70k+ / $890+)' },
  { id: 'custom', label: 'Custom / Monthly Partner', value: 'Custom Scope / Advisory Partnership' }
];

export const v34Faqs = [
  {
    q: 'How fast can we kick off a sprint?',
    a: 'Submit your project brief right above. You hear directly from me—never an account middleman. Once received, we isolate your bottleneck and align on next steps within 24 hours.'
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
    a: 'Always open to the right problem. Select "Product Role / Advisory" in the enquiry form above—everything on this site demonstrates how I research, design, and ship.'
  }
];
