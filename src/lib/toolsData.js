// Compact verified scientific, mathematical & reference datasets for /tools
// Elements: [number, symbol, name, mass, group, period, category, electronConfig]
export const PERIODIC_ELEMENTS = [
  [1,'H','Hydrogen','1.008',1,1,'Nonmetal','1s¹'],
  [2,'He','Helium','4.0026',18,1,'Noble Gas','1s²'],
  [3,'Li','Lithium','6.94',1,2,'Alkali Metal','[He] 2s¹'],
  [4,'Be','Beryllium','9.0122',2,2,'Alkaline Earth','[He] 2s²'],
  [5,'B','Boron','10.81',13,2,'Metalloid','[He] 2s² 2p¹'],
  [6,'C','Carbon','12.011',14,2,'Nonmetal','[He] 2s² 2p²'],
  [7,'N','Nitrogen','14.007',15,2,'Nonmetal','[He] 2s² 2p³'],
  [8,'O','Oxygen','15.999',16,2,'Nonmetal','[He] 2s² 2p⁴'],
  [9,'F','Fluorine','18.998',17,2,'Halogen','[He] 2s² 2p⁵'],
  [10,'Ne','Neon','20.180',18,2,'Noble Gas','[He] 2s² 2p⁶'],
  [11,'Na','Sodium','22.990',1,3,'Alkali Metal','[Ne] 3s¹'],
  [12,'Mg','Magnesium','24.305',2,3,'Alkaline Earth','[Ne] 3s²'],
  [13,'Al','Aluminium','26.982',13,3,'Post-Transition','[Ne] 3s² 3p¹'],
  [14,'Si','Silicon','28.085',14,3,'Metalloid','[Ne] 3s² 3p²'],
  [15,'P','Phosphorus','30.974',15,3,'Nonmetal','[Ne] 3s² 3p³'],
  [16,'S','Sulfur','32.06',16,3,'Nonmetal','[Ne] 3s² 3p⁴'],
  [17,'Cl','Chlorine','35.45',17,3,'Halogen','[Ne] 3s² 3p⁵'],
  [18,'Ar','Argon','39.948',18,3,'Noble Gas','[Ne] 3s² 3p⁶'],
  [19,'K','Potassium','39.098',1,4,'Alkali Metal','[Ar] 4s¹'],
  [20,'Ca','Calcium','40.078',2,4,'Alkaline Earth','[Ar] 4s²'],
  [21,'Sc','Scandium','44.956',3,4,'Transition Metal','[Ar] 3d¹ 4s²'],
  [22,'Ti','Titanium','47.867',4,4,'Transition Metal','[Ar] 3d² 4s²'],
  [23,'V','Vanadium','50.942',5,4,'Transition Metal','[Ar] 3d³ 4s²'],
  [24,'Cr','Chromium','51.996',6,4,'Transition Metal','[Ar] 3d⁵ 4s¹'],
  [25,'Mn','Manganese','54.938',7,4,'Transition Metal','[Ar] 3d⁵ 4s²'],
  [26,'Fe','Iron','55.845',8,4,'Transition Metal','[Ar] 3d⁶ 4s²'],
  [27,'Co','Cobalt','58.933',9,4,'Transition Metal','[Ar] 3d⁷ 4s²'],
  [28,'Ni','Nickel','58.693',10,4,'Transition Metal','[Ar] 3d⁸ 4s²'],
  [29,'Cu','Copper','63.546',11,4,'Transition Metal','[Ar] 3d¹⁰ 4s¹'],
  [30,'Zn','Zinc','65.38',12,4,'Transition Metal','[Ar] 3d¹⁰ 4s²'],
  [31,'Ga','Gallium','69.723',13,4,'Post-Transition','[Ar] 3d¹⁰ 4s² 4p¹'],
  [32,'Ge','Germanium','72.630',14,4,'Metalloid','[Ar] 3d¹⁰ 4s² 4p²'],
  [33,'As','Arsenic','74.922',15,4,'Metalloid','[Ar] 3d¹⁰ 4s² 4p³'],
  [34,'Se','Selenium','78.971',16,4,'Nonmetal','[Ar] 3d¹⁰ 4s² 4p⁴'],
  [35,'Br','Bromine','79.904',17,4,'Halogen','[Ar] 3d¹⁰ 4s² 4p⁵'],
  [36,'Kr','Krypton','83.798',18,4,'Noble Gas','[Ar] 3d¹⁰ 4s² 4p⁶'],
  [37,'Rb','Rubidium','85.468',1,5,'Alkali Metal','[Kr] 5s¹'],
  [38,'Sr','Strontium','87.62',2,5,'Alkaline Earth','[Kr] 5s²'],
  [39,'Y','Yttrium','88.906',3,5,'Transition Metal','[Kr] 4d¹ 5s²'],
  [40,'Zr','Zirconium','91.224',4,5,'Transition Metal','[Kr] 4d² 5s²'],
  [41,'Nb','Niobium','92.906',5,5,'Transition Metal','[Kr] 4d⁴ 5s¹'],
  [42,'Mo','Molybdenum','95.95',6,5,'Transition Metal','[Kr] 4d⁵ 5s¹'],
  [43,'Tc','Technetium','(98)',7,5,'Transition Metal','[Kr] 4d⁵ 5s²'],
  [44,'Ru','Ruthenium','101.07',8,5,'Transition Metal','[Kr] 4d⁷ 5s¹'],
  [45,'Rh','Rhodium','102.91',9,5,'Transition Metal','[Kr] 4d⁸ 5s¹'],
  [46,'Pd','Palladium','106.42',10,5,'Transition Metal','[Kr] 4d¹⁰'],
  [47,'Ag','Silver','107.87',11,5,'Transition Metal','[Kr] 4d¹⁰ 5s¹'],
  [48,'Cd','Cadmium','112.41',12,5,'Transition Metal','[Kr] 4d¹⁰ 5s²'],
  [49,'In','Indium','114.82',13,5,'Post-Transition','[Kr] 4d¹⁰ 5s² 5p¹'],
  [50,'Sn','Tin','118.71',14,5,'Post-Transition','[Kr] 4d¹⁰ 5s² 5p²'],
  [51,'Sb','Antimony','121.76',15,5,'Metalloid','[Kr] 4d¹⁰ 5s² 5p³'],
  [52,'Te','Tellurium','127.60',16,5,'Metalloid','[Kr] 4d¹⁰ 5s² 5p⁴'],
  [53,'I','Iodine','126.90',17,5,'Halogen','[Kr] 4d¹⁰ 5s² 5p⁵'],
  [54,'Xe','Xenon','131.29',18,5,'Noble Gas','[Kr] 4d¹⁰ 5s² 5p⁶'],
  [55,'Cs','Caesium','132.91',1,6,'Alkali Metal','[Xe] 6s¹'],
  [56,'Ba','Barium','137.33',2,6,'Alkaline Earth','[Xe] 6s²'],
  [57,'La','Lanthanum','138.91',3,6,'Lanthanide','[Xe] 5d¹ 6s²'],
  [58,'Ce','Cerium','140.12',3,6,'Lanthanide','[Xe] 4f¹ 5d¹ 6s²'],
  [59,'Pr','Praseodymium','140.91',3,6,'Lanthanide','[Xe] 4f³ 6s²'],
  [60,'Nd','Neodymium','144.24',3,6,'Lanthanide','[Xe] 4f⁴ 6s²'],
  [61,'Pm','Promethium','(145)',3,6,'Lanthanide','[Xe] 4f⁵ 6s²'],
  [62,'Sm','Samarium','150.36',3,6,'Lanthanide','[Xe] 4f⁶ 6s²'],
  [63,'Eu','Europium','151.96',3,6,'Lanthanide','[Xe] 4f⁷ 6s²'],
  [64,'Gd','Gadolinium','157.25',3,6,'Lanthanide','[Xe] 4f⁷ 5d¹ 6s²'],
  [65,'Tb','Terbium','158.93',3,6,'Lanthanide','[Xe] 4f⁹ 6s²'],
  [66,'Dy','Dysprosium','162.50',3,6,'Lanthanide','[Xe] 4f¹⁰ 6s²'],
  [67,'Ho','Holmium','164.93',3,6,'Lanthanide','[Xe] 4f¹¹ 6s²'],
  [68,'Er','Erbium','167.26',3,6,'Lanthanide','[Xe] 4f¹² 6s²'],
  [69,'Tm','Thulium','168.93',3,6,'Lanthanide','[Xe] 4f¹³ 6s²'],
  [70,'Yb','Ytterbium','173.05',3,6,'Lanthanide','[Xe] 4f¹⁴ 6s²'],
  [71,'Lu','Lutetium','174.97',3,6,'Lanthanide','[Xe] 4f¹⁴ 5d¹ 6s²'],
  [72,'Hf','Hafnium','178.49',4,6,'Transition Metal','[Xe] 4f¹⁴ 5d² 6s²'],
  [73,'Ta','Tantalum','180.95',5,6,'Transition Metal','[Xe] 4f¹⁴ 5d³ 6s²'],
  [74,'W','Tungsten','183.84',6,6,'Transition Metal','[Xe] 4f¹⁴ 5d⁴ 6s²'],
  [75,'Re','Rhenium','186.21',7,6,'Transition Metal','[Xe] 4f¹⁴ 5d⁵ 6s²'],
  [76,'Os','Osmium','190.23',8,6,'Transition Metal','[Xe] 4f¹⁴ 5d⁶ 6s²'],
  [77,'Ir','Iridium','192.22',9,6,'Transition Metal','[Xe] 4f¹⁴ 5d⁷ 6s²'],
  [78,'Pt','Platinum','195.08',10,6,'Transition Metal','[Xe] 4f¹⁴ 5d⁹ 6s¹'],
  [79,'Au','Gold','196.97',11,6,'Transition Metal','[Xe] 4f¹⁴ 5d¹⁰ 6s¹'],
  [80,'Hg','Mercury','200.59',12,6,'Transition Metal','[Xe] 4f¹⁴ 5d¹⁰ 6s²'],
  [81,'Tl','Thallium','204.38',13,6,'Post-Transition','[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹'],
  [82,'Pb','Lead','207.2',14,6,'Post-Transition','[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²'],
  [83,'Bi','Bismuth','208.98',15,6,'Post-Transition','[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³'],
  [84,'Po','Polonium','(209)',16,6,'Post-Transition','[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴'],
  [85,'At','Astatine','(210)',17,6,'Halogen','[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵'],
  [86,'Rn','Radon','(222)',18,6,'Noble Gas','[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶'],
  [87,'Fr','Francium','(223)',1,7,'Alkali Metal','[Rn] 7s¹'],
  [88,'Ra','Radium','(226)',2,7,'Alkaline Earth','[Rn] 7s²'],
  [89,'Ac','Actinium','(227)',3,7,'Actinide','[Rn] 6d¹ 7s²'],
  [90,'Th','Thorium','232.04',3,7,'Actinide','[Rn] 6d² 7s²'],
  [91,'Pa','Protactinium','231.04',3,7,'Actinide','[Rn] 5f² 6d¹ 7s²'],
  [92,'U','Uranium','238.03',3,7,'Actinide','[Rn] 5f³ 6d¹ 7s²'],
  [93,'Np','Neptunium','(237)',3,7,'Actinide','[Rn] 5f⁴ 6d¹ 7s²'],
  [94,'Pu','Plutonium','(244)',3,7,'Actinide','[Rn] 5f⁶ 7s²'],
  [95,'Am','Americium','(243)',3,7,'Actinide','[Rn] 5f⁷ 7s²'],
  [96,'Cm','Curium','(247)',3,7,'Actinide','[Rn] 5f⁷ 6d¹ 7s²'],
  [97,'Bk','Berkelium','(247)',3,7,'Actinide','[Rn] 5f⁹ 7s²'],
  [98,'Cf','Californium','(251)',3,7,'Actinide','[Rn] 5f¹⁰ 7s²'],
  [99,'Es','Einsteinium','(252)',3,7,'Actinide','[Rn] 5f¹¹ 7s²'],
  [100,'Fm','Fermium','(257)',3,7,'Actinide','[Rn] 5f¹² 7s²'],
  [101,'Md','Mendelevium','(258)',3,7,'Actinide','[Rn] 5f¹³ 7s²'],
  [102,'No','Nobelium','(259)',3,7,'Actinide','[Rn] 5f¹⁴ 7s²'],
  [103,'Lr','Lawrencium','(266)',3,7,'Actinide','[Rn] 5f¹⁴ 7s² 7p¹'],
  [104,'Rf','Rutherfordium','(267)',4,7,'Transition Metal','[Rn] 5f¹⁴ 6d² 7s²'],
  [105,'Db','Dubnium','(268)',5,7,'Transition Metal','[Rn] 5f¹⁴ 6d³ 7s²'],
  [106,'Sg','Seaborgium','(269)',6,7,'Transition Metal','[Rn] 5f¹⁴ 6d⁴ 7s²'],
  [107,'Bh','Bohrium','(270)',7,7,'Transition Metal','[Rn] 5f¹⁴ 6d⁵ 7s²'],
  [108,'Hs','Hassium','(277)',8,7,'Transition Metal','[Rn] 5f¹⁴ 6d⁶ 7s²'],
  [109,'Mt','Meitnerium','(278)',9,7,'Transition Metal','[Rn] 5f¹⁴ 6d⁷ 7s²'],
  [110,'Ds','Darmstadtium','(281)',10,7,'Transition Metal','[Rn] 5f¹⁴ 6d⁸ 7s²'],
  [111,'Rg','Roentgenium','(282)',11,7,'Transition Metal','[Rn] 5f¹⁴ 6d⁹ 7s²'],
  [112,'Cn','Copernicium','(285)',12,7,'Transition Metal','[Rn] 5f¹⁴ 6d¹⁰ 7s²'],
  [113,'Nh','Nihonium','(286)',13,7,'Post-Transition','[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹'],
  [114,'Fl','Flerovium','(289)',14,7,'Post-Transition','[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²'],
  [115,'Mc','Moscovium','(290)',15,7,'Post-Transition','[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³'],
  [116,'Lv','Livermorium','(293)',16,7,'Post-Transition','[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴'],
  [117,'Ts','Tennessine','(294)',17,7,'Halogen','[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵'],
  [118,'Og','Oganesson','(294)',18,7,'Noble Gas','[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶'],
];

export const FORMULA_LIBRARY = [
  { subj: 'Mathematics', cls: '9–10', name: 'Quadratic Formula & Discriminant', expr: 'x = (-b ± √(b² - 4ac)) / 2a | D = b² - 4ac', note: 'D > 0 (2 distinct real roots), D = 0 (equal), D < 0 (no real roots).' },
  { subj: 'Mathematics', cls: '10', name: 'Arithmetic Progression (AP)', expr: 'aₙ = a + (n-1)d | Sₙ = (n/2)[2a + (n-1)d]', note: 'Last term Sₙ = (n/2)(a + l).' },
  { subj: 'Mathematics', cls: '10', name: 'Trigonometric Identities', expr: 'sin²θ + cos²θ = 1 | 1 + tan²θ = sec²θ | 1 + cot²θ = cosec²θ', note: 'Always check acute domain 0° ≤ θ ≤ 90°.' },
  { subj: 'Mathematics', cls: '9–10', name: 'Mensuration Volumes', expr: 'Cylinder: πr²h | Cone: ⅓πr²h | Sphere: (4/3)πr³', note: 'Surface Area Sphere = 4πr².' },
  { subj: 'Mathematics', cls: '11–12', name: 'Integration by Parts & King’s Property', expr: '∫u·v dx = u∫v dx - ∫(u′∫v dx)dx | ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a-x)dx', note: 'ILATE ordering for u.' },
  { subj: 'Mathematics', cls: '12', name: 'Bayes’ Theorem & Conditional Probability', expr: 'P(A|B) = P(A ∩ B)/P(B)', note: 'For independent events P(A∩B) = P(A)P(B).' },
  { subj: 'Physics', cls: '10', name: 'Ohm’s Law, Power & Joule Heating', expr: 'V = I·R | P = V·I = I²R = V²/R | H = I²Rt', note: '1 kWh = 3.6 × 10⁶ J.' },
  { subj: 'Physics', cls: '10 & 12', name: 'Mirror & Lens Equations', expr: 'Mirror: 1/v + 1/u = 1/f | Lens: 1/v - 1/u = 1/f | P = 1/f(m)', note: 'New Cartesian sign convention.' },
  { subj: 'Physics', cls: '12', name: 'Coulomb’s Law & Gauss’s Law', expr: 'F = k·q₁q₂/r² | Φ = ∮E·dA = q_enclosed / ε₀', note: 'k = 9 × 10⁹ N·m²/C².' },
  { subj: 'Physics', cls: '12', name: 'Drift Velocity & AC Impedance', expr: 'I = n·e·A·v_d | Z = √(R² + (X_L - X_C)²)', note: 'Resonance f₀ = 1 / (2π√(LC)).' },
  { subj: 'Chemistry', cls: '11–12', name: 'Ideal Gas & Molarity', expr: 'PV = nRT | M = moles of solute / Volume of solution (L)', note: 'R = 8.314 J/(mol·K).' },
  { subj: 'Chemistry', cls: '12', name: 'Nernst Equation & First-Order Rate', expr: 'E = E° - (0.0591/n) log Q (at 298 K) | t₁/₂ = 0.693 / k', note: 'Half-life of 1st-order reaction is independent of [R]₀.' },
];

export const UNIT_GROUPS = {
  Length: { base: 'm', units: { mm: 0.001, cm: 0.01, m: 1, km: 1000, inch: 0.0254, ft: 0.3048, mile: 1609.344 } },
  Mass: { base: 'kg', units: { mg: 1e-6, g: 0.001, kg: 1, tonne: 1000, oz: 0.0283495, lb: 0.453592 } },
  Area: { base: 'm²', units: { 'cm²': 0.0001, 'm²': 1, hectare: 10000, 'km²': 1e6, acre: 4046.86 } },
  Volume: { base: 'L', units: { mL: 0.001, 'cm³': 0.001, L: 1, 'm³': 1000 } },
  Speed: { base: 'm/s', units: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704 } },
  Energy: { base: 'J', units: { J: 1, kJ: 1000, cal: 4.184, kcal: 4184, eV: 1.602176634e-19, kWh: 3.6e6 } },
  Pressure: { base: 'Pa', units: { Pa: 1, kPa: 1000, bar: 1e5, atm: 101325, mmHg: 133.322 } },
  Data: { base: 'B', units: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824 } },
};

// Safe recursive-descent math expression evaluator (no eval / new Function!)
export function evaluateSafeMath(expr, xVal = 0, useDeg = true) {
  const s = String(expr || '').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  let pos = 0;
  const skipWs = () => { while (pos < s.length && /\s/.test(s[pos])) pos++; };

  const parseExpr = () => {
    let val = parseTerm();
    while (true) {
      skipWs();
      if (s[pos] === '+') { pos++; val += parseTerm(); }
      else if (s[pos] === '-') { pos++; val -= parseTerm(); }
      else break;
    }
    return val;
  };

  const parseTerm = () => {
    let val = parsePower();
    while (true) {
      skipWs();
      if (s[pos] === '*') { pos++; val *= parsePower(); }
      else if (s[pos] === '/') { pos++; val /= parsePower(); }
      else break;
    }
    return val;
  };

  const parsePower = () => {
    let base = parseUnary();
    skipWs();
    if (s[pos] === '^') { pos++; return Math.pow(base, parsePower()); }
    return base;
  };

  const parseUnary = () => {
    skipWs();
    if (s[pos] === '-') { pos++; return -parseUnary(); }
    if (s[pos] === '+') { pos++; return parseUnary(); }
    return parsePrimary();
  };

  const parsePrimary = () => {
    skipWs();
    if (s[pos] === '(') {
      pos++;
      const inner = parseExpr();
      skipWs();
      if (s[pos] === ')') pos++;
      return inner;
    }
    const numMatch = s.slice(pos).match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
    if (numMatch) {
      pos += numMatch[0].length;
      return Number(numMatch[0]);
    }
    const idMatch = s.slice(pos).match(/^[a-zA-Z_]+/);
    if (idMatch) {
      const id = idMatch[0].toLowerCase();
      pos += id.length;
      if (id === 'x') return xVal;
      if (id === 'pi') return Math.PI;
      if (id === 'e') return Math.E;
      skipWs();
      if (s[pos] === '(') {
        pos++;
        const arg = parseExpr();
        skipWs();
        if (s[pos] === ')') pos++;
        const rad = useDeg ? (arg * Math.PI) / 180 : arg;
        if (id === 'sin') return Math.sin(rad);
        if (id === 'cos') return Math.cos(rad);
        if (id === 'tan') return Math.tan(rad);
        if (id === 'sqrt') return Math.sqrt(arg);
        if (id === 'abs') return Math.abs(arg);
        if (id === 'log') return Math.log10(arg);
        if (id === 'ln') return Math.log(arg);
      }
      throw new Error(`Unknown identifier: ${id}`);
    }
    throw new Error('Syntax error');
  };

  const result = parseExpr();
  skipWs();
  if (pos < s.length) throw new Error('Unexpected character');
  return result;
}

export const ACADEMIC_DICTIONARY = [
  { word: 'Analogy', subject: 'English', pos: 'noun', meaning: 'A comparison between two things showing structural similarity to clarify an idea.', synonyms: ['comparison', 'parallel', 'likeness'], antonyms: ['contrast', 'difference'], example: 'Teachers often explain electric circuits using a water-pipe analogy.' },
  { word: 'Coherent', subject: 'English', pos: 'adjective', meaning: 'Logical, clearly organised, and consistent across sentences or arguments.', synonyms: ['logical', 'lucid', 'unified'], antonyms: ['disjointed', 'confused'], example: 'Coherent paragraphs link ideas cleanly with transition words.' },
  { word: 'Empirical', subject: 'Science', pos: 'adjective', meaning: 'Based on careful observation and measurable experiment rather than pure guess.', synonyms: ['experimental', 'observed', 'evidence-based'], antonyms: ['theoretical', 'speculative'], example: 'Ohm’s law was verified using empirical ammeter and voltmeter readings.' },
  { word: 'Hypothesis', subject: 'Science', pos: 'noun', meaning: 'A testable proposed explanation formulated before conducting a controlled experiment.', synonyms: ['proposition', 'tentative theory'], antonyms: ['proven fact', 'certainty'], example: 'State a clear hypothesis before testing germination conditions.' },
  { word: 'Catalyst', subject: 'Chemistry', pos: 'noun', meaning: 'A substance that increases reaction rate without being consumed at completion.', synonyms: ['accelerator', 'enzyme (bio)'], antonyms: ['inhibitor'], example: 'Nickel acts as a catalyst during hydrogenation of vegetable oils.' },
  { word: 'Homeostasis', subject: 'Biology', pos: 'noun', meaning: 'Maintenance of a stable internal environment inside a living organism.', synonyms: ['equilibrium', 'self-regulation'], antonyms: ['imbalance'], example: 'Sweating and shivering help maintain human thermal homeostasis.' },
  { word: 'Commutative', subject: 'Mathematics', pos: 'adjective', meaning: 'Property where changing operand order does not alter the result (a + b = b + a).', synonyms: ['order-independent'], antonyms: ['non-commutative'], example: 'Matrix multiplication is generally not commutative (AB ≠ BA).' },
  { word: 'Asymptote', subject: 'Mathematics', pos: 'noun', meaning: 'A line that a curve approaches infinitely closely without meeting at finite points.', synonyms: ['limiting line'], antonyms: ['secant', 'chord'], example: 'The x- and y-axes are asymptotes of the hyperbola xy = 1.' },
  { word: 'Sovereign', subject: 'Social Science', pos: 'adjective', meaning: 'Possessing supreme independent authority free from external political control.', synonyms: ['independent', 'autonomous'], antonyms: ['subordinate', 'colonial'], example: 'India’s Preamble declares India a Sovereign Democratic Republic.' },
  { word: 'Federalism', subject: 'Social Science', pos: 'noun', meaning: 'Constitutional division of governing powers between central and state governments.', synonyms: ['tier-sharing governance'], antonyms: ['unitary centralism'], example: 'Union, State, and Concurrent Lists reflect Indian federalism.' },
  { word: 'Inflation', subject: 'Economics', pos: 'noun', meaning: 'Sustained rise in the general price level of goods and services over time.', synonyms: ['price escalation'], antonyms: ['deflation'], example: 'Central banks adjust the repo rate carefully to contain inflation.' },
  { word: 'Liquidity', subject: 'Accountancy', pos: 'noun', meaning: 'Ease and speed with which an asset can be converted into cash without loss of value.', synonyms: ['cash convertibility'], antonyms: ['illiquidity'], example: 'The Quick Ratio evaluates immediate short-term business liquidity.' },
  { word: 'Resilient', subject: 'Holistic / English', pos: 'adjective', meaning: 'Able to recover, adapt, and learn constructively after setbacks or stress.', synonyms: ['adaptable', 'hardy'], antonyms: ['fragile', 'brittle'], example: 'Resilient students treat quiz mistakes as diagnostic feedback.' },
  { word: 'Nuance', subject: 'English', pos: 'noun', meaning: 'A subtle distinction in tone, meaning, or expression.', synonyms: ['subtlety', 'shade'], antonyms: ['bluntness'], example: 'Critical readers notice emotional nuance in poetry.' },
  { word: 'Synthesize', subject: 'Holistic / Science', pos: 'verb', meaning: 'To combine multiple ideas, sources, or elements into a unified coherent whole.', synonyms: ['integrate', 'combine'], antonyms: ['separate', 'fragment'], example: 'Synthesize textbook concepts and lab observations in your conclusion.' },
  { word: 'Ambiguous', subject: 'English', pos: 'adjective', meaning: 'Open to more than one possible interpretation; unclear in meaning.', synonyms: ['vague', 'equivocal'], antonyms: ['unambiguous', 'explicit'], example: 'Avoid ambiguous pronouns in formal examination answers.' },
  { word: 'Paramount', subject: 'English', pos: 'adjective', meaning: 'More important than anything else; supreme in priority.', synonyms: ['foremost', 'chief'], antonyms: ['trivial', 'minor'], example: 'Safety precautions are paramount in chemistry laboratories.' },
  { word: 'Mitigate', subject: 'Environmental / English', pos: 'verb', meaning: 'To make a problem, risk, or negative impact less severe or serious.', synonyms: ['alleviate', 'lessen'], antonyms: ['aggravate', 'worsen'], example: 'Rainwater harvesting helps mitigate seasonal groundwater depletion.' },
  { word: 'Vector', subject: 'Physics / Math', pos: 'noun', meaning: 'A physical or mathematical quantity having both magnitude and direction.', synonyms: ['directed magnitude'], antonyms: ['scalar'], example: 'Velocity, force, and electric field intensity are vectors.' },
  { word: 'Immutable', subject: 'Computer Science', pos: 'adjective', meaning: 'Data object whose state or contents cannot be modified in place after creation.', synonyms: ['unchangeable', 'fixed'], antonyms: ['mutable'], example: 'Strings and tuples in Python are immutable objects.' },
];

export function evaluateSpreadsheetCell(grid, cellKey, visited = new Set()) {
  const raw = String(grid[cellKey] ?? '').trim();
  if (!raw.startsWith('=')) {
    const n = Number(raw);
    return raw !== '' && Number.isFinite(n) ? n : raw;
  }
  if (visited.has(cellKey)) return '#CYCLE!';
  const nextVisited = new Set(visited);
  nextVisited.add(cellKey);

  const expandRange = (startRef, endRef) => {
    const sc = startRef[0].toUpperCase().charCodeAt(0);
    const sr = Number(startRef.slice(1));
    const ec = endRef[0].toUpperCase().charCodeAt(0);
    const er = Number(endRef.slice(1));
    const vals = [];
    for (let c = Math.min(sc, ec); c <= Math.max(sc, ec); c++) {
      for (let r = Math.min(sr, er); r <= Math.max(sr, er); r++) {
        const key = `${String.fromCharCode(c)}${r}`;
        const v = Number(evaluateSpreadsheetCell(grid, key, nextVisited));
        if (Number.isFinite(v)) vals.push(v);
      }
    }
    return vals;
  };

  try {
    const expr = raw.slice(1).trim();
    const rangeMatch = expr.match(/^(SUM|AVERAGE|MIN|MAX|COUNT)\(([A-D][1-5]):([A-D][1-5])\)$/i);
    if (rangeMatch) {
      const fn = rangeMatch[1].toUpperCase();
      const nums = expandRange(rangeMatch[2].toUpperCase(), rangeMatch[3].toUpperCase());
      if (fn === 'COUNT') return nums.length;
      if (nums.length === 0) return 0;
      if (fn === 'SUM') return Math.round(nums.reduce((a, b) => a + b, 0) * 1000) / 1000;
      if (fn === 'AVERAGE') return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 1000) / 1000;
      if (fn === 'MIN') return Math.min(...nums);
      if (fn === 'MAX') return Math.max(...nums);
    }

    const replaced = expr.replace(/\b([A-D][1-5])\b/gi, (_m, ref) => {
      const v = Number(evaluateSpreadsheetCell(grid, ref.toUpperCase(), nextVisited));
      return Number.isFinite(v) ? String(v) : '0';
    });
    const val = evaluateSafeMath(replaced, 0, false);
    return Number.isFinite(val) ? Math.round(val * 1000) / 1000 : '#ERR';
  } catch {
    return '#ERR';
  }
}
