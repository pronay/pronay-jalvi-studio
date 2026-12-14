// The four calculators: inputs, assumptions (with where each default comes from) and the maths.
// Every function is pure so the numbers can be tested and explained line by line.
import { GST_RATE, SERVICES_V35 } from './offerV35';

export const SOURCES = {
  baymard: { label: 'Baymard Institute, cart abandonment research', url: 'https://baymard.com/blog/cart-abandonment-rate' },
  deloitte: { label: 'Deloitte × Google, “Milliseconds Make Millions”', url: 'https://web.dev/case-studies/milliseconds-make-millions' },
  spiegel: { label: 'Spiegel Research Center, online reviews and sales', url: 'https://spiegel.medill.northwestern.edu/how-online-reviews-influence-sales/' },
  razorpay: { label: 'Razorpay, cash on delivery in India', url: 'https://razorpay.com/blog/cash-on-delivery/' },
  clickpost: { label: 'ClickPost, ecommerce RTO statistics India', url: 'https://www.clickpost.ai/blog/ecommerce-rto-statistics-india' },
  dazzlerr: { label: 'Dazzlerr, pricing a commercial photoshoot in India', url: 'https://www.dazzlerr.com/the-ultimate-guide-to-pricing-a-commercial-photoshoot-in-india/' }
};

const price = (id) => SERVICES_V35.find((s) => s.id === id).from;
export const startingPriceWithGst = (id) => price(id) * (1 + GST_RATE);

const clampNum = (v, min = 0, max = Infinity) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};

/* ------------------------------------------------------------------ 1. Shoot cost: studio vs AI */
export const SHOOT = {
  inputs: [
    { key: 'products', label: 'Products to shoot', unit: 'products', def: 12, min: 1, max: 2000, step: 1 },
    { key: 'imagesPer', label: 'Finished images per product', unit: 'images', def: 4, min: 1, max: 20, step: 1 },
    { key: 'reels', label: 'Vertical reels needed', unit: 'reels', def: 2, min: 0, max: 50, step: 1 }
  ],
  assumptions: [
    { key: 'crewDay', label: 'Photographer + studio, per day', unit: 'money', def: 25000, min: 0, step: 1000, tag: 'source', source: 'dazzlerr', note: 'Catalogue shoot days are quoted at roughly ₹20,000–50,000.' },
    { key: 'modelDay', label: 'Model, per day', unit: 'money', def: 15000, min: 0, step: 1000, tag: 'source', source: 'dazzlerr', note: 'Mid-level commercial models: roughly ₹15,000–50,000 a day.' },
    { key: 'styleDay', label: 'Styling, hair and make-up, per day', unit: 'money', def: 8000, min: 0, step: 500, tag: 'source', source: 'dazzlerr', note: 'Stylist and make-up artist from about ₹3,000 each a day.' },
    { key: 'perDay', label: 'Products shot per studio day', unit: 'products', def: 15, min: 1, step: 1, tag: 'assumption', note: 'On-model with outfit or set changes. Flat-lays go much faster.' },
    { key: 'editPer', label: 'Retouching, per finished image', unit: 'money', def: 300, min: 0, step: 50, tag: 'assumption', note: 'Varies with retouch depth.' },
    { key: 'reelCost', label: 'Studio reel (shoot + edit), each', unit: 'money', def: 10000, min: 0, step: 1000, tag: 'assumption', note: 'If shot on the same day by a videographer.' },
    { key: 'leadDays', label: 'Booking + delivery time around the shoot', unit: 'days', def: 12, min: 0, step: 1, tag: 'assumption', note: 'Scheduling, casting and post-production.' }
  ],
  calc(v) {
    const products = clampNum(v.products, 1);
    const images = products * clampNum(v.imagesPer, 1);
    const days = Math.ceil(products / clampNum(v.perDay, 1));
    const dayCost = clampNum(v.crewDay) + clampNum(v.modelDay) + clampNum(v.styleDay);
    const studio = days * dayCost + images * clampNum(v.editPer) + clampNum(v.reels) * clampNum(v.reelCost);
    const studioPerImage = (days * dayCost + images * clampNum(v.editPer)) / images;
    const studioDays = days + clampNum(v.leadDays);
    const capsule = v.price ?? startingPriceWithGst('shoot'); // 6 stills + 1 reel
    const capsulePerStill = capsule / 6;
    const coveredByCapsule = images <= 6 && clampNum(v.reels) <= 1;
    return {
      images,
      days,
      studio,
      studioPerImage,
      studioDays,
      capsule,
      capsulePerStill,
      coveredByCapsule,
      saving: coveredByCapsule ? studio - capsule : null,
      perImageGap: studioPerImage - capsulePerStill
    };
  }
};

/* ------------------------------------------------------------------ 2. Store leaks: revenue at risk */
export const STORE = {
  inputs: [
    { key: 'visitors', label: 'Store visitors a month', unit: 'visits', def: 20000, min: 100, step: 1000 },
    { key: 'cr', label: 'Conversion rate', unit: '%', def: 1.2, min: 0.05, max: 30, step: 0.1 },
    { key: 'aov', label: 'Average order value', unit: 'money', def: 1500, min: 50, step: 100 },
    { key: 'codShare', label: 'Orders paid cash on delivery', unit: '%', def: 55, min: 0, max: 100, step: 5 }
  ],
  assumptions: [
    { key: 'codRto', label: 'COD orders returned undelivered (RTO)', unit: '%', def: 25, min: 0, max: 90, step: 1, tag: 'source', source: 'razorpay', note: 'COD RTO commonly 25–30% in India; ClickPost measured 37.5% for D2C COD in FY26.' },
    { key: 'prepaidRto', label: 'Prepaid orders returned undelivered', unit: '%', def: 4, min: 0, max: 50, step: 1, tag: 'source', source: 'clickpost', note: 'Prepaid RTO roughly 2–5%.' },
    { key: 'rtoCost', label: 'Cost of one RTO (shipping both ways + packing)', unit: 'money', def: 150, min: 0, step: 10, tag: 'assumption', note: 'Your courier rates decide this.' },
    { key: 'margin', label: 'Gross margin on a sale', unit: '%', def: 45, min: 1, max: 95, step: 1, tag: 'assumption', note: 'Turns extra revenue into extra profit, so the payback is honest.' },
    { key: 'cap', label: 'Most the fixes together can lift conversion', unit: '%', def: 30, min: 0, max: 100, step: 5, tag: 'assumption', note: 'A ceiling so stacked fixes never add up to a fantasy.' }
  ],
  // Each check: what's missing and the conversion lift assumed if it is fixed (low–high, relative).
  checks: [
    { key: 'costs', label: 'Shipping and COD fees are shown before checkout', lift: [3, 8], source: 'baymard', why: 'Extra costs are the No. 1 reason shoppers abandon: 40% of abandoners who meant to buy.' },
    { key: 'speed', label: 'Product pages load in under 3 seconds on mobile', lift: [2, 8], source: 'deloitte', why: 'A 0.1s faster mobile site lifted retail conversion 8.4% in the Deloitte × Google study.' },
    { key: 'reviews', label: 'Reviews show on product pages', lift: [3, 10], source: 'spiegel', why: 'Products with 5 reviews were 270% likelier to be bought than products with none.' },
    { key: 'photos', label: 'On-model or in-use photos from several angles', lift: [2, 6], tag: 'assumption', why: 'Shoppers can’t touch the product; photos carry the proof.' },
    { key: 'checkout', label: 'Checkout takes 3 steps or fewer, no forced account', lift: [2, 6], source: 'baymard', why: '17% of abandoners blame a long or complicated checkout.' },
    { key: 'trust', label: 'Secure-payment and support signals near the buy button', lift: [1, 4], source: 'baymard', why: '19% of abandoners didn’t trust the site with card details.' },
    { key: 'returns', label: 'Returns or exchange policy is clear on the product page', lift: [1, 3], tag: 'assumption', why: 'Removes the “what if it doesn’t fit” doubt before purchase.' },
    { key: 'codConfirm', label: 'COD orders are confirmed (WhatsApp or OTP) and prepaid is nudged', rto: [15, 30], tag: 'assumption', why: 'Confirming COD and nudging prepaid cuts undelivered orders; assumed 15–30% fewer RTOs.' }
  ],
  calc(v, passed) {
    const visitors = clampNum(v.visitors, 0);
    const cr = clampNum(v.cr, 0, 100) / 100;
    const aov = clampNum(v.aov, 0);
    const cod = clampNum(v.codShare, 0, 100) / 100;
    const margin = clampNum(v.margin, 1, 100) / 100;
    const orders = visitors * cr;
    const revenue = orders * aov;
    const rtoRate = cod * (clampNum(v.codRto, 0, 100) / 100) + (1 - cod) * (clampNum(v.prepaidRto, 0, 100) / 100);
    const rtoOrders = orders * rtoRate;
    const rtoLostRevenue = rtoOrders * aov;
    const rtoCost = rtoOrders * clampNum(v.rtoCost);
    const delivered = revenue - rtoLostRevenue;

    const cap = clampNum(v.cap, 0, 100) / 100;
    const failed = STORE.checks.filter((c) => c.lift && !passed[c.key]);
    const combine = (i) => Math.min(cap, 1 - failed.reduce((p, c) => p * (1 - c.lift[i] / 100), 1));
    const lift = [combine(0), combine(1)];
    const extraProfit = lift.map((l) => delivered * l * margin); // monthly
    const leaks = failed
      .map((c) => ({ ...c, monthly: delivered * ((c.lift[0] + c.lift[1]) / 200) * margin }))
      .sort((a, b) => b.monthly - a.monthly);

    const codCheck = STORE.checks.find((c) => c.key === 'codConfirm');
    const rtoSaving = passed.codConfirm
      ? [0, 0]
      : codCheck.rto.map((r) => {
          const fewer = rtoOrders * (r / 100);
          return fewer * clampNum(v.rtoCost) + fewer * aov * margin;
        });
    if (!passed.codConfirm) leaks.push({ ...codCheck, monthly: (rtoSaving[0] + rtoSaving[1]) / 2 });
    leaks.sort((a, b) => b.monthly - a.monthly);

    const monthly = [extraProfit[0] + rtoSaving[0], extraProfit[1] + rtoSaving[1]];
    const cost = v.price ?? startingPriceWithGst('store');
    return {
      orders,
      revenue,
      rtoRate,
      rtoOrders,
      rtoLostRevenue,
      rtoCost,
      lift,
      monthly,
      yearly: monthly.map((m) => m * 12),
      leaks,
      cost,
      payback: monthly.map((m) => (m > 0 ? cost / m : Infinity))
    };
  }
};

/* ------------------------------------------------------------------ 3. Ops cost: the price of manual work */
export const OPS = {
  inputs: [
    { key: 'orders', label: 'Orders or requests a day', unit: 'a day', def: 40, min: 1, step: 5 },
    { key: 'minutes', label: 'Minutes of manual work per order', unit: 'min', def: 12, min: 0, max: 240, step: 1, help: 'Copying between WhatsApp, sheets and email, confirming, updating status.' },
    { key: 'people', label: 'People handling orders', unit: 'people', def: 3, min: 1, step: 1 },
    { key: 'salary', label: 'Monthly cost per person', unit: 'money', def: 25000, min: 0, step: 1000 },
    { key: 'errorRate', label: 'Orders with a mistake', unit: '%', def: 3, min: 0, max: 100, step: 0.5, help: 'Wrong item, wrong address, a missed follow-up.' },
    { key: 'errorCost', label: 'Cost of one mistake', unit: 'money', def: 400, min: 0, step: 50, help: 'Re-shipping, refunds, goodwill.' }
  ],
  assumptions: [
    { key: 'days', label: 'Working days a month', unit: 'days', def: 26, min: 1, max: 31, step: 1, tag: 'assumption', note: 'Six-day weeks.' },
    { key: 'hours', label: 'Working hours a day, per person', unit: 'hours', def: 8, min: 1, max: 16, step: 1, tag: 'assumption', note: 'Used to turn salary into an hourly cost.' },
    { key: 'timeCut', label: 'Manual time one app removes', unit: '% low–high', def: [40, 65], tag: 'assumption', note: 'Orders captured once, statuses update themselves, no copy-paste between tools.' },
    { key: 'errorCut', label: 'Mistakes one app prevents', unit: '% low–high', def: [50, 80], tag: 'assumption', note: 'Required fields, one source of truth, automatic reminders.' }
  ],
  calc(v) {
    const days = clampNum(v.days, 1);
    const ordersMonth = clampNum(v.orders) * days;
    const hours = (ordersMonth * clampNum(v.minutes)) / 60;
    const capacity = clampNum(v.people, 1) * days * clampNum(v.hours, 1);
    const hourly = clampNum(v.salary) / (days * clampNum(v.hours, 1));
    const timeCost = hours * hourly;
    const errors = ordersMonth * (clampNum(v.errorRate, 0, 100) / 100);
    const errorCost = errors * clampNum(v.errorCost);
    const tc = v.timeCut || [40, 65];
    const ec = v.errorCut || [50, 80];
    const monthly = [0, 1].map((i) => timeCost * (clampNum(tc[i], 0, 100) / 100) + errorCost * (clampNum(ec[i], 0, 100) / 100));
    const hoursSaved = [0, 1].map((i) => hours * (clampNum(tc[i], 0, 100) / 100));
    const cost = v.price ?? startingPriceWithGst('ops');
    return {
      ordersMonth,
      hours,
      capacity,
      load: hours / capacity,
      hourly,
      timeCost,
      errors,
      errorCost,
      monthly,
      yearly: monthly.map((m) => m * 12),
      hoursSaved,
      peopleFreed: hoursSaved.map((h) => h / (days * clampNum(v.hours, 1))),
      biggest: timeCost >= errorCost ? 'time' : 'mistakes',
      cost,
      payback: monthly.map((m) => (m > 0 ? cost / m : Infinity))
    };
  }
};

/* ------------------------------------------------------------------ 4. Priority planner */
export const PLAN = {
  options: [
    { id: 'shoot', weeks: 0.5, note: 'Base capsule delivered in 48 hours.' },
    { id: 'store', weeks: 5, note: 'Typical store build or fix, scoped per store.' },
    { id: 'ops', weeks: 6, note: 'Typical first version of an ops app, scoped per team.' }
  ],
  confidence: { measured: 0.9, estimated: 0.6, guess: 0.35 },
  // Score = monthly benefit × confidence ÷ (1 + weeks to first result ÷ 4). Shown to the visitor as is.
  score(monthly, conf, weeks) {
    return (monthly * conf) / (1 + weeks / 4);
  }
};

// Plain-language range: "₹12,000–18,000"
export const range = (lo, hi, fmt) => (Math.round(lo) === Math.round(hi) ? fmt(lo) : `${fmt(lo)}–${fmt(hi).replace(/^[^\d]+/, '')}`);
