// One source of truth for what is sold, at what starting price, and how it is labelled.
// Every price is a starting point plus GST; the final quote depends on the requirement.
export const GST_RATE = 0.18;

export const SERVICES_V35 = [
  {
    id: 'shoot',
    role: 'The Artist',
    name: 'AI shoots & brand visuals',
    problem: 'My product photos look cheap',
    includes: '6 campaign stills + 1 vertical reel',
    from: 16999,
    time: '48 hours',
    timeNote: 'for the base capsule',
    extra: 'More looks, reels or packaging are quoted on top.',
    color: '#FF5D3A',
    legacyScope: 'AI shoots & brand visuals',
    legacyBudgetId: 'boutique'
  },
  {
    id: 'store',
    role: 'The Engineer',
    name: 'Websites & storefronts',
    problem: 'Buyers leave my store',
    includes: 'A storefront or site that answers buyer doubts',
    from: 43999,
    time: 'Quoted after scoping',
    timeNote: '',
    extra: 'Pages, integrations and 3D are scoped to your store.',
    color: '#38BDF8',
    legacyScope: 'Website or storefront',
    legacyBudgetId: 'sprint'
  },
  {
    id: 'ops',
    role: 'The Operator',
    name: 'Ops systems & AI tools',
    problem: 'Orders live in four WhatsApp groups',
    includes: 'One app for orders, leads or approvals',
    from: 70999,
    time: 'Scoped on our first call',
    timeNote: '',
    extra: 'Modules, users and automations are scoped to your team.',
    color: '#818CF8',
    legacyScope: 'Ops system or AI tool',
    legacyBudgetId: 'mvp'
  },
  {
    id: 'strategy',
    role: 'The Strategist',
    name: 'Product strategy & PM',
    problem: 'Not sure what to build next',
    includes: 'Audits, discovery or a monthly retainer',
    from: null,
    priceText: 'Custom or monthly',
    time: 'Audits or retainers',
    timeNote: '',
    extra: 'Also open to founding PM roles.',
    color: '#34D399',
    legacyScope: 'Product strategy / PM role',
    legacyBudgetId: 'custom'
  }
];

export const serviceById = (id) => SERVICES_V35.find((s) => s.id === id);

export const formatINR = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export const priceLabel = (s) => (s.from ? `From ${formatINR(s.from)} + GST` : `${s.priceText} + GST`);

export const withGst = (n) => n * (1 + GST_RATE);
