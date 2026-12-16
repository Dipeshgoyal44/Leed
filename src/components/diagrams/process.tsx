// Diagrams for the LEED Process domain. All 340 units wide, drawn with the shared kit.
import React from 'react';
import { Svg, Box, Arrow, T, Lines, Badge, Tick, Icon, C, RADIUS } from './kit';

type P = Record<string, unknown>;

export function ThreeWheres({ lettered }: P) {
  const cols = [
    { icon: 'pin', h: 'Where', s: ['site, patterns', 'of development'], l: 'A' },
    { icon: 'crane', h: 'How', s: ['construction', '& materials'], l: 'B' },
    { icon: 'gear', h: 'How it runs', s: ['operation over', 'its whole life'], l: 'C' },
  ];
  return (
    <Svg w={340} h={150} title="Three sources of a building's impact" desc="Three panels: Where it is built (site and patterns of development); How it is built (construction and materials); How it runs (operation over its whole life).">
      {cols.map((c, i) => {
        const x = 4 + i * 112;
        return (
          <g key={c.h}>
            <Box x={x} y={8} w={104} h={136} stroke={C.accent} />
            {lettered ? <Badge x={x + 18} y={24} label={c.l as string} /> : null}
            <Icon name={c.icon} x={x + 38} y={26} size={28} color={C.accent} />
            <T x={x + 52} y={82} size={15} weight={700} anchor="middle">{c.h}</T>
            <Lines x={x + 52} y={104} lines={c.s} size={12.5} />
          </g>
        );
      })}
    </Svg>
  );
}

export function LeedTraits() {
  const items = [
    { icon: 'hand', h: 'Voluntary', s: ['teams choose it;', 'not a code'] },
    { icon: 'coins', h: 'Market-driven', s: ['owners and', 'tenants want it'] },
    { icon: 'people', h: 'Consensus-based', s: ['written with', 'members'] },
  ];
  return (
    <Svg w={372} h={140} title="Three traits of LEED" desc="LEED is voluntary (teams choose it, it is not a code), market-driven, and consensus-based (written with members).">
      {items.map((it, i) => {
        const cx = 62 + i * 124;
        return (
          <g key={it.h}>
            <circle cx={cx} cy={40} r={30} fill={C.accentSoft} stroke={C.accent} strokeWidth={2.5} />
            <Icon name={it.icon} x={cx - 14} y={26} size={28} color={C.accent} />
            <T x={cx} y={92} size={14} weight={700} anchor="middle">{it.h}</T>
            <Lines x={cx} y={110} lines={it.s} size={12} gap={15} />
          </g>
        );
      })}
    </Svg>
  );
}

export function CertifiesNot({ focus }: P) {
  const yes = ['New buildings', 'Interior fit-outs', 'Existing buildings', 'Cities'];
  const no = ['Products', 'Services', 'Companies'];
  return (
    <Svg w={340} h={170} title="What LEED certifies and what it does not" desc="Left column, certified: new buildings, interior fit-outs, existing buildings, cities. Right column, never certified: products, services, companies.">
      <Box x={4} y={6} w={160} h={158} stroke={C.ok} />
      <T x={84} y={30} size={14} weight={700} anchor="middle">Certifies projects</T>
      {yes.map((t, i) => (
        <g key={t}>
          <Tick x={16} y={44 + i * 28} ok />
          <T x={40} y={57 + i * 28}>{t}</T>
        </g>
      ))}
      <Box x={176} y={6} w={160} h={158} stroke={C.bad} />
      <T x={256} y={30} size={14} weight={700} anchor="middle">Never certifies</T>
      {no.map((t, i) => (
        <g key={t}>
          {focus === 'product' && i === 0 ? <rect x={182} y={40 + i * 28} width={148} height={24} rx={6} fill="var(--bad-soft)" /> : null}
          <Tick x={188} y={44 + i * 28} ok={false} />
          <T x={212} y={57 + i * 28} weight={focus === 'product' && i === 0 ? 700 : 400}>{t}</T>
        </g>
      ))}
    </Svg>
  );
}

export function VersionLine() {
  const pts = [
    { x: 24, l: 'v1.0', s: '1998' },
    { x: 150, l: 'v4', s: '' },
    { x: 220, l: 'v4.1', s: '' },
    { x: 310, l: 'v5', s: 'newest' },
  ];
  return (
    <Svg w={340} h={130} title="LEED versions" desc="A timeline: v1.0 in 1998, later v4 and v4.1 (still open for registration), and v5, the newest version and the basis of the exam.">
      <path d="M24 50 H310" stroke={C.line} strokeWidth={2.5} />
      <path d="M60 50 H110" stroke={C.line} strokeWidth={2.5} strokeDasharray="2 6" />
      {pts.map((p) => (
        <g key={p.l}>
          <circle cx={p.x} cy={50} r={p.l === 'v5' ? 12 : 8} fill={p.l === 'v5' ? C.accent : C.surface} stroke={p.l === 'v5' ? C.accent : C.muted} strokeWidth={2.5} />
          <T x={p.x} y={30} size={14} weight={700} anchor="middle">{p.l}</T>
          {p.s ? <T x={p.x} y={80} size={12.5} anchor="middle">{p.s}</T> : null}
        </g>
      ))}
      <Box x={128} y={66} w={116} h={40} stroke={C.muted} dashed r={8} width={1.5} />
      <Lines x={186} y={82} lines={['still open for', 'registration']} size={12} gap={15} />
      <T x={336} y={100} size={13} weight={700} anchor="end" color={C.accent}>your exam</T>
    </Svg>
  );
}

export function UsgbcGbci({ focus }: P) {
  const g = focus === 'gbci';
  return (
    <Svg w={340} h={186} title="USGBC writes LEED, GBCI checks projects and people" desc="Left box USGBC: writes LEED: rating systems, reference guides, education. Right box GBCI: independently checks: project reviews and certification, professional credentials and exams.">
      <Box x={4} y={6} w={150} h={174} stroke={C.accent} fill={g ? 'none' : C.accentSoft} />
      <Icon name="doc" x={18} y={18} size={26} color={C.accent} />
      <T x={52} y={37} size={16} weight={700}>USGBC</T>
      <T x={18} y={66} size={13} weight={700}>writes LEED</T>
      <Lines x={18} y={104} lines={['• rating systems', '• reference guides', '• education']} size={12.5} anchor="start" />
      <Arrow x1={158} y1={90} x2={182} y2={90} />
      <Box x={186} y={6} w={150} h={174} stroke={C.accent} fill={g ? C.accentSoft : 'none'} width={g ? 3.5 : 2.5} />
      <Icon name="magnifier" x={200} y={18} size={26} color={C.accent} />
      <T x={234} y={37} size={16} weight={700}>GBCI</T>
      <T x={200} y={66} size={13} weight={700}>checks,</T>
      <T x={200} y={82} size={13} weight={700}>independently</T>
      <Lines x={200} y={104} lines={['• project reviews', '  & certification', '• credentials', '  & exams']} size={12.5} anchor="start" />
    </Svg>
  );
}

export function GbciPrograms() {
  const items = ['LEED', 'WELL', 'SITES', 'TRUE', 'Parksmart', 'EDGE', 'PEER', 'Sustainability Excellence'];
  return (
    <Svg w={340} h={176} title="Programmes GBCI administers" desc="GBCI administers LEED, WELL, SITES, TRUE, Parksmart, EDGE, PEER and Sustainability Excellence.">
      <T x={170} y={18} size={14} weight={700} anchor="middle">GBCI administers</T>
      {items.map((t, i) => {
        const last = i === 7;
        const col = i % 4;
        const row = last ? 2 : Math.floor(i / 4);
        const w = last ? 220 : 78;
        const x = last ? 60 : 6 + col * 83;
        const y = 32 + row * 46;
        return (
          <g key={t}>
            <Box x={x} y={y} w={w} h={34} r={17} stroke={t === 'LEED' ? C.accent : C.muted} fill={t === 'LEED' ? C.accentSoft : 'none'} width={2} />
            <T x={x + w / 2} y={y + 22} size={13} weight={t === 'LEED' ? 700 : 400} anchor="middle">{t}</T>
          </g>
        );
      })}
    </Svg>
  );
}

export function DevFlow({ mask }: P) {
  const steps = [
    { icon: 'people', h: 'Volunteers + staff', s: 'develop changes' },
    { icon: 'magnifier', h: 'Steering Committee + Board', s: 'review' },
    { icon: 'check', h: mask === 'consensus' ? 'X' : 'Consensus Committees', s: 'approve' },
    { icon: 'vote', h: 'USGBC members', s: 'ratification vote' },
  ];
  return (
    <Svg w={340} h={250} title="How a LEED version is developed" desc={`Four steps top to bottom: volunteers and staff develop changes; LEED Steering Committee and USGBC Board review; ${mask === 'consensus' ? 'step X' : 'Consensus Committees'} approve; USGBC members ratify by vote.`}>
      {steps.map((s, i) => {
        const y = 4 + i * 62;
        const hl = mask === 'consensus' && i === 2;
        return (
          <g key={i}>
            <Box x={40} y={y} w={296} h={46} stroke={hl ? C.accent : C.muted} fill={hl ? C.accentSoft : 'none'} width={hl ? 3 : 2} />
            <Icon name={s.icon} x={52} y={y + 11} size={24} color={C.accent} />
            <T x={88} y={y + 21} size={14} weight={700}>{s.h}</T>
            <T x={88} y={y + 38} size={12.5}>{s.s}</T>
            <T x={14} y={y + 28} size={15} weight={700} color={C.muted}>{i + 1}</T>
            {i < 3 ? <Arrow x1={188} y1={y + 48} x2={188} y2={y + 60} /> : null}
          </g>
        );
      })}
    </Svg>
  );
}

export function ImpactThree({ compact }: P) {
  const items = [
    { c: C.decarb, icon: 'cloud', h: 'Decarbonization', s: ['operational, embodied,', 'refrigerant, transport'] },
    { c: C.qol, icon: 'heart', h: 'Quality of life', s: ['health, well-being,', 'resilience, equity'] },
    { c: C.eco, icon: 'leaf', h: 'Ecological conservation', s: ['and restoration:', 'protect, restore nature'] },
  ];
  const h = compact ? 96 : 200;
  return (
    <Svg w={340} h={h} title="LEED v5's three impact areas" desc="Decarbonization: operational, embodied, refrigerant and transportation emissions. Quality of life: health, well-being, resilience and equity. Ecological conservation and restoration: limit damage and restore ecosystems.">
      {items.map((it, i) =>
        compact ? (
          <g key={it.h}>
            <circle cx={57 + i * 113} cy={34} r={26} fill="none" stroke={it.c} strokeWidth={3} />
            <Icon name={it.icon} x={57 + i * 113 - 13} y={21} size={26} color={it.c} />
            <T x={57 + i * 113} y={84} size={12.5} weight={700} anchor="middle">{i === 2 ? 'Ecology' : it.h}</T>
          </g>
        ) : (
          <g key={it.h}>
            <Box x={4} y={4 + i * 66} w={332} h={58} stroke={it.c} />
            <circle cx={34} cy={33 + i * 66} r={18} fill={it.c} />
            <Icon name={it.icon} x={23} y={22 + i * 66} size={22} color="var(--surface)" />
            <T x={62} y={27 + i * 66} size={15} weight={700}>{it.h}</T>
            <T x={62} y={47 + i * 66} size={12.5}>{it.s.join(' ')}</T>
          </g>
        ),
      )}
    </Svg>
  );
}

export function ImpactVenn({ quiz }: P) {
  return (
    <Svg
      w={340}
      h={270}
      title="Credits mapped to the three impact areas"
      desc={
        quiz
          ? 'Three overlapping circles: decarbonization (top left), quality of life (top right), ecological conservation and restoration (bottom). The centre is where all three overlap.'
          : 'Three overlapping circles. Decarbonization only: Electrification. Quality of life only: Occupant Experience. Ecology only: Biodiverse Habitat. Centre, all three: Compact and Connected Development.'
      }
    >
      <circle cx={125} cy={100} r={82} fill={C.decarb} fillOpacity={0.12} stroke={C.decarb} strokeWidth={2.5} />
      <circle cx={215} cy={100} r={82} fill={C.qol} fillOpacity={0.12} stroke={C.qol} strokeWidth={2.5} />
      <circle cx={170} cy={175} r={82} fill={C.eco} fillOpacity={0.12} stroke={C.eco} strokeWidth={2.5} />
      <T x={70} y={14} size={13} weight={700} color={C.decarb}>Decarbonization</T>
      <T x={270} y={14} size={13} weight={700} anchor="end" color={C.qol}>Quality of life</T>
      <T x={170} y={268} size={13} weight={700} anchor="middle" color={C.eco}>Ecological conservation</T>
      {quiz ? (
        <>
          <circle cx={170} cy={128} r={6} fill={C.ink} />
          <T x={180} y={132} size={12.5} weight={700}>centre</T>
        </>
      ) : (
        <>
          <Lines x={92} y={82} lines={['Electrification']} size={12} />
          <Lines x={250} y={82} lines={['Occupant', 'Experience']} size={12} gap={15} />
          <Lines x={170} y={222} lines={['Biodiverse', 'Habitat']} size={12} gap={15} />
          <Lines x={170} y={122} lines={['Compact &', 'Connected', 'Development']} size={11.5} gap={14} weight={700} />
        </>
      )}
    </Svg>
  );
}

export function PrereqCreditFlow() {
  // Vertical layout for a phone held upright: bigger text, one idea per row.
  return (
    <Svg w={340} h={300} title="Prerequisites lead to credits, which lead to a rating" desc="Top to bottom. Prerequisites: all required, worth 0 points. Then credits: you choose, they earn points. Then total points decide the certification level. Missing one prerequisite means no certification.">
      <Box x={4} y={4} w={332} h={70} stroke={C.accent} />
      <Badge x={30} y={39} label="1" />
      <T x={58} y={34} size={18} weight={700}>Prerequisites</T>
      <T x={58} y={58} size={15} color={C.muted}>All required · earn 0 points</T>
      <Arrow x1={170} y1={78} x2={170} y2={102} />
      <Box x={4} y={106} w={332} h={70} stroke={C.accent} fill={C.accentSoft} />
      <Badge x={30} y={141} label="2" />
      <T x={58} y={136} size={18} weight={700}>Credits</T>
      <T x={58} y={160} size={15} color={C.muted}>You choose · each earns points</T>
      <Arrow x1={170} y1={180} x2={170} y2={204} />
      <rect x={4} y={208} width={332} height={52} rx={RADIUS} fill={C.accent} />
      <T x={170} y={240} size={17} weight={700} anchor="middle" color={C.onAccent}>Total points → certification level</T>
      <T x={170} y={290} size={15} weight={700} anchor="middle" color={C.bad}>Miss one prerequisite = not certified</T>
    </Svg>
  );
}

const px = (pts: number) => 10 + (pts / 110) * 320;

export function PointsBar({ marker }: P) {
  const m = typeof marker === 'number' ? marker : null;
  const bands: [number, number, 'none' | 'cert' | 'silver' | 'gold' | 'plat'][] = [
    [0, 40, 'none'], [40, 50, 'cert'], [50, 60, 'silver'], [60, 80, 'gold'], [80, 110, 'plat'],
  ];
  return (
    <Svg w={340} h={m !== null ? 140 : 120} title="LEED certification levels on a 110-point bar" desc={`A bar from 0 to 110 points. 0 to 39 not certified, 40 to 49 Certified, 50 to 59 Silver, 60 to 79 Gold, 80 and over Platinum (with extra v5 requirements).${m !== null ? ` A marker points to ${m} points.` : ''}`}>
      {bands.map(([a, b, l]) => (
        <rect key={l} x={px(a)} y={40} width={px(b) - px(a)} height={34} fill={C.lvl(l)} />
      ))}
      <T x={px(20)} y={30} size={12} anchor="middle">not certified</T>
      <T x={px(45)} y={30} size={12} weight={700} anchor="middle">Cert.</T>
      <T x={px(55)} y={18} size={12} weight={700} anchor="middle">Silver</T>
      <T x={px(70)} y={30} size={12} weight={700} anchor="middle">Gold</T>
      <T x={px(95)} y={30} size={12} weight={700} anchor="middle">Platinum ★</T>
      {[0, 40, 60, 80, 110].map((v) => (
        <T key={v} x={px(v)} y={94} size={13} anchor="middle">{v}</T>
      ))}
      <T x={px(50)} y={110} size={13} anchor="middle">50</T>
      {m !== null ? (
        <g>
          <path d={`M${px(m)} 78 l-8 14 h16 z`} fill={C.ink} />
          <rect x={px(m) - 24} y={114} width={48} height={22} rx={6} fill={C.ink} />
          <T x={px(m)} y={130} size={13} weight={700} anchor="middle" color="var(--surface)">{m} pts</T>
        </g>
      ) : null}
    </Svg>
  );
}

const NC_POINTS: [string, number][] = [['EA', 33], ['MR', 18], ['LT', 15], ['EQ', 13], ['SS', 11], ['PR', 10], ['WE', 9], ['IP', 1]];

export function CategoryBars({ maskLargest }: P) {
  if (maskLargest) {
    return (
      <Svg w={340} h={110} title="Bar chart with one highlighted bar labelled X" desc="Four bars. The longest is highlighted and labelled X; the other three are shorter and unlabelled.">
        <rect x={10} y={6} width={230} height={18} rx={4} fill={C.accent} />
        <T x={250} y={20} size={14} weight={700}>X</T>
        {[125, 105, 91].map((w, i) => (
          <rect key={w} x={10} y={32 + i * 26} width={w} height={18} rx={4} fill={C.lvl('none')} />
        ))}
      </Svg>
    );
  }
  return (
    <Svg w={340} h={250} title="Points per category, LEED v5 BD+C New Construction" desc={`Horizontal bars: ${NC_POINTS.map(([c, p]) => `${c} ${p}`).join(', ')}. Total 110.`}>
      {NC_POINTS.map(([c, p], i) => {
        const y = 8 + i * 30;
        const w = Math.max(6, (p / 33) * 230);
        return (
          <g key={c}>
            <T x={0} y={y + 15} size={14} weight={700}>{c}</T>
            <rect x={44} y={y} width={w} height={20} rx={4} fill={C.cat(c)} />
            <T x={50 + w} y={y + 15} size={14}>{p}</T>
          </g>
        );
      })}
    </Svg>
  );
}

export function PlatinumTiles() {
  const tiles = [
    { x: 2, y: 2, c: C.cat('EA'), icon: 'bolt', h: 'Electrification', code: 'EAc1', v: '5 pts' },
    { x: 174, y: 2, c: C.cat('EA'), icon: 'gear', h: 'Efficiency', code: 'EAc3', v: '8 pts' },
    { x: 2, y: 104, c: C.cat('EA'), icon: 'sun', h: 'Renewables', code: 'EAc4', v: '100%' },
    { x: 174, y: 104, c: C.cat('MR'), icon: 'building', h: 'Embodied CO₂', code: 'MRc2', v: '−20%' },
  ];
  return (
    <Svg w={340} h={200} title="Four extra requirements for LEED v5 Platinum, BD+C New Construction" desc="Electrification credit: 5 points. Enhanced Energy Efficiency credit: 8 points. Renewable Energy: 100 percent of site energy. Reduce Embodied Carbon: 20 percent reduction.">
      {tiles.map((t) => (
        <g key={t.code}>
          <Box x={t.x} y={t.y} w={164} h={92} stroke={t.c} />
          <Icon name={t.icon} x={t.x + 12} y={t.y + 28} size={32} color={t.c} />
          <T x={t.x + 54} y={t.y + 32} size={13} weight={700}>{t.h}</T>
          <T x={t.x + 54} y={t.y + 52} size={12.5}>{t.code}</T>
          <T x={t.x + 54} y={t.y + 76} size={17} weight={700}>{t.v}</T>
        </g>
      ))}
    </Svg>
  );
}

export function RsFamily() {
  const fam = [
    { h: 'BD+C', s: ['New Constr.', 'Core & Shell'], icon: 'crane' },
    { h: 'ID+C', s: ['Commercial', 'Interiors'], icon: 'doc' },
    { h: 'O+M', s: ['Existing', 'Buildings'], icon: 'gear' },
    { h: 'Cities', s: ['LEED for', 'Cities'], icon: 'pin' },
  ];
  return (
    <Svg w={340} h={180} title="The LEED v5 rating system family" desc="LEED v5 branches into BD+C (New Construction, Core and Shell), ID+C (Commercial Interiors), O+M (Existing Buildings) and LEED for Cities.">
      <rect x={120} y={4} width={100} height={32} rx={16} fill={C.accent} />
      <T x={170} y={25} size={14} weight={700} anchor="middle" color={C.onAccent}>LEED v5</T>
      <path d="M170 36 V52 M43 52 H297 M43 52 V64 M128 52 V64 M213 52 V64 M297 52 V64" stroke={C.muted} strokeWidth={2.5} fill="none" />
      {fam.map((f, i) => {
        const x = 2 + i * 85;
        return (
          <g key={f.h}>
            <Box x={x} y={66} w={80} h={108} stroke={C.accent} />
            <Icon name={f.icon} x={x + 28} y={74} size={24} color={C.accent} />
            <T x={x + 40} y={120} size={15} weight={700} anchor="middle">{f.h}</T>
            <Lines x={x + 40} y={140} lines={f.s} size={11.5} gap={14} />
          </g>
        );
      })}
    </Svg>
  );
}

function Tower({ x, floors, complete, label }: { x: number; floors: number; complete: number; label?: string }) {
  const fh = 16;
  const top = 190 - floors * fh;
  return (
    <g>
      {Array.from({ length: floors }, (_, i) => {
        const y = 190 - (i + 1) * fh;
        const done = i < complete;
        return <rect key={i} x={x} y={y} width={90} height={fh - 2} rx={2} fill={done ? C.accent : 'none'} stroke={done ? C.accent : C.muted} strokeWidth={1.5} strokeDasharray={done ? undefined : '4 3'} />;
      })}
      <path d={`M${x - 8} 192 H${x + 98}`} stroke={C.ink} strokeWidth={2.5} />
      {label ? <T x={x + 45} y={top - 10} size={14} weight={700} anchor="middle">{label}</T> : null}
    </g>
  );
}

export function NcVsCs({ complete }: P) {
  if (typeof complete === 'number') {
    const floors = 10;
    const done = Math.round((complete / 100) * floors);
    return (
      <Svg w={340} h={210} title={`Building section: ${complete}% complete`} desc={`A ten-storey building. ${done} floors (shaded) are fully fitted out; ${floors - done} floors (dashed) are left as shell. That is ${complete}% complete and ${100 - complete}% incomplete.`}>
        <Tower x={40} floors={floors} complete={done} />
        <rect x={170} y={60} width={18} height={14} rx={2} fill={C.accent} />
        <T x={196} y={72}>fitted out: {complete}%</T>
        <rect x={170} y={92} width={18} height={14} rx={2} fill="none" stroke={C.muted} strokeDasharray="4 3" strokeWidth={1.5} />
        <T x={196} y={104}>shell: {100 - complete}%</T>
      </Svg>
    );
  }
  return (
    <Svg w={340} h={230} title="New Construction versus Core and Shell" desc="Two buildings of ten floors. Left, New Construction: at least 60 percent of floor area complete (6 shaded floors). Right, Core and Shell: at least 40 percent incomplete (4 or more dashed shell floors).">
      <Tower x={20} floors={10} complete={8} label="New Construction" />
      <Tower x={210} floors={10} complete={3} label="Core and Shell" />
      <T x={65} y={214} size={12.5} anchor="middle" weight={700}>≥ 60% complete</T>
      <T x={255} y={214} size={12.5} anchor="middle" weight={700}>≥ 40% incomplete</T>
    </Svg>
  );
}

export function FortySixty({ marker }: P) {
  const m = typeof marker === 'number' ? marker : null;
  const x = (p: number) => 10 + p * 3.2;
  return (
    <Svg w={340} h={m !== null ? 150 : 130} title="The 40/60 rule" desc={`Share of gross floor area a rating system fits. Under 40 percent: don't use it. 40 to 60 percent: the team decides. Over 60 percent: use it.${m !== null ? ` A marker points to ${m} percent.` : ''}`}>
      <rect x={x(0)} y={36} width={x(40) - x(0)} height={34} fill="var(--bad-soft)" stroke={C.bad} strokeWidth={1.5} />
      <rect x={x(40)} y={36} width={x(60) - x(40)} height={34} fill={C.surface} stroke={C.muted} strokeWidth={1.5} />
      <rect x={x(60)} y={36} width={x(100) - x(60)} height={34} fill="var(--ok-soft)" stroke={C.ok} strokeWidth={1.5} />
      <T x={x(20)} y={58} size={13} weight={700} anchor="middle">don’t use</T>
      <T x={x(50)} y={52} size={12} weight={700} anchor="middle">team</T>
      <T x={x(50)} y={65} size={12} weight={700} anchor="middle">decides</T>
      <T x={x(80)} y={58} size={13} weight={700} anchor="middle">use it</T>
      {[0, 40, 60, 100].map((v) => (
        <T key={v} x={x(v)} y={90} size={13} anchor={v === 0 ? 'start' : v === 100 ? 'end' : 'middle'}>{v}%</T>
      ))}
      <T x={170} y={20} size={12.5} anchor="middle">share of gross floor area the system fits</T>
      {m !== null ? (
        <g>
          <path d={`M${x(m)} 96 l-8 14 h16 z`} fill={C.ink} />
          <rect x={x(m) - 24} y={114} width={48} height={22} rx={6} fill={C.ink} />
          <T x={x(m)} y={130} size={13} weight={700} anchor="middle" color="var(--surface)">{m}%</T>
        </g>
      ) : (
        <T x={170} y={118} size={13} weight={700} anchor="middle">One rating system for the whole floor area</T>
      )}
    </Svg>
  );
}

export function ProjectTypeSplit() {
  const x = (p: number) => 10 + p * 3.2;
  return (
    <Svg w={340} h={120} title="Project-type requirements apply at 60 percent or more" desc="A bar split 75 percent residential and 25 percent retail, with a line at 60 percent. Residential passes the line, so residential requirements apply.">
      <rect x={x(0)} y={30} width={x(75) - x(0)} height={34} fill={C.cat('EQ')} fillOpacity={0.85} />
      <rect x={x(75)} y={30} width={x(100) - x(75)} height={34} fill={C.cat('LT')} fillOpacity={0.85} />
      <T x={x(37)} y={52} size={13} weight={700} anchor="middle" color="var(--surface)">Residential 75%</T>
      <T x={x(87.5)} y={52} size={12} weight={700} anchor="middle" color="var(--surface)">Retail 25%</T>
      <path d={`M${x(60)} 20 V74`} stroke={C.ink} strokeWidth={2.5} strokeDasharray="5 4" />
      <T x={x(60)} y={14} size={12.5} weight={700} anchor="middle">60%</T>
      <T x={170} y={98} size={13} anchor="middle">Residential ≥ 60% → follow residential rules</T>
    </Svg>
  );
}

export function MprThree() {
  const items = [
    { n: '1', icon: 'pin', h: ['Permanent,', 'on existing land'] },
    { n: '2', icon: 'magnifier', h: ['Reasonable', 'LEED boundary'] },
    { n: '3', icon: 'ruler', h: ['Minimum', 'size'] },
  ];
  return (
    <Svg w={340} h={140} title="The three Minimum Program Requirements" desc="MPR 1: permanent location on existing land. MPR 2: reasonable LEED boundaries. MPR 3: project size requirements.">
      {items.map((it, i) => {
        const x = 4 + i * 112;
        return (
          <g key={it.n}>
            <Box x={x} y={6} w={104} h={128} stroke={C.accent} />
            <Badge x={x + 18} y={24} label={it.n} color={C.accent} />
            <Icon name={it.icon} x={x + 38} y={32} size={30} color={C.accent} />
            <Lines x={x + 52} y={92} lines={it.h} size={13} weight={700} gap={17} />
          </g>
        );
      })}
    </Svg>
  );
}

export function MprLand() {
  return (
    <Svg w={340} h={150} title="MPR 1 examples" desc="Three scenes. A building on natural ground: allowed. A building on a towable barge: not allowed, it is designed to move. A building on a newly made artificial island: not allowed, it is not existing land.">
      {/* ok: building on ground */}
      <Box x={4} y={6} w={104} h={138} stroke={C.ok} />
      <Icon name="building" x={36} y={32} size={40} color={C.ink} />
      <path d="M14 80 H98" stroke={C.eco} strokeWidth={4} />
      <Tick x={48} y={92} ok />
      <Lines x={56} y={126} lines={['fixed, on land']} size={12} />
      {/* barge */}
      <Box x={118} y={6} w={104} h={138} stroke={C.bad} />
      <Icon name="boat" x={150} y={34} size={40} color={C.ink} />
      <path d="M126 80 q10 -6 20 0 t20 0 t20 0 t20 0" stroke={C.cat('WE')} strokeWidth={2.5} fill="none" />
      <Tick x={162} y={92} ok={false} />
      <Lines x={170} y={126} lines={['designed to move']} size={12} />
      {/* artificial island */}
      <Box x={232} y={6} w={104} h={138} stroke={C.bad} />
      <Icon name="building" x={266} y={26} size={32} color={C.ink} />
      <path d="M252 62 H318 L326 78 H244 Z" fill={C.muted} fillOpacity={0.4} stroke={C.muted} strokeWidth={1.5} />
      <path d="M240 84 q10 -6 20 0 t20 0 t20 0 t20 0" stroke={C.cat('WE')} strokeWidth={2.5} fill="none" />
      <Tick x={276} y={92} ok={false} />
      <Lines x={284} y={126} lines={['artificial land']} size={12} />
    </Svg>
  );
}

export function SiteBoundary({ lettered, highlight }: P) {
  const quiz = Boolean(lettered);
  const hp = highlight === 'parking';
  return (
    <Svg w={340} h={250} title="Site plan and the LEED boundary" desc={quiz ? 'Site plan with four labelled areas: A the building, B the staff car park, C a stormwater pond serving the site, D a neighbour’s woodland that the project does not use or alter.' : 'Site plan. A dashed LEED boundary wraps the building, the staff car park, the path, the landscaping and the stormwater pond. The neighbour’s woodland next door is outside the boundary.'}>
      {/* street */}
      <rect x={0} y={222} width={340} height={28} fill={C.surface} />
      <T x={10} y={240} size={12} color={C.muted}>street</T>
      {/* landscaping */}
      <rect x={16} y={14} width={206} height={198} rx={8} fill={C.eco} fillOpacity={0.12} />
      {/* building */}
      <rect x={34} y={28} width={96} height={74} rx={4} fill={C.ink} fillOpacity={0.85} />
      <T x={82} y={70} size={13} weight={700} anchor="middle" color="var(--surface)">Building</T>
      {/* parking */}
      <rect x={34} y={118} width={120} height={84} rx={4} fill={hp ? 'var(--bad-soft)' : C.surface} stroke={hp ? C.bad : C.muted} strokeWidth={hp ? 3 : 1.5} />
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={`M${46 + i * 22} 126 V150 M${46 + i * 22} 170 V194`} stroke={C.muted} strokeWidth={1.5} />
      ))}
      <T x={94} y={164} size={12.5} weight={700} anchor="middle">Staff parking</T>
      {/* path */}
      <path d="M130 96 H212 V222" stroke={C.muted} strokeWidth={6} strokeOpacity={0.5} fill="none" />
      {/* pond */}
      <ellipse cx={180} cy={40} rx={30} ry={18} fill={C.cat('WE')} fillOpacity={0.35} stroke={C.cat('WE')} strokeWidth={2} />
      <Lines x={176} y={72} lines={['stormwater', 'pond']} size={11.5} gap={13} />
      {/* neighbour woodland */}
      <rect x={240} y={14} width={94} height={198} rx={8} fill={C.eco} fillOpacity={0.35} />
      {[0, 1, 2].map((i) => (
        <Icon key={i} name="tree" x={262 + (i % 2) * 22} y={40 + i * 46} size={28} color={C.eco} />
      ))}
      <Lines x={287} y={180} lines={['neighbour’s', 'woodland']} size={12} gap={15} />
      {quiz ? (
        <>
          <Badge x={46} y={40} label="A" />
          <Badge x={146} y={134} label="B" />
          <Badge x={212} y={28} label="C" />
          <Badge x={318} y={28} label="D" />
        </>
      ) : (
        <>
          <rect x={10} y={8} width={218} height={210} rx={10} fill="none" stroke={C.accent} strokeWidth={3} strokeDasharray="8 6" />
          <rect x={150} y={198} width={84} height={18} rx={4} fill="var(--surface)" />
          <T x={192} y={211} size={12} weight={700} anchor="middle" color={C.accent}>LEED boundary</T>
        </>
      )}
    </Svg>
  );
}

export function SizeCompare() {
  return (
    <Svg w={340} h={170} title="Minimum project sizes" desc="Two squares to scale. The larger is 1,000 square feet (93 square metres), the minimum for BD+C and O+M. The smaller, a quarter of the area, is 250 square feet (22 square metres), the minimum for ID+C.">
      <rect x={20} y={10} width={120} height={120} rx={4} fill={C.accentSoft} stroke={C.accent} strokeWidth={2.5} />
      <Lines x={80} y={64} lines={['1,000 sq ft', '93 m²']} size={14} weight={700} gap={18} />
      <T x={80} y={154} size={13} weight={700} anchor="middle">BD+C and O+M</T>
      <rect x={210} y={70} width={60} height={60} rx={4} fill={C.accentSoft} stroke={C.accent} strokeWidth={2.5} />
      <Lines x={240} y={50} lines={['250 sq ft', '22 m²']} size={13} weight={700} gap={16} />
      <T x={240} y={154} size={13} weight={700} anchor="middle">ID+C</T>
    </Svg>
  );
}

const CATS: [string, string][] = [
  ['IP', 'Integrative Process'],
  ['LT', 'Location & Transport'],
  ['SS', 'Sustainable Sites'],
  ['WE', 'Water Efficiency'],
  ['EA', 'Energy & Atmosphere'],
  ['MR', 'Materials & Resources'],
  ['EQ', 'Indoor Env. Quality'],
  ['PR', 'Project Priorities'],
];

export function CategoryGrid() {
  return (
    <Svg w={340} h={190} title="The eight LEED v5 credit categories" desc={CATS.map(([c, n]) => `${c}: ${n}`).join('. ')}>
      {CATS.map(([c, n], i) => {
        const x = 2 + (i % 4) * 85;
        const y = 4 + Math.floor(i / 4) * 94;
        const words = n.split(' ');
        const mid = Math.ceil(words.length / 2);
        return (
          <g key={c}>
            <rect x={x} y={y} width={80} height={86} rx={10} fill={C.cat(c)} />
            <T x={x + 40} y={y + 34} size={20} weight={700} anchor="middle" color="var(--surface)">{c}</T>
            <Lines x={x + 40} y={y + 56} lines={[words.slice(0, mid).join(' '), words.slice(mid).join(' ')]} size={11} gap={13} color="var(--surface)" />
          </g>
        );
      })}
    </Svg>
  );
}

export function Synergy() {
  const out = [
    { x: 4, y: 4, c: C.cat('LT'), icon: 'train', t: ['LT: transit', 'access'] },
    { x: 240, y: 4, c: C.cat('LT'), icon: 'car', t: ['less parking', 'needed'] },
    { x: 4, y: 150, c: C.cat('SS'), icon: 'sun', t: ['less paving →', 'less heat island'] },
    { x: 240, y: 150, c: C.decarb, icon: 'cloud', t: ['fewer car trips →', 'lower emissions'] },
  ];
  return (
    <Svg w={372} h={210} title="One design choice, several benefits" desc="Centre: choose a compact site beside a rail station. Arrows to four benefits: transit access for LT credits; less parking needed; less paving so less heat island; fewer car trips so lower emissions.">
      <rect x={126} y={82} width={120} height={50} rx={12} fill={C.accent} />
      <Lines x={186} y={103} lines={['site beside', 'rail station']} size={13} weight={700} gap={16} color={C.onAccent} />
      {out.map((o) => (
        <g key={o.t[0]}>
          <Box x={o.x} y={o.y} w={128} h={56} stroke={o.c} />
          <Icon name={o.icon} x={o.x + 8} y={o.y + 16} size={22} color={o.c} />
          <Lines x={o.x + 36} y={o.y + 24} lines={o.t} size={11.5} gap={15} anchor="start" />
        </g>
      ))}
      <Arrow x1={146} y1={82} x2={116} y2={62} />
      <Arrow x1={226} y1={82} x2={256} y2={62} />
      <Arrow x1={146} y1={132} x2={116} y2={150} />
      <Arrow x1={226} y1={132} x2={256} y2={150} />
    </Svg>
  );
}

const STEPS = ['Set the scope', 'Choose the rating system', 'Confirm the MPRs', 'Register (Arc)', 'Design & document', 'Submit to GBCI', 'GBCI review', 'Certified'];

export function CertSteps({ mask }: P) {
  return (
    <Svg w={340} h={8 * 40 + 4} title="LEED certification steps" desc={`Eight steps in order: ${STEPS.map((s, i) => (mask === 'register' && i === 3 ? 'step X' : s)).join(', ')}.`}>
      <path d={`M26 20 V${7 * 40 + 20}`} stroke={C.line} strokeWidth={2.5} />
      {STEPS.map((s, i) => {
        const y = 4 + i * 40;
        const masked = mask === 'register' && i === 3;
        const last = i === STEPS.length - 1;
        return (
          <g key={s}>
            <circle cx={26} cy={y + 16} r={14} fill={last ? C.accent : masked ? C.ink : 'var(--surface)'} stroke={last ? C.accent : C.muted} strokeWidth={2} />
            <T x={26} y={y + 21} size={13} weight={700} anchor="middle" color={last || masked ? 'var(--surface)' : C.ink}>{masked ? 'X' : i + 1}</T>
            <T x={52} y={y + 21} size={14} weight={i === 5 || i === 6 || last ? 700 : 400}>{masked ? '?' : s}</T>
          </g>
        );
      })}
    </Svg>
  );
}

export function ReviewRounds({ highlight }: P) {
  const hl = highlight === 'choice';
  const rows = [
    { h: 'Preliminary review', s: '20–25 business days', opt: false },
    { h: 'Final review', s: 'optional', opt: true },
    { h: 'Supplemental (appeal)', s: 'optional · fee', opt: true },
  ];
  return (
    <Svg w={340} h={240} title="GBCI review rounds" desc="Submit, then preliminary review (20 to 25 business days). After each review the team can accept the result as final, or continue: final review is optional; supplemental (appeal) review is optional and has a fee. Expedited review, at extra cost, takes 10 to 12 business days.">
      {rows.map((r, i) => {
        const y = 6 + i * 74;
        return (
          <g key={r.h}>
            <Box x={4} y={y} w={190} h={52} stroke={C.accent} dashed={r.opt} fill={i === 0 ? C.accentSoft : 'none'} />
            <T x={18} y={y + 22} size={14} weight={700}>{r.h}</T>
            <T x={18} y={y + 41} size={12.5}>{r.s}</T>
            <Arrow x1={198} y1={y + 26} x2={232} y2={y + 26} />
            <rect x={236} y={y + 8} width={100} height={36} rx={18} fill={hl && i === 0 ? C.ok : 'var(--ok-soft)'} stroke={C.ok} strokeWidth={hl && i === 0 ? 3 : 1.5} />
            <T x={286} y={y + 31} size={13} weight={700} anchor="middle" color={hl && i === 0 ? 'var(--surface)' : C.ink}>accept ✓</T>
            {i < 2 ? (
              <>
                <Arrow x1={99} y1={y + 54} x2={99} y2={y + 72} color={hl && i === 0 ? C.accent : C.muted} />
                <T x={108} y={y + 67} size={11.5} color={C.muted}>or continue</T>
              </>
            ) : null}
          </g>
        );
      })}
      <T x={4} y={234} size={12} color={C.muted}>Expedited (extra fee): 10–12 business days per round</T>
    </Svg>
  );
}

export function TeamRoles() {
  return (
    <Svg w={340} h={170} title="Owner and project administrator" desc="Owner: legal authority over the application, ultimate control, GBCI responds to the owner first. Project administrator: manages the application, assigns credits, checks and submits; starts as whoever registered the project.">
      <Box x={4} y={6} w={160} h={158} stroke={C.accent} fill={C.accentSoft} />
      <Icon name="person" x={18} y={18} size={28} color={C.accent} />
      <T x={54} y={38} size={16} weight={700}>Owner</T>
      <Lines x={18} y={72} lines={['• legal authority', '• ultimate control', '• GBCI responds', '  to the owner first']} size={12.5} anchor="start" gap={18} />
      <Box x={176} y={6} w={160} h={158} stroke={C.accent} />
      <Icon name="doc" x={190} y={18} size={28} color={C.accent} />
      <T x={226} y={30} size={14} weight={700}>Project</T>
      <T x={226} y={47} size={14} weight={700}>administrator</T>
      <Lines x={190} y={72} lines={['• manages the app', '• assigns credits', '• checks & submits', '• first = registrant']} size={12.5} anchor="start" gap={18} />
    </Svg>
  );
}

export function AddendaFlow() {
  return (
    <Svg w={340} h={170} title="Keeping LEED current" desc="Top: LEED v5 is updated over time by addenda; the exam is refreshed yearly against them. Bottom: if a referenced standard does not fit, use an equivalency or alternative compliance path from the project priorities library, or ask USGBC to determine one.">
      <Box x={4} y={6} w={70} h={56} stroke={C.accent} fill={C.accentSoft} />
      <T x={39} y={39} size={14} weight={700} anchor="middle">v5</T>
      <Arrow x1={78} y1={34} x2={330} y2={34} />
      {[96, 174, 252].map((x) => (
        <g key={x}>
          <rect x={x} y={20} width={64} height={28} rx={6} fill="var(--surface)" stroke={C.muted} strokeWidth={1.5} />
          <T x={x + 32} y={39} size={12} anchor="middle">addenda</T>
        </g>
      ))}
      <T x={200} y={70} size={12} anchor="middle" color={C.muted}>exam reviewed each year against addenda</T>
      <Box x={4} y={92} w={130} h={72} stroke={C.muted} dashed />
      <Lines x={69} y={120} lines={['standard', 'doesn’t fit?']} size={13} weight={700} gap={17} />
      <Arrow x1={138} y1={128} x2={168} y2={128} />
      <Box x={172} y={92} w={164} h={72} stroke={C.accent} />
      <Lines x={182} y={114} lines={['equivalency in the', 'project priorities library,', 'or ask USGBC']} size={12} gap={16} anchor="start" />
    </Svg>
  );
}

export function BenefitsGrid() {
  const items = [
    { icon: 'coins', t: ['lower running', 'costs, value'], c: C.accent },
    { icon: 'recycle', t: ['less waste', 'to landfill'], c: C.cat('MR') },
    { icon: 'bolt', t: ['energy &', 'water saved'], c: C.cat('EA') },
    { icon: 'leaf', t: ['habitat &', 'biodiversity'], c: C.eco },
    { icon: 'magnifier', t: ['market', 'transparency'], c: C.muted },
    { icon: 'heart', t: ['healthier,', 'productive'], c: C.qol },
    { icon: 'cloud', t: ['lower GHG', 'emissions'], c: C.decarb },
    { icon: 'percent', t: ['incentives,', 'zoning'], c: C.cat('LT') },
  ];
  return (
    <Svg w={340} h={196} title="Benefits of LEED" desc="Eight benefits: lower operating costs and higher asset value; less waste to landfill; energy and water conservation; habitat and biodiversity; market transparency; healthier, more productive spaces; lower greenhouse gas emissions; incentives such as tax rebates and zoning allowances.">
      {items.map((it, i) => {
        const x = 2 + (i % 4) * 85;
        const y = 4 + Math.floor(i / 4) * 96;
        return (
          <g key={it.icon}>
            <Box x={x} y={y} w={80} h={88} stroke={it.c} width={2} />
            <Icon name={it.icon} x={x + 26} y={y + 10} size={28} color={it.c} />
            <Lines x={x + 40} y={y + 60} lines={it.t} size={11.5} gap={14} />
          </g>
        );
      })}
    </Svg>
  );
}

export function Occupants({ scenario }: P) {
  const med = scenario === 'medical';
  const reg = med ? ['doctors, nurses', 'reception staff', 'cleaners', 'inpatients (wards)'] : ['employees, staff', 'residents', 'hotel guests', 'inpatients', 'K–12 students'];
  const vis = med ? ['outpatients', 'people visiting', 'occasionally'] : ['shoppers', 'outpatients', 'weekly volunteers', 'university', 'class students'];
  return (
    <Svg w={340} h={180} title={med ? 'Occupants in a medical building' : 'Regular building occupants versus visitors'} desc={`Regular building occupants: ${reg.join(', ')}. Visitors: ${vis.join(' ')}.`}>
      <Box x={4} y={6} w={160} h={168} stroke={C.accent} fill={C.accentSoft} />
      <Icon name="people" x={16} y={16} size={28} color={C.accent} />
      <T x={52} y={30} size={14} weight={700}>Regular</T>
      <T x={52} y={46} size={12} color={C.muted}>routine users</T>
      <Lines x={18} y={76} lines={reg.map((r) => '• ' + r)} size={12.5} gap={19} anchor="start" />
      <Box x={176} y={6} w={160} h={168} stroke={C.muted} dashed />
      <Icon name="person" x={188} y={16} size={28} color={C.muted} />
      <T x={224} y={30} size={14} weight={700}>Visitors</T>
      <T x={224} y={46} size={12} color={C.muted}>intermittent users</T>
      <Lines x={190} y={76} lines={vis.map((r, i) => (med && i > 0) || (!med && i === 4) ? '  ' + r : '• ' + r)} size={12.5} gap={19} anchor="start" />
    </Svg>
  );
}

export function AveragePeak() {
  const pts = [10, 10, 10, 12, 40, 85, 95, 100, 90, 98, 92, 70, 30, 14, 10];
  const x = (i: number) => 30 + i * 21;
  const y = (v: number) => 150 - v * 1.2;
  const avg = pts.reduce((a, b) => a + b, 0) / pts.length;
  const peakI = pts.indexOf(Math.max(...pts));
  return (
    <Svg w={340} h={180} title="Daily average versus peak occupancy" desc="A line showing people in a building through a day, rising in the morning and falling in the evening. A dashed line marks the daily average; a dot marks the peak, the most people at one time.">
      <path d="M30 150 H330" stroke={C.line} strokeWidth={1.5} />
      <path d={pts.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ')} fill="none" stroke={C.accent} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M30 ${y(avg)} H330`} stroke={C.ink} strokeWidth={2} strokeDasharray="6 5" />
      <T x={32} y={y(avg) - 6} size={12.5} weight={700}>daily average</T>
      <circle cx={x(peakI)} cy={y(pts[peakI])} r={6} fill={C.bad} />
      <T x={x(peakI)} y={y(pts[peakI]) - 12} size={12.5} weight={700} anchor="middle">peak</T>
      <T x={30} y={170} size={12} color={C.muted}>morning</T>
      <T x={330} y={170} size={12} color={C.muted} anchor="end">night</T>
    </Svg>
  );
}
