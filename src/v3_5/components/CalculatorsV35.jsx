import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, ExternalLink, RotateCcw } from 'lucide-react';
import { SHOOT, STORE, OPS, PLAN, SOURCES, range } from '../data/calcModelsV35';
import { SERVICES_V35, serviceById } from '../data/offerV35';
import { useMarket, getMarket, fmtMoney, priceOf, priceWithTax } from '../data/marketsV35';
import { setQuest, useQuest } from '../utils/questV35';
import { prefillBriefV35 } from '../utils/briefV35';
import { soundV35 } from '../utils/soundV35';
import { guideDone } from '../../v3_4/utils/guideV34';

// Four working calculators. Every number is the visitor's, a stated assumption, or a linked source.
// They estimate ranges and payback at the starting price; they never quote a final price.

const TABS = [
  { id: 'shoot', service: 'shoot', label: 'Shoot cost', q: 'What would a studio shoot cost me?' },
  { id: 'store', service: 'store', label: 'Store leaks', q: 'How much is my store losing?' },
  { id: 'ops', service: 'ops', label: 'Ops cost', q: 'What does manual work cost me?' },
  { id: 'plan', service: 'strategy', label: 'What first?', q: 'Which fix should come first?' }
];
const tabForQuest = (q) => (q === 'strategy' ? 'plan' : TABS.some((t) => t.id === q) ? q : 'shoot');

// Defaults follow the visitor's market (shoot day rates, order values, salaries...).
const defaults = (model, key, mk = getMarket()) => ({
  ...Object.fromEntries([...model.inputs, ...model.assumptions].map((f) => [f.key, f.def])),
  ...(mk.calc?.[key] || {})
});
// Benchmarks that are Indian; outside India their defaults become our stated estimates.
const INDIA_ONLY = ['razorpay', 'clickpost', 'dazzlerr'];
const n = (v) => Math.round(v).toLocaleString('en-IN');
const months = (m) => (Number.isFinite(m) ? m.toFixed(1) : '—');
const paybackText = (p) => {
  const lo = Math.min(p[0], p[1]);
  const hi = Math.max(p[0], p[1]);
  if (!Number.isFinite(lo)) return 'No payback on these numbers';
  if (!Number.isFinite(hi)) return `${months(lo)}+ months`;
  return months(lo) === months(hi) ? `${months(lo)} months` : `${months(lo)}–${months(hi)} months`;
};

const TAG = {
  input: { text: 'Your input', cls: 'bg-white/10 text-white/70' },
  assumption: { text: 'Assumption', cls: 'bg-amber-400/15 text-amber-200' },
  source: { text: 'Source', cls: 'bg-emerald-400/15 text-emerald-200' }
};

function Tag({ kind, source }) {
  const t = TAG[kind];
  if (kind === 'source' && source && SOURCES[source]) {
    return (
      <a
        href={SOURCES[source].url}
        target="_blank"
        rel="noreferrer"
        title={SOURCES[source].label}
        className={`pj-pixel inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wider hover:underline ${t.cls}`}
      >
        {t.text} <ExternalLink className="w-2.5 h-2.5" />
      </a>
    );
  }
  return <span className={`pj-pixel inline-block rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wider ${t.cls}`}>{t.text}</span>;
}

function NumberBox({ value, onChange, min, max, step, unit, label, id }) {
  const pre = unit === 'money';
  return (
    <div className="flex items-center h-11 rounded-xl bg-white/[0.06] ring-1 ring-white/10 focus-within:ring-white/40 px-3 gap-1.5 min-w-0">
      {pre && <span className="text-white/50 text-sm">{getMarket().symbol}</span>}
      <input
        id={id}
        type="number"
        inputMode="decimal"
        aria-label={label}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-0 bg-transparent text-white text-[15px] tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      {!pre && unit && <span className="text-white/50 text-xs whitespace-nowrap">{unit}</span>}
    </div>
  );
}

function Field({ f, value, onChange, kind: baseKind }) {
  const id = `calc-${f.key}`;
  const mk = getMarket();
  const localised = mk.id !== 'in' && INDIA_ONLY.includes(f.source);
  const kind = localised ? 'assumption' : baseKind;
  const noteText = localised ? `Our estimate for ${mk.name}; the published benchmark we use in India doesn’t apply here.` : f.note || f.help;
  const isRange = Array.isArray(f.def);
  return (
    <div className="min-w-0">
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <label htmlFor={isRange ? `${id}-lo` : id} className="text-[13px] text-white/80 leading-snug">
          {f.label}
        </label>
        <Tag kind={kind} source={localised ? null : f.source} />
      </div>
      {isRange ? (
        <div className="grid grid-cols-2 gap-2">
          {[0, 1].map((i) => (
            <NumberBox
              key={i}
              id={`${id}-${i ? 'hi' : 'lo'}`}
              label={`${f.label}, ${i ? 'high' : 'low'}`}
              value={value[i]}
              min={0}
              max={100}
              step={5}
              unit={i ? '% high' : '% low'}
              onChange={(v) => onChange(i ? [value[0], v] : [v, value[1]])}
            />
          ))}
        </div>
      ) : (
        <NumberBox id={id} label={f.label} value={value} onChange={onChange} min={f.min} max={f.max} step={f.step} unit={f.unit} />
      )}
      {noteText && <p className="text-[12px] text-white/50 mt-1.5 leading-snug">{noteText}</p>}
    </div>
  );
}

function Panel({ model, values, setValue, onReset, children }) {
  return (
    <div className="space-y-6 min-w-0">
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="pj-pixel text-[11px] uppercase tracking-[0.18em] text-white/60">Your numbers</h3>
          <button type="button" onClick={onReset} className="pj-key inline-flex items-center gap-1 text-[12px] text-white/50 hover:text-white">
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {model.inputs.map((f) => (
            <Field key={f.key} f={f} kind="input" value={values[f.key]} onChange={(v) => setValue(f.key, v)} />
          ))}
        </div>
      </div>
      {children}
      <details className="group rounded-2xl ring-1 ring-white/10 bg-white/[0.02]">
        <summary className="cursor-pointer list-none px-4 py-3 flex items-center justify-between gap-3">
          <span className="text-[13px] text-white/80">
            Assumptions <span className="text-white/45">({model.assumptions.length}) · tap to see or change</span>
          </span>
          <span className="pj-pixel text-white/50 text-xs group-open:rotate-90 transition-transform">▶</span>
        </summary>
        <div className="grid sm:grid-cols-2 gap-4 px-4 pb-4 pt-1">
          {model.assumptions.map((f) => (
            <Field key={f.key} f={f} kind={f.tag} value={values[f.key]} onChange={(v) => setValue(f.key, v)} />
          ))}
        </div>
      </details>
    </div>
  );
}

function Stat({ label, value, sub, accent }) {
  return (
    <div className="min-w-0">
      <div className="text-[12px] text-white/55 leading-snug">{label}</div>
      <div className="font-inter font-semibold tracking-tight text-[22px] sm:text-[26px] leading-tight tabular-nums" style={accent ? { color: accent } : undefined}>
        {value}
      </div>
      {sub && <div className="text-[12px] text-white/50 leading-snug mt-0.5">{sub}</div>}
    </div>
  );
}

function ResultCard({ accent, title, children, how, onAdd, added }) {
  return (
    <div className="rounded-3xl bg-[#0E0E12] ring-1 ring-white/10 p-5 sm:p-6 space-y-5 lg:sticky lg:top-24" style={{ boxShadow: `0 0 0 1px ${accent}22, 0 30px 80px -40px ${accent}66` }}>
      <div className="pj-pixel text-[11px] uppercase tracking-[0.18em]" style={{ color: accent }}>
        {title}
      </div>
      {children}
      {how && (
        <details className="group">
          <summary className="cursor-pointer list-none text-[12px] text-white/60 hover:text-white inline-flex items-center gap-1.5">
            <span className="pj-pixel group-open:rotate-90 transition-transform">▶</span> How this is calculated
          </summary>
          <ul className="mt-2 space-y-1.5 text-[12px] text-white/55 leading-snug list-disc pl-4">
            {how.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </details>
      )}
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={onAdd}
          data-testid="calc-add"
          className="pj-key h-11 px-4 inline-flex items-center gap-1.5 rounded-full text-[#050506] text-sm font-semibold"
          style={{ background: accent }}
        >
          {added ? <Check className="w-4 h-4" /> : null}
          {added ? 'Added to your brief' : 'Add these numbers to my brief'}
        </button>
        {added && (
          <a href="#project" className="h-11 px-4 inline-flex items-center gap-1.5 rounded-full ring-1 ring-white/25 text-white text-sm hover:bg-white/10">
            Go to brief <ArrowRight className="w-4 h-4" />
          </a>
        )}
      </div>
      <p className="text-[11px] text-white/40 leading-snug">Estimates, not a quote. The final quote depends on your requirement.</p>
    </div>
  );
}

const Insight = ({ children, accent }) => (
  <p className="text-[14px] text-white/85 leading-relaxed border-l-2 pl-3" style={{ borderColor: accent }}>
    {children}
  </p>
);

export default function CalculatorsV35({ onNavigate }) {
  const quest = useQuest();
  const mk = useMarket();
  const fmt = (x) => fmtMoney(x, mk);
  // How a starting price is built, in words, for the "how this is calculated" lines.
  const priceExpl = (id) => (mk.taxRate ? `${fmt(priceOf(id, mk))} + ${Math.round(mk.taxRate * 100)}% GST` : `${fmt(priceOf(id, mk))} starting price`);
  const tax = mk.taxRate ? ' incl. GST' : '';
  const [tab, setTab] = useState(() => tabForQuest(quest));
  const [shoot, setShoot] = useState(() => defaults(SHOOT, 'shoot', mk));
  const [store, setStore] = useState(() => defaults(STORE, 'store', mk));
  const [passed, setPassed] = useState({});
  const [ops, setOps] = useState(() => defaults(OPS, 'ops', mk));
  const [touched, setTouched] = useState({});
  const [added, setAdded] = useState({});
  const [plan, setPlan] = useState({});

  useEffect(() => {
    if (quest) setTab(tabForQuest(quest));
  }, [quest]);

  // A different market means different prices and benchmarks: start from its defaults.
  const firstMk = React.useRef(mk.id);
  useEffect(() => {
    if (firstMk.current === mk.id) return;
    firstMk.current = mk.id;
    setShoot(defaults(SHOOT, 'shoot', mk));
    setStore(defaults(STORE, 'store', mk));
    setOps(defaults(OPS, 'ops', mk));
    setPlan({});
    setAdded({});
  }, [mk]);

  const touch = (id) => {
    setTouched((t) => (t[id] ? t : { ...t, [id]: true }));
    setAdded((a) => (a[id] ? { ...a, [id]: false } : a));
    guideDone('tools-edit');
  };
  const setter = (id, set) => (key, v) => {
    set((s) => ({ ...s, [key]: v }));
    touch(id);
  };

  const shootR = useMemo(() => SHOOT.calc({ ...shoot, price: priceWithTax('shoot', mk) }), [shoot, mk]);
  const storeR = useMemo(() => STORE.calc({ ...store, price: priceWithTax('store', mk) }, passed), [store, passed, mk]);
  const opsR = useMemo(() => OPS.calc({ ...ops, price: priceWithTax('ops', mk) }), [ops, mk]);

  const mid = (r) => (r[0] + r[1]) / 2;
  // Shoot value: what a year of shoots saves vs a studio, spread per month (0 if the studio is cheaper).
  const shootSaving = shootR.coveredByCapsule ? shootR.saving : shootR.perImageGap * shootR.images;
  const shootMonthly = (Math.max(0, shootSaving) * (Number(plan.shootsYear ?? 4) || 0)) / 12;
  const planRows = useMemo(() => {
    const base = {
      shoot: { value: shootMonthly, from: 'Shoot cost' },
      store: { value: mid(storeR.monthly), from: 'Store leaks' },
      ops: { value: mid(opsR.monthly), from: 'Ops cost' }
    };
    return PLAN.options
      .map((o) => {
        const value = plan[`${o.id}Value`] ?? Math.round(base[o.id].value);
        const conf = plan[`${o.id}Conf`] ?? (touched[o.id] ? 'estimated' : 'guess');
        const weeks = plan[`${o.id}Weeks`] ?? o.weeks;
        const score = PLAN.score(Number(value) || 0, PLAN.confidence[conf], Number(weeks) || 0);
        return { ...o, value, conf, weeks, score, from: base[o.id].from, svc: serviceById(o.id) };
      })
      .sort((a, b) => b.score - a.score);
  }, [plan, shootR, storeR, opsR, touched, shootMonthly]);

  const accent = serviceById(TABS.find((t) => t.id === tab).service).color;

  const add = (id, service, lines) => {
    prefillBriefV35({ service, calc: lines.join('\n') });
    setAdded((a) => ({ ...a, [id]: true }));
    soundV35.coin();
  };

  const pick = (id) => {
    setTab(id);
    soundV35.select();
  };

  /* ------------------------------------------------------------ result blocks */
  const shootBlock = (
    <ResultCard
      accent={accent}
      title="Studio vs AI capsule"
      added={added.shoot}
      onAdd={() =>
        add('shoot', 'shoot', [
          `Shoot cost calculator: ${shoot.products} products × ${shoot.imagesPer} images + ${shoot.reels} reels = ${shootR.images} images`,
          `Studio estimate: ${fmt(shootR.studio)} (${shootR.days} studio day${shootR.days > 1 ? 's' : ''}, ~${shootR.studioDays} days start to finish)`,
          `AI capsule: ${fmt(shootR.capsule)}${tax} for 6 stills + 1 reel in 48h${shootR.coveredByCapsule ? '' : ' (needs more than the base capsule)'}`
        ])
      }
      how={[
        `Studio days = products ÷ products per day, rounded up = ${shootR.days}.`,
        `Each day = photographer + model + styling = ${fmt(Number(shoot.crewDay) + Number(shoot.modelDay) + Number(shoot.styleDay))}.`,
        `Studio total = days × day cost + images × retouching + reels × reel cost.`,
        `AI capsule = ${priceExpl('shoot')}${mk.taxRate ? ` = ${fmt(shootR.capsule)}` : ''} for 6 stills + 1 reel.`
      ]}
    >
      <div className="grid grid-cols-2 gap-4">
        <Stat label="Studio shoot, estimated" value={fmt(shootR.studio)} sub={`${n(shootR.images)} images · ~${shootR.studioDays} days`} />
        <Stat label="AI capsule, from" value={fmt(shootR.capsule)} sub={`6 stills + 1 reel · 48 hours${tax ? ` ·${tax}` : ''}`} accent={accent} />
        <Stat label="Studio, per image" value={fmt(shootR.studioPerImage)} sub="excluding reels" />
        <Stat label="Capsule, per still" value={fmt(shootR.capsulePerStill)} sub="reel included free" />
      </div>
      {shootR.coveredByCapsule ? (
        <Insight accent={accent}>
          The base capsule covers this. That&rsquo;s about <b>{fmt(shootR.saving)} less</b> than a studio day, delivered in 48 hours instead of ~{shootR.studioDays} days.
        </Insight>
      ) : shootR.perImageGap < 0 ? (
        <Insight accent={accent}>
          At {n(shootR.images)} images a studio is cheaper per image. The capsule wins when you need speed or want to test a look before booking a studio day: {fmt(shootR.capsule)} vs{' '}
          {fmt(Number(shoot.crewDay) + Number(shoot.modelDay) + Number(shoot.styleDay))} for one day.
        </Insight>
      ) : (
        <Insight accent={accent}>
          You need more than the base capsule (6 stills + 1 reel), and per image AI still comes out about {fmt(shootR.perImageGap)} cheaper. Bigger sets are quoted to your list.
        </Insight>
      )}
    </ResultCard>
  );

  const storeBlock = (
    <ResultCard
      accent={accent}
      title="Revenue at risk"
      added={added.store}
      onAdd={() =>
        add('store', 'store', [
          `Store leaks calculator: ${n(store.visitors)} visitors/month, ${store.cr}% conversion, ${fmt(store.aov)} AOV, ${store.codShare}% COD`,
          `Today: ~${n(storeR.orders)} orders, ${fmt(storeR.revenue)}/month; ~${(storeR.rtoRate * 100).toFixed(1)}% undelivered`,
          `Missing: ${storeR.leaks.map((l) => l.label).join('; ') || 'none'}`,
          `Estimated extra profit if fixed: ${range(storeR.monthly[0], storeR.monthly[1], fmt)}/month`,
          `Payback at ${fmt(storeR.cost)} (starting price${tax}): ${paybackText(storeR.payback)}`
        ])
      }
      how={[
        `Orders = visitors × conversion = ${n(storeR.orders)}. Revenue = orders × order value.`,
        `Undelivered rate = COD share × COD RTO + prepaid share × prepaid RTO = ${(storeR.rtoRate * 100).toFixed(1)}%.`,
        `Each unchecked fix adds its low–high conversion lift. Lifts are combined (not added) and capped at ${store.cap}%.`,
        `Extra profit = delivered revenue × combined lift × gross margin, plus RTOs avoided if COD isn’t confirmed yet.`,
        `Payback = ${fmt(storeR.cost)} (${priceExpl('store')}) ÷ monthly extra profit.`
      ]}
    >
      <div className="grid grid-cols-2 gap-4">
        <Stat label="Orders a month, today" value={n(storeR.orders)} sub={`${fmt(storeR.revenue)} revenue`} />
        <Stat label="Returned undelivered" value={`${(storeR.rtoRate * 100).toFixed(1)}%`} sub={`~${n(storeR.rtoOrders)} orders · ${fmt(storeR.rtoCost)} in shipping`} />
        <Stat label="Extra profit if fixed, a month" value={range(storeR.monthly[0], storeR.monthly[1], fmt)} accent={accent} sub={`${range(storeR.yearly[0], storeR.yearly[1], fmt)} a year`} />
        <Stat label="Payback at the starting price" value={paybackText(storeR.payback)} sub={`${fmt(storeR.cost)} ${mk.inclLabel}`} />
      </div>
      {storeR.leaks.length ? (
        <div>
          <div className="text-[12px] text-white/55 mb-2">Biggest leaks first</div>
          <ol className="space-y-2">
            {storeR.leaks.slice(0, 3).map((l, i) => (
              <li key={l.key} className="flex items-start justify-between gap-3 text-[13px]">
                <span className="text-white/85 leading-snug">
                  <span className="pj-pixel text-white/40 mr-1.5">{i + 1}</span>
                  {l.label}
                </span>
                <span className="tabular-nums text-white/70 whitespace-nowrap">~{fmt(l.monthly)}/mo</span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <Insight accent={accent}>
          Your basics are covered. Remaining gains would come from speed, merchandising or traffic, which a calculator can&rsquo;t guess. That&rsquo;s worth a look at your actual store.
        </Insight>
      )}
    </ResultCard>
  );

  const opsBlock = (
    <ResultCard
      accent={accent}
      title="The price of manual work"
      added={added.ops}
      onAdd={() =>
        add('ops', 'ops', [
          `Ops cost calculator: ${ops.orders} orders/day × ${ops.minutes} min, ${ops.people} people at ${fmt(ops.salary)}/month, ${ops.errorRate}% mistakes at ${fmt(ops.errorCost)}`,
          `Manual work: ${n(opsR.hours)} hours/month (${Math.round(opsR.load * 100)}% of team time), worth ${fmt(opsR.timeCost)}; mistakes ${fmt(opsR.errorCost)}/month`,
          `Estimated saving with one app: ${range(opsR.monthly[0], opsR.monthly[1], fmt)}/month`,
          `Payback at ${fmt(opsR.cost)} (starting price${tax}): ${paybackText(opsR.payback)}`
        ])
      }
      how={[
        `Manual hours = orders a day × working days × minutes ÷ 60 = ${n(opsR.hours)}.`,
        `Hourly cost = monthly cost per person ÷ (working days × hours) = ${fmt(opsR.hourly)}.`,
        `Mistakes = monthly orders × mistake rate = ${n(opsR.errors)}, each costing ${fmt(ops.errorCost)}.`,
        `Saving = time cost × time removed + mistake cost × mistakes prevented (low and high).`,
        `Payback = ${fmt(opsR.cost)} (${priceExpl('ops')}) ÷ monthly saving.`
      ]}
    >
      <div className="grid grid-cols-2 gap-4">
        <Stat label="Manual work a month" value={`${n(opsR.hours)} hrs`} sub={`${Math.round(opsR.load * 100)}% of your team’s time · ${fmt(opsR.timeCost)}`} />
        <Stat label="Mistakes a month" value={n(opsR.errors)} sub={`${fmt(opsR.errorCost)} to fix`} />
        <Stat label="Saving with one app, a month" value={range(opsR.monthly[0], opsR.monthly[1], fmt)} accent={accent} sub={`${range(opsR.hoursSaved[0], opsR.hoursSaved[1], n)} hours back`} />
        <Stat label="Payback at the starting price" value={paybackText(opsR.payback)} sub={`${fmt(opsR.cost)} ${mk.inclLabel}`} />
      </div>
      <Insight accent={accent}>
        {opsR.biggest === 'time'
          ? `Most of the cost is time: about ${range(opsR.peopleFreed[0], opsR.peopleFreed[1], (x) => x.toFixed(1))} of a person freed for selling or service instead of copy-paste.`
          : `Mistakes cost you more than the time does. Required fields and one shared order list are where an app pays back first.`}
        {opsR.load > 0.85 ? ' Your team is near full capacity on manual work alone, so growth will need either hires or a system.' : ''}
      </Insight>
    </ResultCard>
  );

  const setPlanVal = (k, v) => setPlan((p) => ({ ...p, [k]: v }));
  const top = planRows[0];
  const planBlock = (
    <div className="space-y-6 min-w-0 lg:col-span-2">
      <p className="text-[14px] text-white/70 max-w-2xl leading-relaxed">
        Values come from the other three calculators (edit them there or here). Pick how sure you are of each number. The fix with the best value, adjusted for certainty and time to first result, goes first.
      </p>
      <div className="overflow-x-auto -mx-1 px-1">
        <table className="w-full min-w-[560px] text-left text-[13px]">
          <thead className="text-white/50 text-[12px]">
            <tr>
              <th className="font-normal py-2 pr-3">Fix</th>
              <th className="font-normal py-2 pr-3">Monthly value ({mk.symbol})</th>
              <th className="font-normal py-2 pr-3">How sure?</th>
              <th className="font-normal py-2 pr-3">Weeks to first result</th>
              <th className="font-normal py-2 text-right">Score</th>
            </tr>
          </thead>
          <tbody>
            {planRows.map((r, i) => (
              <tr key={r.id} className="border-t border-white/10" data-testid={`plan-row-${r.id}`}>
                <td className="py-3 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="pj-pixel text-white/40">{i + 1}</span>
                    <span className="w-2 h-2 rounded-full" style={{ background: r.svc.color }} />
                    <span className="text-white/90">{r.svc.name}</span>
                  </div>
                  <div className="text-[11px] text-white/45 mt-0.5 pl-7">from {r.from}</div>
                </td>
                <td className="py-3 pr-3 w-36">
                  <NumberBox label={`${r.svc.name} monthly value`} value={r.value} min={0} step={1000} unit="money" onChange={(v) => setPlanVal(`${r.id}Value`, v)} />
                </td>
                <td className="py-3 pr-3">
                  <select
                    aria-label={`${r.svc.name}: how sure are you?`}
                    value={r.conf}
                    onChange={(e) => setPlanVal(`${r.id}Conf`, e.target.value)}
                    className="h-11 rounded-xl bg-white/[0.06] ring-1 ring-white/10 text-white px-2 text-[13px] outline-none"
                  >
                    <option value="measured" className="bg-[#111]">Measured (×0.9)</option>
                    <option value="estimated" className="bg-[#111]">Estimated (×0.6)</option>
                    <option value="guess" className="bg-[#111]">A guess (×0.35)</option>
                  </select>
                </td>
                <td className="py-3 pr-3 w-28">
                  <NumberBox label={`${r.svc.name} weeks to first result`} value={r.weeks} min={0} step={0.5} unit="wks" onChange={(v) => setPlanVal(`${r.id}Weeks`, v)} />
                </td>
                <td className="py-3 text-right tabular-nums text-white/85">{n(r.score)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end">
        <div className="space-y-2">
          <p className="text-[12px] text-white/50">
            Score = monthly value × how sure ÷ (1 + weeks ÷ 4). A fix that pays in a month beats a bigger one that pays in a quarter.
          </p>
          <label className="flex items-center gap-2 text-[12px] text-white/60">
            Shoots a year (for the shoot value)
            <span className="w-24">
              <NumberBox label="Shoots a year" value={plan.shootsYear ?? 4} min={0} step={1} onChange={(v) => setPlanVal('shootsYear', v)} />
            </span>
          </label>
        </div>
      </div>
      <div className="rounded-3xl bg-[#0E0E12] ring-1 ring-white/10 p-5 sm:p-6 space-y-4" style={{ boxShadow: `0 30px 80px -40px ${top.svc.color}66` }}>
        <div className="pj-pixel text-[11px] uppercase tracking-[0.18em]" style={{ color: top.svc.color }}>
          Start here
        </div>
        {top.score > 0 ? (
          <p className="text-lg sm:text-xl text-white leading-snug">
            <b>{top.svc.name}</b> first: about {fmt(top.value)} a month, first result in ~{top.weeks} week{Number(top.weeks) === 1 ? '' : 's'}.
            {planRows[1].score > top.score * 0.8 ? ` ${planRows[1].svc.name} is a close second, so a short strategy call would settle it.` : ''}
          </p>
        ) : (
          <p className="text-lg text-white leading-snug">Fill in at least one calculator and the plan ranks itself. If nothing stands out, that&rsquo;s what a strategy call is for.</p>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="calc-add"
            onClick={() =>
              add('plan', 'strategy', [
                'Priority plan (score = monthly value × confidence ÷ (1 + weeks ÷ 4)):',
                ...planRows.map((r, i) => `${i + 1}. ${r.svc.name}: ${fmt(r.value)}/month, ${r.conf}, ${r.weeks} weeks → ${n(r.score)}`)
              ])
            }
            className="pj-key h-11 px-4 inline-flex items-center gap-1.5 rounded-full text-[#050506] text-sm font-semibold"
            style={{ background: top.svc.color }}
          >
            {added.plan && <Check className="w-4 h-4" />}
            {added.plan ? 'Added to your brief' : 'Add this plan to my brief'}
          </button>
          {added.plan && (
            <a href="#project" className="h-11 px-4 inline-flex items-center gap-1.5 rounded-full ring-1 ring-white/25 text-white text-sm hover:bg-white/10">
              Go to brief <ArrowRight className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );

  const checks = (
    <div>
      <h3 className="pj-pixel text-[11px] uppercase tracking-[0.18em] text-white/60 mb-3">Which of these does your store already do?</h3>
      <ul className="space-y-2">
        {STORE.checks.map((c) => {
          const on = !!passed[c.key];
          return (
            <li key={c.key}>
              <label className={`flex items-start gap-3 rounded-xl px-3 py-2.5 ring-1 cursor-pointer transition-colors ${on ? 'ring-white/25 bg-white/[0.06]' : 'ring-white/10 hover:bg-white/[0.03]'}`}>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={(e) => {
                    setPassed((p) => ({ ...p, [c.key]: e.target.checked }));
                    touch('store');
                    soundV35.tap();
                  }}
                  className="mt-1 w-4 h-4 accent-sky-400 shrink-0"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[13px] text-white/90 leading-snug">{c.label}</span>
                    <Tag kind={c.source ? 'source' : 'assumption'} source={c.source} />
                  </span>
                  <span className="block text-[12px] text-white/50 leading-snug mt-0.5">
                    {c.why} {c.lift ? `Assumed lift if fixed: ${c.lift[0]}–${c.lift[1]}%.` : ''}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );

  const current = TABS.find((t) => t.id === tab);

  return (
    <section id="tools" className="relative bg-[#050506] text-white pt-20 sm:pt-28 pb-16 sm:pb-24 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-10">
        <div className="max-w-3xl">
          <span className="pj-pixel text-[11px] uppercase tracking-[0.2em] text-white/55 block mb-3">Calculators · your numbers</span>
          <h2 className="font-inter text-[34px] sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.05]">
            Do the maths <span className="font-instrument italic font-normal text-white/80">before you pay anyone.</span>
          </h2>
          <p className="text-[15px] sm:text-base text-white/65 mt-4 leading-relaxed">
            Four working calculators. Every number is tagged as <Tag kind="input" />, <Tag kind="assumption" /> or <Tag kind="source" /> with a link, and you can change all of them. They show ranges and the payback at the starting price, never a final quote.
          </p>
        </div>

        <div role="tablist" aria-label="Calculators" className="mt-8 sm:mt-10 grid grid-cols-2 sm:flex gap-2">
          {TABS.map((t) => {
            const svc = serviceById(t.service);
            const on = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                data-testid={`calc-tab-${t.id}`}
                onClick={() => pick(t.id)}
                className={`pj-key text-left rounded-2xl px-4 py-3 ring-1 transition-colors ${on ? 'bg-white/[0.07]' : 'ring-white/10 hover:bg-white/[0.04]'}`}
                style={on ? { boxShadow: `inset 0 0 0 1px ${svc.color}` } : undefined}
              >
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: svc.color }} />
                  <span className="pj-pixel text-[12px] uppercase tracking-wider text-white">{t.label}</span>
                  {quest === t.service && <span className="hidden sm:inline pj-pixel text-[10px] text-white/50">· your pick</span>}
                </span>
                <span className="block text-[12px] text-white/55 mt-1 leading-snug">{t.q}</span>
              </button>
            );
          })}
        </div>

        <div role="tabpanel" aria-label={current.label} className="mt-8 grid lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-10 items-start" data-guide="tools-edit">
          {tab === 'shoot' && (
            <>
              <Panel model={SHOOT} values={shoot} setValue={setter('shoot', setShoot)} onReset={() => setShoot(defaults(SHOOT, 'shoot', mk))} />
              {shootBlock}
            </>
          )}
          {tab === 'store' && (
            <>
              <Panel model={STORE} values={store} setValue={setter('store', setStore)} onReset={() => { setStore(defaults(STORE, 'store', mk)); setPassed({}); }}>
                {checks}
              </Panel>
              {storeBlock}
            </>
          )}
          {tab === 'ops' && (
            <>
              <Panel model={OPS} values={ops} setValue={setter('ops', setOps)} onReset={() => setOps(defaults(OPS, 'ops', mk))} />
              {opsBlock}
            </>
          )}
          {tab === 'plan' && planBlock}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3 text-[13px] text-white/55">
          <span>Not your problem?</span>
          {SERVICES_V35.filter((s) => s.id !== current.service).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setQuest(s.id);
                pick(tabForQuest(s.id));
              }}
              className="pj-key rounded-full px-3 h-9 ring-1 ring-white/15 hover:bg-white/[0.06] text-white/80"
            >
              “{s.problem}”
            </button>
          ))}
          <button type="button" onClick={() => onNavigate?.('services')} className="underline underline-offset-4 hover:text-white">
            See all prices
          </button>
        </div>
      </div>
    </section>
  );
}
