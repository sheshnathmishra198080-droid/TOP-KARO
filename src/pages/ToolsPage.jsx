import React, { useEffect, useState } from 'react';
import {
  Atom,
  BookOpen,
  Calculator,
  Code2,
  FileCode2,
  Keyboard,
  Layers,
  LineChart,
  NotebookPen,
  Plus,
  Ruler,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { evaluateSafeMath, FORMULA_LIBRARY, PERIODIC_ELEMENTS, UNIT_GROUPS } from '../lib/toolsData';
import { plannerFetch } from '../lib/plannerApi';
import { useApp } from '../context/AppContext';

const TOOL_TABS = [
  { id: 'calc', label: 'Scientific Calculator', icon: Calculator },
  { id: 'ptable', label: 'Periodic Table (118)', icon: Atom },
  { id: 'units', label: 'Unit Converter', icon: Ruler },
  { id: 'formulas', label: 'Formula Library', icon: BookOpen },
  { id: 'graph', label: 'Graph & Geometry', icon: LineChart },
  { id: 'flashcards', label: 'Flashcard Maker', icon: Layers },
  { id: 'mindmap', label: 'Notes & Mind-Map', icon: NotebookPen },
  { id: 'language', label: 'Grammar & Citations', icon: Sparkles },
  { id: 'coding', label: 'Python/SQL & Typing', icon: Code2 },
];

const ELEMENT_COLORS = {
  Nonmetal: 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-800',
  'Noble Gas': 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/50 dark:text-purple-200 dark:border-purple-800',
  'Alkali Metal': 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800',
  'Alkaline Earth': 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800',
  Metalloid: 'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-950/50 dark:text-teal-200 dark:border-teal-800',
  Halogen: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800',
  'Transition Metal': 'bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-950/50 dark:text-indigo-200 dark:border-indigo-800',
  'Post-Transition': 'bg-slate-200 text-slate-900 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  Lanthanide: 'bg-pink-100 text-pink-900 border-pink-300 dark:bg-pink-950/50 dark:text-pink-200 dark:border-pink-800',
  Actinide: 'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-950/50 dark:text-orange-200 dark:border-orange-800',
};

const CODING_CHALLENGES = [
  {
    id: 'py1',
    lang: 'Python',
    prompt: 'Trace output: x = [2, 4, 6, 8]; print(sum(x[1:3]))',
    hint: 'List slicing x[1:3] takes index 1 and 2 → [4, 6].',
    expected: '10',
  },
  {
    id: 'py2',
    lang: 'Python',
    prompt: 'Trace output: s = "TOPKARO"; print(s[::-1][:3])',
    hint: 'Reverse "ORAKPOT", take first 3 chars.',
    expected: 'ORA',
  },
  {
    id: 'sql1',
    lang: 'SQL',
    prompt: 'Write SQL clause keyword to keep rows ONLY AFTER GROUP BY aggregation (filters groups, not individual rows):',
    hint: 'WHERE filters rows before grouping; which keyword filters groups?',
    expected: 'HAVING',
  },
];

const TYPING_TEXT = 'Study smart and build genuine understanding across Mathematics Science and Social Science every single day.';

export default function ToolsPage() {
  const { notify } = useApp();
  const [tab, setTab] = useState('calc');

  useEffect(() => {
    document.title = 'Interactive Educational Digital Tools Suite | TOP KARO';
  }, []);

  // 1. Scientific Calculator
  const [calcExpr, setCalcExpr] = useState('sin(30) + sqrt(144)');
  const [calcDeg, setCalcDeg] = useState(true);
  const [calcResult, setCalcResult] = useState('12.5');
  const [calcHistory, setCalcHistory] = useState([]);

  function runCalc(e) {
    if (e) e.preventDefault();
    try {
      const val = evaluateSafeMath(calcExpr, 0, calcDeg);
      if (!Number.isFinite(val)) throw new Error('Undefined');
      const formatted = String(Math.round(val * 1e10) / 1e10);
      setCalcResult(formatted);
      setCalcHistory((prev) => [{ expr: calcExpr, res: formatted }, ...prev].slice(0, 8));
    } catch (err) {
      setCalcResult(`Error: ${err.message}`);
    }
  }

  // 2. Periodic Table
  const [elemQuery, setElemQuery] = useState('');
  const [elemCat, setElemCat] = useState('All');
  const [selectedElem, setSelectedElem] = useState(PERIODIC_ELEMENTS[5]); // Carbon default

  // 3. Unit Converter
  const [unitGroup, setUnitGroup] = useState('Length');
  const [unitVal, setUnitVal] = useState('10');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('m');
  const [tempVal, setTempVal] = useState('37');
  const [tempFrom, setTempFrom] = useState('C');

  // 4. Formulas
  const [formulaSubj, setFormulaSubj] = useState('All');
  const [formulaQ, setFormulaQ] = useState('');

  // 5. Function Grapher + Geometry
  const [graphExpr, setGraphExpr] = useState('0.5 * x^2 - 2');
  const [triBase, setTriBase] = useState('6');
  const [triHeight, setTriHeight] = useState('8');

  // 6 & 7. Saved Flashcards & Mind-Map
  const [assets, setAssets] = useState([]);
  const [deckTitle, setDeckTitle] = useState('');
  const [cardFront, setCardFront] = useState('');
  const [cardBack, setCardBack] = useState('');
  const [draftCards, setDraftCards] = useState([{ front: 'Ohm’s Law Formula', back: 'V = I × R (at constant temperature)' }]);
  const [flippedCard, setFlippedCard] = useState({});
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [mindNodes, setMindNodes] = useState(['Core Topic: Light', 'Reflection (Mirrors)', 'Refraction (Snell’s Law)', 'Power = 1/f(m)']);
  const [newNodeText, setNewNodeText] = useState('');

  // 8. Grammar & Citation
  const [citeStyle, setCiteStyle] = useState('APA');
  const [citeAuthor, setCiteAuthor] = useState('NCERT');
  const [citeYear, setCiteYear] = useState('2026');
  const [citeTitle, setCiteTitle] = useState('Science Textbook for Class X');
  const [citeUrl, setCiteUrl] = useState('https://ncert.nic.in/textbook.php');

  // 9. Coding + Typing
  const [codeAnswers, setCodeAnswers] = useState({});
  const [typingInput, setTypingInput] = useState('');
  const [typingStart, setTypingStart] = useState(null);

  useEffect(() => {
    plannerFetch('/api/workspace/study-assets')
      .then((res) => setAssets(res.assets || []))
      .catch(() => {});
  }, []);

  async function saveDeck(e) {
    e.preventDefault();
    if (!deckTitle.trim() || draftCards.length === 0) return;
    try {
      const res = await plannerFetch('/api/workspace/study-assets', {
        method: 'POST',
        body: JSON.stringify({ assetType: 'flashcard_deck', subjectName: 'Custom Deck', title: deckTitle.trim(), content: { cards: draftCards } }),
      });
      setAssets((prev) => [res.asset, ...prev]);
      setDeckTitle('');
      notify('Custom Flashcard Deck saved!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function saveNoteMindmap(e) {
    e.preventDefault();
    if (!noteTitle.trim()) return;
    try {
      const res = await plannerFetch('/api/workspace/study-assets', {
        method: 'POST',
        body: JSON.stringify({
          assetType: 'mindmap',
          subjectName: 'Study Notes',
          title: noteTitle.trim(),
          content: { body: noteBody, nodes: mindNodes },
        }),
      });
      setAssets((prev) => [res.asset, ...prev]);
      setNoteTitle('');
      setNoteBody('');
      notify('Study note & mind-map saved!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function deleteAsset(id) {
    try {
      await plannerFetch(`/api/workspace/study-assets/${id}`, { method: 'DELETE' });
      setAssets((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  function convertUnit() {
    const grp = UNIT_GROUPS[unitGroup];
    const num = Number(unitVal);
    if (!grp || !Number.isFinite(num) || !grp.units[fromUnit] || !grp.units[toUnit]) return '—';
    const inBase = num * grp.units[fromUnit];
    const out = inBase / grp.units[toUnit];
    return String(Math.round(out * 1e8) / 1e8);
  }

  function convertTemp() {
    const t = Number(tempVal);
    if (!Number.isFinite(t)) return { C: '—', K: '—', F: '—' };
    const c = tempFrom === 'C' ? t : tempFrom === 'K' ? t - 273.15 : (t - 32) * (5 / 9);
    return {
      C: (Math.round(c * 100) / 100).toFixed(2),
      K: (Math.round((c + 273.15) * 100) / 100).toFixed(2),
      F: (Math.round((c * 1.8 + 32) * 100) / 100).toFixed(2),
    };
  }

  function buildGraphPoints() {
    const pts = [];
    for (let px = -5; px <= 5; px += 0.25) {
      try {
        const py = evaluateSafeMath(graphExpr, px, false);
        if (Number.isFinite(py) && Math.abs(py) <= 10) {
          const sx = 150 + px * 28;
          const sy = 150 - py * 14;
          pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
        }
      } catch {}
    }
    return pts.join(' ');
  }

  const typingElapsedSec = typingStart ? Math.max(1, (Date.now() - typingStart) / 1000) : 1;
  const typingWords = typingInput.trim() ? typingInput.trim().split(/\s+/).length : 0;
  const typingWpm = typingStart ? Math.round((typingWords / typingElapsedSec) * 60) : 0;
  const typingCorrectChars = typingInput.split('').filter((ch, i) => ch === TYPING_TEXT[i]).length;
  const typingAcc = typingInput.length > 0 ? Math.round((typingCorrectChars / typingInput.length) * 100) : 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="gradient-hero rounded-3xl p-8 text-white space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase">
          <Calculator className="w-4 h-4 text-sky-300" /> TOP KARO Interactive Tools
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold">Free Educational Digital Tools Suite</h1>
        <p className="text-slate-200 text-sm sm:text-base max-w-2xl">
          Scientific Calculator, All-118 Periodic Table, Unit Converter, Formula Library, Function Grapher, Custom Flashcards, Mind-Map Notes, Citation Helper, Coding Drills &amp; Typing Practice.
        </p>
      </div>

      {/* Tool Tabs */}
      <div className="flex flex-wrap gap-2">
        {TOOL_TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                tab === t.id
                  ? 'bg-electric-600 text-white'
                  : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-electric-500'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. Scientific Calculator */}
      {tab === 'calc' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={runCalc} className="lg:col-span-2 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Scientific &amp; Basic Calculator</h2>
              <button
                type="button"
                onClick={() => setCalcDeg((v) => !v)}
                className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-navy-800 text-xs font-bold"
              >
                Angle Mode: {calcDeg ? 'Degrees' : 'Radians'}
              </button>
            </div>
            <input
              aria-label="Mathematical expression"
              value={calcExpr}
              onChange={(e) => setCalcExpr(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-4 py-3 font-mono text-base font-bold"
              placeholder="e.g. (25^2 - 7^2) / sqrt(144)"
            />
            <div className="rounded-xl bg-navy-950 text-sky-300 px-4 py-3 font-mono text-xl font-extrabold">
              = {calcResult}
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {['sin(', 'cos(', 'tan(', 'log(', 'ln(', 'sqrt(', '7', '8', '9', '/', '^', 'pi', '4', '5', '6', '*', '(', ')', '1', '2', '3', '-', '0', '.', '+', 'e'].map((btn) => (
                <button
                  key={btn}
                  type="button"
                  onClick={() => setCalcExpr((prev) => `${prev}${btn}`)}
                  className="py-2.5 rounded-xl bg-slate-100 dark:bg-navy-800 hover:bg-electric-50 dark:hover:bg-electric-600/20 font-mono text-sm font-bold"
                >
                  {btn}
                </button>
              ))}
              <button type="button" onClick={() => setCalcExpr('')} className="py-2.5 rounded-xl bg-rose-100 text-rose-800 font-bold text-sm">AC</button>
              <button type="submit" className="col-span-2 py-2.5 rounded-xl bg-electric-600 text-white font-bold text-sm">Calculate (=)</button>
            </div>
          </form>

          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h3 className="font-bold text-sm uppercase text-slate-500">Recent Calculations</h3>
            {calcHistory.length === 0 ? (
              <p className="text-xs text-slate-500">Evaluate an expression to store history here.</p>
            ) : (
              calcHistory.map((h, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCalcExpr(h.expr)}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800 hover:border-electric-500 border border-transparent text-xs font-mono"
                >
                  <div className="text-slate-500 truncate">{h.expr}</div>
                  <div className="font-bold text-navy-900 dark:text-white">= {h.res}</div>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* 2. Periodic Table (All 118 Elements) */}
      {tab === 'ptable' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={elemQuery}
                onChange={(e) => setElemQuery(e.target.value)}
                placeholder="Search element name, symbol, or atomic number..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <select
              value={elemCat}
              onChange={(e) => setElemCat(e.target.value)}
              aria-label="Filter element category"
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold"
            >
              <option value="All">All 118 Elements</option>
              {Object.keys(ELEMENT_COLORS).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {selectedElem && (
            <div className="rounded-2xl bg-navy-900 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-electric-600 flex flex-col items-center justify-center shrink-0">
                  <span className="text-[11px] font-bold text-sky-200">Z = {selectedElem[0]}</span>
                  <span className="text-2xl font-extrabold">{selectedElem[1]}</span>
                </div>
                <div>
                  <h2 className="text-2xl font-extrabold">{selectedElem[2]}</h2>
                  <p className="text-xs text-sky-200">{selectedElem[6]} · Group {selectedElem[4]} · Period {selectedElem[5]}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
                <div><span className="text-slate-400 block">Atomic Mass</span><strong>{selectedElem[3]} u</strong></div>
                <div><span className="text-slate-400 block">Electron Config</span><strong className="font-mono">{selectedElem[7]}</strong></div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-9 lg:grid-cols-12 gap-2">
            {PERIODIC_ELEMENTS.filter((el) => {
              const q = elemQuery.trim().toLowerCase();
              const matchQ = !q || el[2].toLowerCase().includes(q) || el[1].toLowerCase() === q || String(el[0]) === q;
              const matchCat = elemCat === 'All' || el[6] === elemCat;
              return matchQ && matchCat;
            }).map((el) => (
              <button
                key={el[0]}
                type="button"
                onClick={() => setSelectedElem(el)}
                className={`p-2 rounded-xl border text-left transition-transform hover:scale-105 ${ELEMENT_COLORS[el[6]] || ''} ${selectedElem?.[0] === el[0] ? 'ring-2 ring-electric-600' : ''}`}
              >
                <div className="text-[10px] font-bold opacity-80">{el[0]}</div>
                <div className="text-base font-extrabold leading-tight">{el[1]}</div>
                <div className="text-[10px] truncate">{el[2]}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. Unit & Temperature Converter */}
      {tab === 'units' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">SI &amp; Common Unit Converter</h2>
            <select
              value={unitGroup}
              onChange={(e) => {
                const g = e.target.value;
                setUnitGroup(g);
                const keys = Object.keys(UNIT_GROUPS[g].units);
                setFromUnit(keys[0]);
                setToUnit(keys[1] || keys[0]);
              }}
              aria-label="Unit Category"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-bold"
            >
              {Object.keys(UNIT_GROUPS).map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <div className="grid grid-cols-3 gap-2 items-center">
              <input type="number" value={unitVal} onChange={(e) => setUnitVal(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-bold" />
              <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm">
                {Object.keys(UNIT_GROUPS[unitGroup].units).map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
              <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm">
                {Object.keys(UNIT_GROUPS[unitGroup].units).map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div className="rounded-xl bg-electric-50 dark:bg-electric-600/20 p-4 text-center font-mono text-lg font-extrabold text-electric-700 dark:text-sky-300">
              {unitVal || 0} {fromUnit} = {convertUnit()} {toUnit}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Temperature Scale Converter (°C / K / °F)</h2>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" value={tempVal} onChange={(e) => setTempVal(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-bold" />
              <select value={tempFrom} onChange={(e) => setTempFrom(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold">
                <option value="C">Celsius (°C)</option>
                <option value="K">Kelvin (K)</option>
                <option value="F">Fahrenheit (°F)</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              {Object.entries(convertTemp()).map(([unit, v]) => (
                <div key={unit} className="rounded-xl bg-slate-50 dark:bg-navy-800 p-3">
                  <div className="text-xs text-slate-500">{unit === 'K' ? 'Kelvin' : `°${unit}`}</div>
                  <div className="font-mono font-extrabold text-navy-900 dark:text-white">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Formula Library */}
      {tab === 'formulas' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            {['All', 'Mathematics', 'Physics', 'Chemistry'].map((s) => (
              <button key={s} type="button" onClick={() => setFormulaSubj(s)} className={`px-3.5 py-2 rounded-xl text-xs font-bold ${formulaSubj === s ? 'bg-electric-600 text-white' : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800'}`}>
                {s}
              </button>
            ))}
            <input value={formulaQ} onChange={(e) => setFormulaQ(e.target.value)} placeholder="Search formula..." className="flex-1 min-w-[200px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FORMULA_LIBRARY.filter((f) => (formulaSubj === 'All' || f.subj === formulaSubj) && (`${f.name} ${f.expr}`).toLowerCase().includes(formulaQ.toLowerCase())).map((f) => (
              <div key={f.name} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2">
                <div className="text-xs font-bold text-electric-600 dark:text-sky-400">{f.subj} · Class {f.cls}</div>
                <h3 className="font-bold text-navy-900 dark:text-white">{f.name}</h3>
                <div className="rounded-xl bg-navy-950 text-sky-300 p-3 font-mono text-xs sm:text-sm overflow-x-auto">{f.expr}</div>
                <p className="text-xs text-slate-500">{f.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Function Grapher & Geometry */}
      {tab === 'graph' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Interactive Function Plotter f(x)</h2>
            <input value={graphExpr} onChange={(e) => setGraphExpr(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 font-mono text-sm" placeholder="e.g. 0.5*x^2 - 2 or sin(x)*4" />
            <svg viewBox="0 0 300 300" className="w-full max-w-sm mx-auto rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
              <line x1="0" y1="150" x2="300" y2="150" stroke="#94a3b8" strokeWidth="1" />
              <line x1="150" y1="0" x2="150" y2="300" stroke="#94a3b8" strokeWidth="1" />
              <polyline fill="none" stroke="#1D6BFF" strokeWidth="2.5" points={buildGraphPoints()} />
            </svg>
          </div>
          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Right Triangle &amp; Geometry Calculator</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-500">Base (cm)</label>
                <input type="number" value={triBase} onChange={(e) => setTriBase(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-bold" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">Height / Perpendicular (cm)</label>
                <input type="number" value={triHeight} onChange={(e) => setTriHeight(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-bold" />
              </div>
            </div>
            {(() => {
              const b = Math.max(0, Number(triBase) || 0);
              const h = Math.max(0, Number(triHeight) || 0);
              const hyp = Math.sqrt(b * b + h * h);
              return (
                <div className="rounded-xl bg-slate-50 dark:bg-navy-800 p-4 space-y-1 text-sm font-mono">
                  <div>Hypotenuse c = <strong>{hyp.toFixed(3)} cm</strong></div>
                  <div>Area (½·b·h) = <strong>{(0.5 * b * h).toFixed(2)} cm²</strong></div>
                  <div>sin θ (opposite/hyp) = <strong>{hyp > 0 ? (h / hyp).toFixed(4) : '0'}</strong></div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* 6. Custom Flashcard Studio */}
      {tab === 'flashcards' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={saveDeck} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Create Custom Flashcard Deck</h2>
            <input required value={deckTitle} onChange={(e) => setDeckTitle(e.target.value)} placeholder="Deck Title (e.g. Organic Chemistry Reactions)" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input value={cardFront} onChange={(e) => setCardFront(e.target.value)} placeholder="Card Front (Question / Term)" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs" />
              <input value={cardBack} onChange={(e) => setCardBack(e.target.value)} placeholder="Card Back (Answer / Formula)" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs" />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!cardFront.trim() || !cardBack.trim()) return;
                setDraftCards((prev) => [...prev, { front: cardFront.trim(), back: cardBack.trim() }]);
                setCardFront('');
                setCardBack('');
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-navy-800 text-xs font-bold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Card ({draftCards.length} in draft)
            </button>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-electric-600 text-white text-sm font-bold">Save Deck</button>
          </form>

          <div className="space-y-3">
            <h3 className="font-bold text-navy-900 dark:text-white">Your Flashcard Decks (Tap any card to flip)</h3>
            {assets.filter((a) => a.asset_type === 'flashcard_deck').map((deck) => (
              <div key={deck.id} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <strong className="text-sm">{deck.title}</strong>
                  <button type="button" onClick={() => deleteAsset(deck.id)} aria-label="Delete deck" className="text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(deck.content?.cards || []).map((c, idx) => {
                    const fk = `${deck.id}-${idx}`;
                    const showBack = Boolean(flippedCard[fk]);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFlippedCard((prev) => ({ ...prev, [fk]: !prev[fk] }))}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-left text-xs"
                      >
                        <div className="text-[10px] font-bold uppercase text-electric-600">{showBack ? 'Answer' : 'Prompt'}</div>
                        <div className="font-semibold mt-0.5">{showBack ? c.back : c.front}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. Study Notes & Mind-Map Builder */}
      {tab === 'mindmap' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={saveNoteMindmap} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Study Note &amp; Mind-Map Builder</h2>
            <input required value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="Topic Title (e.g. Nationalism in India Timeline)" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold" />
            <textarea rows={3} value={noteBody} onChange={(e) => setNoteBody(e.target.value)} placeholder="Write concise key points in your own words..." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <input value={newNodeText} onChange={(e) => setNewNodeText(e.target.value)} placeholder="Add Mind-Map Branch Node..." className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs" />
              <button
                type="button"
                onClick={() => {
                  if (!newNodeText.trim()) return;
                  setMindNodes((prev) => [...prev, newNodeText.trim()]);
                  setNewNodeText('');
                }}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-navy-800 text-xs font-bold"
              >
                + Node
              </button>
            </div>
            <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-slate-50 dark:bg-navy-800">
              {mindNodes.map((n, i) => (
                <span key={i} className={`px-3 py-1 rounded-full text-xs font-bold ${i === 0 ? 'bg-navy-900 text-white' : 'bg-electric-100 text-electric-800 dark:bg-electric-600/30 dark:text-sky-200'}`}>
                  {n}
                </span>
              ))}
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-electric-600 text-white text-sm font-bold">Save Note &amp; Mind-Map</button>
          </form>

          <div className="space-y-3">
            <h3 className="font-bold text-navy-900 dark:text-white">Saved Notes &amp; Mind-Maps</h3>
            {assets.filter((a) => a.asset_type === 'mindmap' || a.asset_type === 'note').map((a) => (
              <div key={a.id} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <strong className="text-sm">{a.title}</strong>
                  <button type="button" onClick={() => deleteAsset(a.id)} aria-label="Delete note" className="text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                </div>
                {a.content?.body && <p className="text-xs text-slate-600 dark:text-slate-400 whitespace-pre-line">{a.content.body}</p>}
                {a.content?.nodes?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {a.content.nodes.map((nd, idx) => (
                      <span key={idx} className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-navy-800 text-[11px] font-semibold">{nd}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. Grammar, Vocab & Citation Helper */}
      {tab === 'language' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">CBSE Citation Formatter (Projects &amp; Research)</h2>
            <div className="grid grid-cols-2 gap-2">
              <select value={citeStyle} onChange={(e) => setCiteStyle(e.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs font-bold">
                <option value="APA">APA Style</option>
                <option value="MLA">MLA Style</option>
              </select>
              <input value={citeYear} onChange={(e) => setCiteYear(e.target.value)} placeholder="Year" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs" />
            </div>
            <input value={citeAuthor} onChange={(e) => setCiteAuthor(e.target.value)} placeholder="Author / Organization" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs" />
            <input value={citeTitle} onChange={(e) => setCiteTitle(e.target.value)} placeholder="Resource Title" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs" />
            <input value={citeUrl} onChange={(e) => setCiteUrl(e.target.value)} placeholder="Source URL" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs" />
            <div className="rounded-xl bg-slate-50 dark:bg-navy-800 p-3.5 text-xs font-mono">
              {citeStyle === 'APA'
                ? `${citeAuthor}. (${citeYear}). ${citeTitle}. Retrieved from ${citeUrl}`
                : `${citeAuthor}. "${citeTitle}." Web, ${citeYear}, ${citeUrl}.`}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3 text-xs sm:text-sm">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">English Grammar &amp; Writing Checklist</h2>
            <div className="space-y-2 text-slate-700 dark:text-slate-300">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800"><strong>Subject-Verb Agreement:</strong> "Neither the teacher nor the students <em>were</em> absent" (verb matches nearer noun).</div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800"><strong>Reported Speech:</strong> Present simple shifts to past simple when reporting verb is past ("She said she <em>studied</em> daily").</div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800"><strong>Precision Vocabulary:</strong> Replace "very big/good" with <em>substantial, pivotal, coherent, resilient</em>.</div>
            </div>
          </div>
        </div>
      )}

      {/* 9. Python/SQL Playground + Typing Speed Trainer */}
      {tab === 'coding' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
              <FileCode2 className="w-5 h-5 text-electric-600" /> Interactive Python &amp; SQL Drills
            </h2>
            {CODING_CHALLENGES.map((c) => {
              const val = String(codeAnswers[c.id] || '').trim();
              const isCorrect = val && val.toUpperCase() === c.expected.toUpperCase();
              return (
                <div key={c.id} className="rounded-xl bg-slate-50 dark:bg-navy-800 p-4 space-y-2">
                  <span className="text-[11px] font-bold uppercase text-electric-600 dark:text-sky-400">{c.lang}</span>
                  <div className="font-mono text-xs font-bold">{c.prompt}</div>
                  <input
                    value={codeAnswers[c.id] || ''}
                    onChange={(e) => setCodeAnswers((prev) => ({ ...prev, [c.id]: e.target.value }))}
                    placeholder="Type exact output / keyword..."
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-1.5 font-mono text-xs"
                  />
                  {val && (
                    <div className={`text-xs font-bold ${isCorrect ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {isCorrect ? 'Correct!' : `Hint: ${c.hint}`}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                <Keyboard className="w-5 h-5 text-emerald-500" /> Typing Practice (IT 402 Prep)
              </h2>
              <button type="button" onClick={() => { setTypingInput(''); setTypingStart(null); }} className="text-xs font-bold text-electric-600 hover:underline">Reset</button>
            </div>
            <p className="rounded-xl bg-navy-950 text-sky-200 p-4 font-mono text-xs sm:text-sm leading-relaxed select-none">
              {TYPING_TEXT}
            </p>
            <textarea
              rows={3}
              value={typingInput}
              onChange={(e) => {
                if (!typingStart && e.target.value.length > 0) setTypingStart(Date.now());
                setTypingInput(e.target.value);
              }}
              placeholder="Start typing the passage above to measure WPM and accuracy..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 p-3 font-mono text-xs sm:text-sm"
            />
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-slate-50 dark:bg-navy-800 p-3"><div className="text-xs text-slate-500">Speed</div><div className="text-xl font-extrabold text-electric-600">{typingWpm} WPM</div></div>
              <div className="rounded-xl bg-slate-50 dark:bg-navy-800 p-3"><div className="text-xs text-slate-500">Accuracy</div><div className="text-xl font-extrabold text-emerald-600">{typingAcc}%</div></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
