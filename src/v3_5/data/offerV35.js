// One source of truth for what is sold, at what starting price, and how it is labelled.
// Every price is a starting point plus GST; the final quote depends on the requirement.
import { getMarket, fmtMoney, priceOf } from './marketsV35';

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

// Market-aware: India shows rupees + GST; other markets show their own price without tax.
export const priceLabel = (s, m = getMarket()) => {
  const p = priceOf(s.id, m);
  return p ? `From ${fmtMoney(p, m)}${m.taxSuffix}` : `${s.priceText}${m.taxSuffix}`;
};

export const withGst = (n) => n * (1 + GST_RATE);

const pricesAnswer = (m) => {
  const p = (id) => fmtMoney(priceOf(id, m), m);
  if (m.id === 'in') {
    return 'Every price is a starting price plus 18% GST. AI shoots start at ₹16,999 + GST for 6 campaign stills and 1 vertical reel in 48 hours. Websites and storefronts start at ₹43,999 + GST, ops systems and AI tools at ₹70,999 + GST, and strategy is custom or monthly. The final quote depends on your requirement, and you get it in writing before any work starts.';
  }
  return `Prices are shown for ${m.name} in ${m.currency}. AI shoots start at ${p('shoot')} for 6 campaign stills and 1 vertical reel in 48 hours, delivered worldwide. Websites and storefronts start at ${p('store')}, ops systems and AI tools at ${p('ops')}, and strategy is custom or monthly. Prices exclude any local taxes. The final quote depends on your requirement, and you get it in writing, in your currency, before any work starts.`;
};

export const faqsFor = (m = getMarket()) => [{ q: 'What do the prices include?', a: pricesAnswer(m) }, ...FAQ_V35.slice(1)];

export const FAQ_V35 = [
  { q: 'What do the prices include?', a: '' },
  {
    q: 'How accurate are the calculators?',
    a: 'They are estimates, not promises. Every number is either yours, an assumption I state, or a published source you can open. Change any of them and the result updates. They show ranges, never a single “you will earn” number, and they never quote a final price.'
  },
  {
    q: 'Can I see past client work?',
    a: 'The shoots, the ops app and the storefront on this page are working samples of what I would build for you, so you can try the work before you commit. They use demo data, not client results. My career history is in the Experience section.'
  },
  {
    q: 'How fast can we start?',
    a: 'Send the brief below. I reply personally within 24 hours and we agree on scope and next steps in that first reply.'
  },
  {
    q: 'Do you build websites and internal tools, not just shoots?',
    a: 'Yes. With an engineering degree, a consumer-startup co-founding stint and product-management training, I build everything from storefronts to the ops tools that replace messy spreadsheets and WhatsApp groups.'
  },
  {
    q: 'Are you open to product manager or founding PM roles?',
    a: 'Yes, for the right problem. Pick “Product strategy & PM” in the brief below.'
  }
];
