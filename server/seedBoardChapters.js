// Verified topic knowledge, formulas, NCERT-style solutions, revision & quiz questions
// for Class 10 & Class 12 CBSE Board 2027 subjects (2026-27 Rationalised NCERT)

export const BOARD_CHAPTER_DATA = {
  // ================= CLASS 10 SCIENCE =================
  '10:science:Acids, Bases and Salts': {
    summary: 'Covers chemical properties of acids and bases with indicators (litmus, phenolphthalein, methyl orange, olfactory), reaction with metals, metal carbonates/hydrogencarbonates, neutralization, pH scale (0–14) and everyday pH importance, and preparation/uses of common salts: NaOH (Chlor-Alkali), Bleaching Powder (CaOCl₂), Baking Soda (NaHCO₃), Washing Soda (Na₂CO₃·10H₂O), and Plaster of Paris (CaSO₄·½H₂O).',
    definitions: [
      { term: 'pH Scale', definition: 'Scale from 0 to 14 measuring H⁺ ion concentration; pH < 7 is acidic, pH = 7 is neutral, pH > 7 is basic.' },
      { term: 'Chlor-Alkali Process', definition: 'Electrolysis of aqueous NaCl (brine) producing NaOH (alkali), Cl₂ (at anode), and H₂ (at cathode).' },
      { term: 'Water of Crystallisation', definition: 'Fixed number of water molecules present in one formula unit of a salt (e.g., CuSO₄·5H₂O, Na₂CO₃·10H₂O).' },
    ],
    formulas: [
      { name: 'Bleaching Powder', formula: 'Ca(OH)₂ + Cl₂ → CaOCl₂ + H₂O', note: 'Used for disinfecting water and bleaching cotton/linen.' },
      { name: 'Baking Soda Heating', formula: '2NaHCO₃ —Δ→ Na₂CO₃ + H₂O + CO₂', note: 'CO₂ makes cakes/bread soft and spongy.' },
      { name: 'Plaster of Paris & Gypsum', formula: 'CaSO₄·½H₂O + 1½H₂O → CaSO₄·2H₂O (Gypsum)', note: 'PoP is stored in moisture-proof containers.' },
    ],
    solutions: [
      {
        exercise_name: 'NCERT Intext',
        question_number: 'Q1',
        difficulty: 'easy',
        question_text: 'Why should curd and sour substances not be kept in brass and copper vessels?',
        steps: ['Curd and sour foods contain organic acids (like lactic acid, citric acid).', 'Acids react with copper and brass (an alloy of Cu and Zn) to form toxic metallic salts that spoil food and harm health.'],
        final_answer: 'Acids react with copper/brass forming harmful toxic salts.',
      },
      {
        exercise_name: 'NCERT Exercise',
        question_number: 'Ex Q9',
        difficulty: 'medium',
        question_text: 'Five solutions A, B, C, D and E when tested with universal indicator showed pH as 4, 1, 11, 7 and 9 respectively. Which solution is (a) neutral, (b) strongly alkaline, (c) strongly acidic, (d) weakly acidic, (e) weakly alkaline?',
        steps: ['pH 7 = neutral (D); pH 11 = strongly alkaline (C); pH 1 = strongly acidic (B); pH 4 = weakly acidic (A); pH 9 = weakly alkaline (E).'],
        final_answer: 'Neutral: D (7); Strongly alkaline: C (11); Strongly acidic: B (1); Weakly acidic: A (4); Weakly alkaline: E (9).',
      },
      {
        exercise_name: 'NCERT Exercise',
        question_number: 'Ex Q13',
        difficulty: 'easy',
        question_text: 'Plaster of Paris should be stored in a moisture-proof container. Explain why.',
        steps: ['In presence of moisture, Plaster of Paris (CaSO₄·½H₂O) absorbs water and sets into a hard solid mass called Gypsum (CaSO₄·2H₂O), making it useless for moulding.'],
        final_answer: 'It absorbs moisture and hardens into Gypsum.',
      },
    ],
    revision: [
      { category: 'very_short', prompt: 'pH of human blood and stomach HCl', answer: 'Human blood: ~7.4; Stomach gastric juice: ~1.2.' },
      { category: 'very_short', prompt: 'Chemical formula of Plaster of Paris', answer: 'CaSO₄·½H₂O (Calcium sulphate hemihydrate).' },
      { category: 'short_2_mark', prompt: 'What is acid rain and how does it affect aquatic life?', answer: 'Rainwater with pH < 5.6 is acid rain; when it flows into rivers, it lowers water pH, making survival of aquatic organisms difficult.' },
      { category: 'last_minute_tip', prompt: 'Milkman & Baking Soda Question', answer: 'Adding a pinch of baking soda makes fresh milk slightly alkaline so lactic acid bacteria take longer to turn it sour.' },
    ],
    quizQuestions: [
      { type: 'mcq', difficulty: 'easy', question: 'A solution turns red litmus blue; its pH is likely to be:', options: ['1', '4', '5', '10'], answer: '10', explanation: 'Bases turn red litmus blue and have pH > 7.' },
      { type: 'mcq', difficulty: 'easy', question: 'Which acid is injected by an ant sting?', options: ['Acetic acid', 'Methanoic acid', 'Tartaric acid', 'Oxalic acid'], answer: 'Methanoic acid', explanation: 'Ant sting injects methanoic (formic) acid, relieved by mild base like baking soda.' },
      { type: 'mcq', difficulty: 'medium', question: 'Which gas is evolved when dilute HCl reacts with crushed egg-shells?', options: ['H₂', 'Cl₂', 'CO₂', 'O₂'], answer: 'CO₂', explanation: 'Egg-shells contain CaCO₃, which reacts with HCl to release CO₂ turning lime water milky.' },
      { type: 'true_false', difficulty: 'easy', question: 'Dry HCl gas turns dry blue litmus paper red.', options: ['True', 'False'], answer: 'False', explanation: 'H⁺ / H₃O⁺ ions form only in aqueous medium.' },
      { type: 'fill_blank', difficulty: 'easy', question: 'The chemical formula of baking soda is ______.', options: [], answer: 'NaHCO3', explanation: 'Sodium hydrogencarbonate (NaHCO₃).' },
      { type: 'one_word', difficulty: 'medium', question: 'Name the mild non-corrosive base used as an antacid to treat indigestion.', options: [], answer: 'Magnesium hydroxide', explanation: 'Milk of magnesia — Mg(OH)₂.' },
      { type: 'numerical', difficulty: 'easy', question: 'What is the pH value of pure neutral distilled water at 298 K?', options: [], answer: '7', explanation: 'Neutral pH = 7.' },
      { type: 'mcq', difficulty: 'medium', question: 'In the Chlor-Alkali process, which gas is liberated at the anode?', options: ['Hydrogen', 'Chlorine', 'Oxygen', 'Nitrogen'], answer: 'Chlorine', explanation: 'Cl₂ at anode, H₂ at cathode, NaOH near cathode.' },
      { type: 'mcq', difficulty: 'hard', question: 'Tooth enamel begins to corrode when the pH in the mouth falls below:', options: ['7.0', '6.5', '5.5', '8.0'], answer: '5.5', explanation: 'Bacteria produce acids that lower mouth pH below 5.5, corroding calcium hydroxyapatite.' },
      { type: 'one_word', difficulty: 'medium', question: 'Name the salt used to remove permanent hardness of water.', options: [], answer: 'Washing soda', explanation: 'Na₂CO₃·10H₂O.' },
    ],
  },

  '10:science:Life Processes': {
    summary: 'Covers essential life processes in living organisms: Autotrophic & Heterotrophic Nutrition (photosynthesis steps, human alimentary canal, enzymes), Respiration (aerobic vs anaerobic, breakdown of glucose, human respiratory system), Transportation (human heart double circulation, blood vessels, xylem & phloem translocation), and Excretion (nephron structure, urine formation, plant excretion).',
    definitions: [
      { term: 'Double Circulation', definition: 'Blood passes twice through the human heart during one complete cycle (pulmonary + systemic circulation), preventing mixing of oxygenated and deoxygenated blood.' },
      { term: 'Nephron', definition: 'Structural and functional filtration unit of the kidney consisting of Bowman’s capsule, glomerulus, and renal tubule.' },
      { term: 'Translocation', definition: 'Transport of soluble products of photosynthesis (sucrose) through phloem using ATP energy.' },
    ],
    formulas: [
      { name: 'Photosynthesis Equation', formula: '6CO₂ + 12H₂O —chlorophyll, sunlight→ C₆H₁₂O₆ + 6O₂ + 6H₂O', note: 'Desert plants take in CO₂ at night.' },
      { name: 'Anaerobic Respiration in Muscle', formula: 'Glucose → Pyruvate → Lactic Acid + Energy (2 ATP)', note: 'Causes muscle cramps during sudden strenuous exercise.' },
    ],
    solutions: [
      {
        exercise_name: 'NCERT Exercise',
        question_number: 'Q5',
        difficulty: 'medium',
        question_text: 'How are fats digested in our bodies? Where does this process take place?',
        steps: [
          'Fats are digested mainly in the small intestine.',
          'Bile salts from the liver emulsify large fat globules into smaller droplets (increasing enzyme surface area) and make the medium alkaline.',
          'Pancreatic lipase and intestinal juice enzymes break emulsified fats into fatty acids and glycerol.',
        ],
        final_answer: 'Emulsified by bile and digested into fatty acids + glycerol by lipase in the small intestine.',
      },
      {
        exercise_name: 'NCERT Exercise',
        question_number: 'Q11',
        difficulty: 'medium',
        question_text: 'Describe double circulation in human beings. Why is it necessary?',
        steps: [
          'Right atrium receives deoxygenated blood → right ventricle pumps it to lungs (pulmonary circulation).',
          'Left atrium receives oxygenated blood from lungs → left ventricle pumps it to body (systemic circulation).',
          'Necessary in warm-blooded mammals/birds to keep oxygenated and deoxygenated blood strictly separated for high energy needs.',
        ],
        final_answer: 'Two passes per cycle keep O₂-rich blood separate to sustain high metabolic energy.',
      },
    ],
    revision: [
      { category: 'very_short', prompt: 'Enzyme present in human saliva', answer: 'Salivary amylase (ptyalin) — breaks starch into simple sugar.' },
      { category: 'very_short', prompt: 'Site of complete digestion of carbohydrates, proteins, and fats', answer: 'Small intestine.' },
      { category: 'short_2_mark', prompt: 'Why do ventricles have thicker muscular walls than atria?', answer: 'Ventricles pump blood with high pressure to lungs and the entire body, whereas atria only push blood into adjacent ventricles.' },
      { category: 'last_minute_tip', prompt: 'Alveoli vs Villi', answer: 'Alveoli = maximize surface area for gas exchange in lungs; Villi = maximize surface area for food absorption in small intestine.' },
    ],
    quizQuestions: [
      { type: 'mcq', difficulty: 'easy', question: 'The xylem in plants is responsible for:', options: ['Transport of water', 'Transport of food', 'Transport of amino acids', 'Transport of oxygen'], answer: 'Transport of water', explanation: 'Xylem transports water and minerals upward; phloem transports food.' },
      { type: 'mcq', difficulty: 'easy', question: 'The breakdown of pyruvate to give carbon dioxide, water and energy takes place in:', options: ['Cytoplasm', 'Mitochondria', 'Chloroplast', 'Nucleus'], answer: 'Mitochondria', explanation: 'Aerobic respiration of pyruvate happens inside mitochondria.' },
      { type: 'mcq', difficulty: 'medium', question: 'Which enzyme digests proteins in the acidic medium of the stomach?', options: ['Amylase', 'Pepsin', 'Trypsin', 'Lipase'], answer: 'Pepsin', explanation: 'HCl activates pepsinogen to pepsin in stomach.' },
      { type: 'true_false', difficulty: 'easy', question: 'Arteries generally have thicker elastic walls than veins.', options: ['True', 'False'], answer: 'True', explanation: 'Arteries carry blood away from the heart under high pressure.' },
      { type: 'fill_blank', difficulty: 'easy', question: 'The filtration units present in each kidney are called ______.', options: [], answer: 'nephrons', explanation: 'Each kidney has ~1 million nephrons.' },
      { type: 'one_word', difficulty: 'medium', question: 'Name the respiratory pigment present in human red blood corpuscles.', options: [], answer: 'Haemoglobin', explanation: 'Haemoglobin binds oxygen reversibly.' },
      { type: 'numerical', difficulty: 'easy', question: 'How many chambers does a normal human heart have?', options: [], answer: '4', explanation: 'Two atria and two ventricles.' },
      { type: 'mcq', difficulty: 'medium', question: 'Normal systolic and diastolic blood pressure in a healthy human adult is:', options: ['120/80 mm Hg', '80/120 mm Hg', '140/90 mm Hg', '100/60 mm Hg'], answer: '120/80 mm Hg', explanation: '120 mm Hg systolic / 80 mm Hg diastolic.' },
      { type: 'true_false', difficulty: 'medium', question: 'Platelets help in clotting of blood at the site of an injury.', options: ['True', 'False'], answer: 'True', explanation: 'Platelets prevent blood loss and preserve pressure.' },
      { type: 'one_word', difficulty: 'medium', question: 'Name the tiny pores on leaf surfaces responsible for gaseous exchange and transpiration.', options: [], answer: 'Stomata', explanation: 'Controlled by guard cells.' },
    ],
  },

  '10:science:Light – Reflection and Refraction': {
    summary: 'Covers laws of reflection, spherical mirrors (concave & convex) image formation, mirror formula (1/v + 1/u = 1/f), magnification, refraction through glass slab, Snell’s law, refractive index, spherical lenses (convex & concave), lens formula (1/v − 1/u = 1/f), and power of a lens in Dioptres (P = 1/f in m).',
    definitions: [
      { term: 'Refractive Index (n)', definition: 'Ratio of speed of light in vacuum (c) to speed of light in medium (v): n = c / v.' },
      { term: '1 Dioptre', definition: 'Power of a lens whose focal length is 1 metre (1 D = 1 m⁻¹).' },
    ],
    formulas: [
      { name: 'Mirror Formula & Magnification', formula: '1/v + 1/u = 1/f  |  m = h′/h = −v/u', note: 'Use New Cartesian Sign Convention (u is always negative).' },
      { name: 'Lens Formula & Power', formula: '1/v − 1/u = 1/f  |  m = v/u  |  P = 1/f(m)', note: 'Convex lens: +P; Concave lens: −P.' },
    ],
    solutions: [
      {
        exercise_name: 'NCERT Intext',
        question_number: 'Q1',
        difficulty: 'easy',
        question_text: 'Find the focal length of a convex mirror whose radius of curvature is 32 cm.',
        steps: ['R = +32 cm. Using f = R / 2:', 'f = +32 / 2 = +16 cm.'],
        final_answer: '+16 cm',
      },
      {
        exercise_name: 'NCERT Exercise',
        question_number: 'Ex Q10',
        difficulty: 'medium',
        question_text: 'An object 5 cm in length is held 25 cm away from a converging lens of focal length 10 cm. Find the position, size and nature of the image.',
        steps: ['u = −25 cm, f = +10 cm, h = 5 cm.', '1/v = 1/f + 1/u = 1/10 − 1/25 = 3/50 ⇒ v = +16.67 cm.', 'm = v/u = (50/3)/(−25) = −2/3 ⇒ h′ = −3.33 cm (real, inverted).'],
        final_answer: 'v = +16.67 cm behind lens; height = 3.33 cm (real & inverted).',
      },
    ],
    revision: [
      { category: 'very_short', prompt: 'Mirror used as rear-view mirror in vehicles', answer: 'Convex mirror (always gives virtual, erect, diminished image with wider field of view).' },
      { category: 'formula', prompt: 'Snell’s Law of Refraction', answer: 'sin i / sin r = constant (n₂₁).' },
      { category: 'last_minute_tip', prompt: 'Sign Convention Quick Check', answer: 'Concave mirror/lens: f is negative (−). Convex mirror/lens: f is positive (+).' },
    ],
    quizQuestions: [
      { type: 'mcq', difficulty: 'easy', question: 'Which mirror always forms a virtual, erect, and diminished image regardless of object position?', options: ['Concave mirror', 'Convex mirror', 'Plane mirror', 'Parabolic mirror'], answer: 'Convex mirror', explanation: 'Convex mirrors always produce diminished virtual images.' },
      { type: 'mcq', difficulty: 'medium', question: 'Where should an object be placed in front of a convex lens to get a real image of the same size?', options: ['At focus F', 'At 2F', 'At infinity', 'Between F and O'], answer: 'At 2F', explanation: 'Object at 2F₁ forms an equal-sized inverted real image at 2F₂.' },
      { type: 'numerical', difficulty: 'easy', question: 'A convex lens has focal length 50 cm (0.5 m). Find its power in Dioptres (D).', options: [], answer: '2', explanation: 'P = 1 / 0.5 = +2 D.' },
      { type: 'numerical', difficulty: 'medium', question: 'Refractive index of diamond is 2.42 and speed of light in air is 3×10⁸ m/s. If R = 40 cm for a concave mirror, find |f| in cm.', options: [], answer: '20', explanation: 'f = R/2 = 40/2 = 20 cm.' },
      { type: 'true_false', difficulty: 'easy', question: 'Power of a concave lens is always negative.', options: ['True', 'False'], answer: 'True', explanation: 'Concave lens has negative focal length.' },
      { type: 'fill_blank', difficulty: 'easy', question: 'The SI unit of power of a lens is ______.', options: [], answer: 'dioptre', explanation: '1 Dioptre = 1 m⁻¹.' },
      { type: 'one_word', difficulty: 'medium', question: 'Which optical medium has the highest refractive index (2.42) in NCERT tables?', options: [], answer: 'Diamond', explanation: 'Diamond has refractive index 2.42.' },
      { type: 'mcq', difficulty: 'medium', question: 'Magnification produced by a plane mirror is always:', options: ['−1', '+1', '0', 'Infinity'], answer: '+1', explanation: 'Virtual, erect, same size ⇒ m = +1.' },
      { type: 'mcq', difficulty: 'hard', question: 'If magnification of a mirror is −2, the image is:', options: ['Virtual & erect', 'Real, inverted & magnified', 'Real & diminished', 'Virtual & diminished'], answer: 'Real, inverted & magnified', explanation: 'Negative m means real/inverted; |m| > 1 means magnified.' },
      { type: 'true_false', difficulty: 'medium', question: 'Light travels faster in glass than in water.', options: ['True', 'False'], answer: 'False', explanation: 'Glass (n≈1.5) is optically denser than water (n≈1.33), so light slows down more in glass.' },
    ],
  },

  // ================= CLASS 10 MATHEMATICS =================
  '10:mathematics:Quadratic Equations': {
    summary: 'Covers standard form ax² + bx + c = 0 (a ≠ 0), finding roots by factorisation (splitting middle term) and quadratic formula x = (−b ± √(b² − 4ac)) / (2a), and nature of roots using discriminant D = b² − 4ac.',
    definitions: [
      { term: 'Discriminant (D)', definition: 'Expression D = b² − 4ac determining root nature: D > 0 (two distinct real roots), D = 0 (two equal real roots), D < 0 (no real roots).' },
    ],
    formulas: [
      { name: 'Quadratic Formula', formula: 'x = (−b ± √(b² − 4ac)) / (2a)', note: 'Real roots exist only when b² − 4ac ≥ 0.' },
    ],
    solutions: [
      {
        exercise_name: 'Exercise 4.2',
        question_number: 'Q1(i)',
        difficulty: 'easy',
        question_text: 'Find the roots of x² − 3x − 10 = 0 by factorisation.',
        steps: ['Split −3x as −5x + 2x: x² − 5x + 2x − 10 = 0', 'x(x − 5) + 2(x − 5) = 0 ⇒ (x − 5)(x + 2) = 0.'],
        final_answer: 'x = 5, −2',
      },
      {
        exercise_name: 'Exercise 4.3',
        question_number: 'Q2(i)',
        difficulty: 'medium',
        question_text: 'Find k so that 2x² + kx + 3 = 0 has two equal real roots.',
        steps: ['For equal roots, D = b² − 4ac = 0.', 'k² − 4(2)(3) = 0 ⇒ k² = 24 ⇒ k = ±2√6.'],
        final_answer: 'k = ±2√6',
      },
    ],
    revision: [
      { category: 'formula', prompt: 'Condition for real and equal roots', answer: 'D = b² − 4ac = 0.' },
      { category: 'very_short', prompt: 'Maximum number of roots a quadratic equation can have', answer: '2.' },
    ],
    quizQuestions: [
      { type: 'mcq', difficulty: 'easy', question: 'The discriminant of 2x² − 4x + 3 = 0 is:', options: ['−8', '8', '40', '0'], answer: '−8', explanation: 'D = (−4)² − 4(2)(3) = 16 − 24 = −8.' },
      { type: 'mcq', difficulty: 'easy', question: 'If D > 0, the roots of a quadratic equation are:', options: ['Equal and real', 'Distinct and real', 'No real roots', 'Zero'], answer: 'Distinct and real', explanation: 'Positive discriminant gives two distinct real roots.' },
      { type: 'numerical', difficulty: 'medium', question: 'Find k if x² − 6x + k = 0 has two equal real roots.', options: [], answer: '9', explanation: '36 − 4k = 0 ⇒ k = 9.' },
      { type: 'numerical', difficulty: 'easy', question: 'If x = 2 is a root of 3x² − kx − 2 = 0, find k.', options: [], answer: '5', explanation: '3(4) − 2k − 2 = 0 ⇒ 10 = 2k ⇒ k = 5.' },
      { type: 'true_false', difficulty: 'easy', question: 'x(x + 1) + 8 = (x + 2)(x − 2) is a quadratic equation.', options: ['True', 'False'], answer: 'False', explanation: 'x² cancels on both sides, leaving a linear equation.' },
      { type: 'fill_blank', difficulty: 'easy', question: 'A quadratic equation ax² + bx + c = 0 has no real roots if b² − 4ac is ______ than 0.', options: [], answer: 'less', explanation: 'D < 0 implies no real roots.' },
      { type: 'one_word', difficulty: 'easy', question: 'What is the degree of a quadratic equation?', options: [], answer: '2', explanation: 'Degree 2 polynomial equation.' },
      { type: 'mcq', difficulty: 'medium', question: 'The roots of x² − 5x + 6 = 0 are:', options: ['2, 3', '−2, −3', '1, 6', '−1, 6'], answer: '2, 3', explanation: '(x − 2)(x − 3) = 0.' },
      { type: 'numerical', difficulty: 'medium', question: 'Find the positive root of x² − 49 = 0.', options: [], answer: '7', explanation: 'x² = 49 ⇒ x = 7.' },
      { type: 'mcq', difficulty: 'hard', question: 'Sum of two numbers is 27 and product is 182. The numbers are:', options: ['13 and 14', '12 and 15', '11 and 16', '7 and 26'], answer: '13 and 14', explanation: '13 + 14 = 27 and 13 × 14 = 182.' },
    ],
  },

  '10:mathematics:Probability': {
    summary: 'Covers theoretical (classical) probability P(E) = Number of outcomes favourable to E / Total number of possible outcomes, sure and impossible events, complementary events P(E) + P(not E) = 1, and problems on coins, dice, and a 52-card deck.',
    definitions: [
      { term: 'Complementary Event', definition: 'Event "not E" denoted by Ē; satisfies P(E) + P(Ē) = 1.' },
      { term: 'Sure & Impossible Events', definition: 'Probability of sure event = 1; impossible event = 0; always 0 ≤ P(E) ≤ 1.' },
    ],
    formulas: [
      { name: 'Theoretical Probability', formula: 'P(E) = n(E) / n(S)  |  0 ≤ P(E) ≤ 1', note: 'Sum of probabilities of all elementary events = 1.' },
    ],
    solutions: [
      {
        exercise_name: 'Exercise 14.1',
        question_number: 'Q5',
        difficulty: 'easy',
        question_text: 'If P(E) = 0.05, what is the probability of "not E"?',
        steps: ['P(not E) = 1 − P(E) = 1 − 0.05 = 0.95.'],
        final_answer: '0.95',
      },
      {
        exercise_name: 'Exercise 14.1',
        question_number: 'Q14',
        difficulty: 'medium',
        question_text: 'One card is drawn from a well-shuffled deck of 52 cards. Find the probability of getting (i) a king of red colour, (ii) a face card.',
        steps: ['(i) Red kings = 2 (Hearts, Diamonds) ⇒ 2/52 = 1/26.', '(ii) Face cards = 12 (4J, 4Q, 4K) ⇒ 12/52 = 3/13.'],
        final_answer: '(i) 1/26; (ii) 3/13',
      },
    ],
    revision: [
      { category: 'very_short', prompt: 'Total face cards in a standard 52-card deck', answer: '12 (4 Jacks, 4 Queens, 4 Kings).' },
      { category: 'formula', prompt: 'Complement Rule', answer: 'P(E) + P(not E) = 1.' },
    ],
    quizQuestions: [
      { type: 'mcq', difficulty: 'easy', question: 'Which of the following CANNOT be the probability of an event?', options: ['2/3', '−1.5', '15%', '0.7'], answer: '−1.5', explanation: 'Probability can never be negative (0 ≤ P(E) ≤ 1).' },
      { type: 'mcq', difficulty: 'easy', question: 'A die is thrown once. Probability of getting a prime number is:', options: ['1/2', '1/3', '1/6', '2/3'], answer: '1/2', explanation: 'Primes on a die are 2, 3, 5 ⇒ 3/6 = 1/2.' },
      { type: 'numerical', difficulty: 'easy', question: 'If P(E) = 0.37, find P(not E).', options: [], answer: '0.63', explanation: '1 − 0.37 = 0.63.' },
      { type: 'numerical', difficulty: 'easy', question: 'How many face cards are present in a well-shuffled pack of 52 playing cards?', options: [], answer: '12', explanation: '4 Kings + 4 Queens + 4 Jacks = 12.' },
      { type: 'true_false', difficulty: 'easy', question: 'Probability of an impossible event is 0.', options: ['True', 'False'], answer: 'True', explanation: 'Impossible event has 0 favourable outcomes.' },
      { type: 'fill_blank', difficulty: 'easy', question: 'The sum of probabilities of all elementary events of an experiment is ______.', options: [], answer: '1', explanation: 'Always equals 1.' },
      { type: 'one_word', difficulty: 'easy', question: 'What is the probability of a sure (certain) event?', options: [], answer: '1', explanation: 'P(sure event) = 1.' },
      { type: 'mcq', difficulty: 'medium', question: 'Two coins are tossed simultaneously. Probability of getting at least one head is:', options: ['1/4', '1/2', '3/4', '1'], answer: '3/4', explanation: 'HH, HT, TH out of 4 outcomes ⇒ 3/4.' },
      { type: 'mcq', difficulty: 'medium', question: 'Probability of getting 53 Sundays in a leap year is:', options: ['1/7', '2/7', '3/7', '52/366'], answer: '2/7', explanation: '366 = 52 weeks + 2 extra days (Mon/Tue..Sun/Mon → 2 cases have Sunday).' },
      { type: 'numerical', difficulty: 'medium', question: 'A bag has 3 red and 5 black balls. How many total possible outcomes exist when drawing one ball?', options: [], answer: '8', explanation: '3 + 5 = 8.' },
    ],
  },

  // ================= CLASS 12 PHYSICS =================
  '12:physics:Current Electricity': {
    summary: 'Covers electric current, drift velocity and mobility, Ohm’s law in vector form (J = σE), resistivity and temperature dependence, EMF & internal resistance of cells (V = E − Ir), Kirchhoff’s Junction & Loop rules, Wheatstone bridge balance condition (R₁/R₂ = R₃/R₄), and Meter Bridge.',
    definitions: [
      { term: 'Drift Velocity (v_d)', definition: 'Average velocity acquired by free electrons opposite to applied electric field: v_d = −(eE/m)τ.' },
      { term: 'Kirchhoff’s Junction Rule', definition: 'At any junction, sum of currents entering equals sum of currents leaving (conservation of charge).' },
      { term: 'Kirchhoff’s Loop Rule', definition: 'Algebraic sum of potential differences around any closed loop is zero (conservation of energy).' },
    ],
    formulas: [
      { name: 'Current & Drift Velocity', formula: 'I = n · e · A · v_d', note: 'n = free electron number density.' },
      { name: 'Terminal Voltage of Cell', formula: 'V = E − I·r  (during discharge)', note: 'During charging: V = E + I·r.' },
      { name: 'Balanced Wheatstone Bridge', formula: 'R₁ / R₂ = R₃ / R₄', note: 'Current through galvanometer Ig = 0.' },
    ],
    solutions: [
      {
        exercise_name: 'NCERT Exercise 3.1',
        question_number: 'Q1',
        difficulty: 'easy',
        question_text: 'Storage battery of a car has an emf of 12 V. If the internal resistance of the battery is 0.4 Ω, what is the maximum current that can be drawn?',
        steps: ['Maximum current occurs when external resistance R = 0:', 'I_max = E / r = 12 / 0.4 = 30 A.'],
        final_answer: '30 A',
      },
      {
        exercise_name: 'NCERT Exercise 3.4',
        question_number: 'Q4',
        difficulty: 'medium',
        question_text: 'At room temperature (27°C) the resistance of a heating element is 100 Ω. What is the temperature of the element if the resistance is 117 Ω, given α = 1.70 × 10⁻⁴ °C⁻¹?',
        steps: ['R₂ = R₁[1 + α(T₂ − T₁)] ⇒ 117 = 100[1 + 1.7×10⁻⁴(T₂ − 27)]', '0.17 = 1.7×10⁻⁴(T₂ − 27) ⇒ T₂ − 27 = 1000 ⇒ T₂ = 1027°C.'],
        final_answer: '1027°C',
      },
    ],
    revision: [
      { category: 'very_short', prompt: 'Conservation laws behind Kirchhoff’s 1st and 2nd laws', answer: '1st (Junction) = Conservation of Charge; 2nd (Loop) = Conservation of Energy.' },
      { category: 'formula', prompt: 'Conductivity in terms of relaxation time', answer: 'σ = ne²τ / m.' },
    ],
    quizQuestions: [
      { type: 'mcq', difficulty: 'easy', question: 'Kirchhoff’s first (junction) rule is based on conservation of:', options: ['Energy', 'Charge', 'Momentum', 'Mass'], answer: 'Charge', explanation: 'Charge does not accumulate at a circuit junction.' },
      { type: 'mcq', difficulty: 'medium', question: 'With increase in temperature, the resistivity of a semiconductor:', options: ['Increases', 'Decreases', 'Remains constant', 'Becomes infinite'], answer: 'Decreases', explanation: 'Number density n of charge carriers increases exponentially.' },
      { type: 'numerical', difficulty: 'easy', question: 'A cell of EMF 2 V and internal resistance 0.5 Ω is short-circuited. Find maximum current (in A).', options: [], answer: '4', explanation: '2 / 0.5 = 4 A.' },
      { type: 'numerical', difficulty: 'medium', question: 'In a balanced Wheatstone bridge, R₁ = 4 Ω, R₂ = 8 Ω, R₃ = 6 Ω. Find R₄ (in Ω).', options: [], answer: '12', explanation: '4/8 = 6/R₄ ⇒ R₄ = 12 Ω.' },
      { type: 'true_false', difficulty: 'easy', question: 'Drift velocity of electrons is typically of the order of mm/s.', options: ['True', 'False'], answer: 'True', explanation: 'Typically ~10⁻⁴ to 10⁻³ m/s despite fast signal propagation.' },
      { type: 'fill_blank', difficulty: 'easy', question: 'The SI unit of electron mobility (μ = v_d / E) is ______.', options: [], answer: 'm2/Vs', explanation: 'm² V⁻¹ s⁻¹.' },
      { type: 'one_word', difficulty: 'easy', question: 'Name the temperature coefficient of resistance sign (positive or negative) for pure copper.', options: [], answer: 'Positive', explanation: 'Metals have positive α.' },
      { type: 'mcq', difficulty: 'medium', question: 'When a cell is being charged by an external charger, terminal voltage V is:', options: ['V = E − Ir', 'V = E + Ir', 'V = E', 'V = 0'], answer: 'V = E + Ir', explanation: 'Current enters positive terminal during charging.' },
      { type: 'mcq', difficulty: 'hard', question: 'n identical cells each of EMF E and internal resistance r in series give equivalent EMF:', options: ['E', 'nE', 'E/n', 'n²E'], answer: 'nE', explanation: 'Series EMFs add directly.' },
      { type: 'numerical', difficulty: 'medium', question: 'A 10 V battery of internal resistance 1 Ω drives a 4 Ω resistor. Find current (in A).', options: [], answer: '2', explanation: 'I = 10 / (4 + 1) = 2 A.' },
    ],
  },

  // ================= CLASS 12 MATHEMATICS =================
  '12:mathematics:Integrals': {
    summary: 'Covers indefinite integration as inverse process of differentiation, integration by substitution, trigonometric identities, partial fractions, integration by parts (ILATE rule), special integrals, Definite Integrals, Fundamental Theorem of Calculus, and properties of definite integrals including King’s property ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx.',
    definitions: [
      { term: 'Indefinite Integral', definition: 'Family of all antiderivatives F(x) + C of f(x), where F′(x) = f(x) and C is an arbitrary constant.' },
    ],
    formulas: [
      { name: 'Integration by Parts', formula: '∫ u·v dx = u∫v dx − ∫(u′ ∫v dx) dx', note: 'Choose u via ILATE order.' },
      { name: 'Exponential Product Shortcut', formula: '∫ eˣ [f(x) + f′(x)] dx = eˣ f(x) + C', note: 'High-yield CBSE Board 1-mark & 2-mark formula.' },
      { name: 'King’s Definite Integral Property', formula: '∫₀ᵃ f(x) dx = ∫₀ᵃ f(a − x) dx', note: 'Most tested definite integral property in Class 12 Boards.' },
    ],
    solutions: [
      {
        exercise_name: 'Exercise 7.6',
        question_number: 'Q16',
        difficulty: 'medium',
        question_text: 'Integrate eˣ (sin x + cos x).',
        steps: ['Let f(x) = sin x ⇒ f′(x) = cos x.', 'Using ∫ eˣ[f(x) + f′(x)] dx = eˣ f(x) + C:', 'Result = eˣ sin x + C.'],
        final_answer: 'eˣ sin x + C',
      },
      {
        exercise_name: 'Exercise 7.10',
        question_number: 'Q2',
        difficulty: 'medium',
        question_text: 'Evaluate ∫₀^(π/2) √sin x / (√sin x + √cos x) dx.',
        steps: ['Let I = ∫₀^(π/2) √sin x / (√sin x + √cos x) dx.', 'By King’s property (x → π/2 − x): I = ∫₀^(π/2) √cos x / (√cos x + √sin x) dx.', 'Adding both: 2I = ∫₀^(π/2) 1 dx = π/2 ⇒ I = π/4.'],
        final_answer: 'π/4',
      },
    ],
    revision: [
      { category: 'formula', prompt: '∫ (1 / (x² + a²)) dx', answer: '(1/a) tan⁻¹(x/a) + C.' },
      { category: 'very_short', prompt: 'Value of ∫₋ₐᵃ f(x) dx when f(x) is an odd function', answer: '0.' },
    ],
    quizQuestions: [
      { type: 'mcq', difficulty: 'easy', question: '∫ eˣ (tan⁻¹x + 1/(1+x²)) dx equals:', options: ['eˣ tan⁻¹x + C', 'eˣ/(1+x²) + C', 'tan⁻¹x + C', 'eˣ + C'], answer: 'eˣ tan⁻¹x + C', explanation: 'd/dx(tan⁻¹x) = 1/(1+x²).' },
      { type: 'mcq', difficulty: 'easy', question: '∫₀¹ x² dx equals:', options: ['1/2', '1/3', '1', '3'], answer: '1/3', explanation: '[x³/3]₀¹ = 1/3.' },
      { type: 'numerical', difficulty: 'easy', question: 'Evaluate ∫₋₂² (x³ + sin x) dx.', options: [], answer: '0', explanation: 'Both x³ and sin x are odd functions on [−2, 2].' },
      { type: 'numerical', difficulty: 'medium', question: 'Evaluate ∫₀² 3x² dx.', options: [], answer: '8', explanation: '[x³]₀² = 8 − 0 = 8.' },
      { type: 'true_false', difficulty: 'easy', question: '∫ (1/x) dx = log|x| + C (for x ≠ 0).', options: ['True', 'False'], answer: 'True', explanation: 'Standard logarithmic antiderivative.' },
      { type: 'fill_blank', difficulty: 'easy', question: 'The order rule used to choose the first function in integration by parts is ______.', options: [], answer: 'ILATE', explanation: 'Inverse, Logarithmic, Algebraic, Trigonometric, Exponential.' },
      { type: 'one_word', difficulty: 'medium', question: 'If f(−x) = f(x), then f is called an ______ function.', options: [], answer: 'Even', explanation: 'Even function satisfies f(−x) = f(x).' },
      { type: 'mcq', difficulty: 'medium', question: '∫ sec²x dx equals:', options: ['cot x + C', 'tan x + C', 'sec x tan x + C', '−tan x + C'], answer: 'tan x + C', explanation: 'Derivative of tan x is sec²x.' },
      { type: 'numerical', difficulty: 'medium', question: 'Evaluate ∫₁³ (2x) dx.', options: [], answer: '8', explanation: '[x²]₁³ = 9 − 1 = 8.' },
      { type: 'mcq', difficulty: 'hard', question: 'Value of ∫₀^(π/2) cos x / (sin x + cos x) dx is:', options: ['π/2', 'π/4', 'π/8', '1'], answer: 'π/4', explanation: 'By King’s property, 2I = π/2 ⇒ I = π/4.' },
    ],
  },

  // ================= MORE PRIORITY CLASS 10 & 12 BOARD CHAPTERS =================
  '10:science:Carbon and its Compounds': {
    summary: 'Covers covalent bonding in carbon (tetravalency and catenation), allotropes (diamond, graphite, buckminsterfullerene), versatile nature of carbon, saturated/unsaturated hydrocarbons, homologous series, IUPAC nomenclature of functional groups (−OH, −CHO, >C=O, −COOH, −X), chemical properties (combustion, oxidation, addition, substitution), Ethanol, Ethanoic acid (esterification & saponification), and cleansing action of soaps vs detergents.',
    definitions: [
      { term: 'Catenation', definition: 'Unique self-linking property of carbon atoms via strong covalent C–C bonds to form long straight, branched, or cyclic chains.' },
      { term: 'Homologous Series', definition: 'Family of carbon compounds sharing the same functional group where successive members differ by a −CH₂− unit (14 u mass).' },
      { term: 'Saponification', definition: 'Alkaline hydrolysis of an ester (like ethyl ethanoate) with NaOH to regenerate alcohol and sodium salt of carboxylic acid (soap).' },
    ],
    formulas: [
      { name: 'Alkane / Alkene / Alkyne', formula: 'CₙH₂ₙ₊₂  |  CₙH₂ₙ  |  CₙH₂ₙ₋₂', note: 'Alkenes/alkynes undergo catalytic hydrogenation (addition with H₂ / Ni).' },
      { name: 'Esterification Reaction', formula: 'CH₃COOH + CH₃CH₂OH —Conc. H₂SO₄→ CH₃COOC₂H₅ + H₂O', note: 'Sweet-smelling ester formed.' },
      { name: 'Ethanol Oxidation', formula: 'CH₃CH₂OH —Alkaline KMnO₄ + Δ→ CH₃COOH', note: 'Converts primary alcohol into ethanoic acid.' },
    ],
    solutions: [
      {
        exercise_name: 'NCERT Intext',
        question_number: 'Q1',
        difficulty: 'medium',
        question_text: 'Why is the conversion of ethanol to ethanoic acid considered an oxidation reaction?',
        steps: ['Conversion adds one oxygen atom to C₂H₅OH and removes two hydrogen atoms to form CH₃COOH.', 'Gain of oxygen / loss of hydrogen is oxidation, carried out by alkaline KMnO₄ or acidified K₂Cr₂O₇.'],
        final_answer: 'Oxygen is added and hydrogen is removed from ethanol.',
      },
      {
        exercise_name: 'NCERT Exercise',
        question_number: 'Ex Q6',
        difficulty: 'medium',
        question_text: 'What is hydrogenation? What is its industrial application?',
        steps: ['Addition of H₂ across carbon–carbon double/triple bonds in presence of Ni or Pd catalyst is hydrogenation.', 'Industrially used to convert unsaturated liquid vegetable oils into saturated solid fats (vanaspati ghee).'],
        final_answer: 'Catalytic addition of hydrogen to unsaturated hydrocarbons; converts liquid vegetable oils to solid fats.',
      },
    ],
    revision: [
      { category: 'very_short', prompt: 'Why does graphite conduct electricity whereas diamond does not?', answer: 'In graphite each carbon bonds to 3 others leaving 1 free delocalised electron per atom; diamond uses all 4 valence electrons in rigid covalent bonds.' },
      { category: 'short_2_mark', prompt: 'Why do detergents work in hard water while soaps form scum?', answer: 'Calcium/magnesium ions in hard water react with soap to form insoluble precipitate (scum), whereas sulphonate/ammonium salts in detergents remain soluble.' },
    ],
    quizQuestions: [
      { type: 'mcq', difficulty: 'easy', question: 'Ethane (C₂H₆) has how many covalent bonds?', options: ['6', '7', '8', '9'], answer: '7', explanation: '1 C–C bond + 6 C–H bonds = 7 covalent bonds.' },
      { type: 'mcq', difficulty: 'easy', question: 'Butanone is a four-carbon compound with functional group:', options: ['Carboxylic acid', 'Aldehyde', 'Ketone', 'Alcohol'], answer: 'Ketone', explanation: 'Suffix "-one" denotes ketone (>C=O).' },
      { type: 'assertion_reason', difficulty: 'medium', question: 'Assertion (A): Carbon forms covalent bonds rather than C⁴⁺ or C⁴⁻ ions.\nReason (R): Losing 4 electrons needs huge ionisation energy and holding 10 electrons around 6 protons is unstable.', options: ['Both Assertion (A) and Reason (R) are true and R is the correct explanation of A.', 'Both Assertion (A) and Reason (R) are true but R is NOT the correct explanation of A.', 'Assertion (A) is true but Reason (R) is false.', 'Assertion (A) is false but Reason (R) is true.'], answer: 'Both Assertion (A) and Reason (R) are true and R is the correct explanation of A.', explanation: 'Carbon shares 4 valence electrons to achieve noble-gas stability cleanly.' },
      { type: 'case_based', difficulty: 'medium', question: '[Case Study]: A student heats ethanol with ethanoic acid in presence of a few drops of concentrated H₂SO₄ in a water bath and notices a fruity smell.\nQuestion: Which compound causes the fruity fragrance?', options: ['Ethene', 'Ethyl ethanoate (ester)', 'Sodium ethoxide', 'Methane'], answer: 'Ethyl ethanoate (ester)', explanation: 'Carboxylic acid + alcohol forms a sweet-smelling ester.' },
      { type: 'numerical', difficulty: 'easy', question: 'By how many atomic mass units (u) do adjacent members of a homologous series differ?', options: [], answer: '14', explanation: '−CH₂− group mass = 12 + 2(1) = 14 u.' },
      { type: 'true_false', difficulty: 'medium', question: 'Saturated hydrocarbons generally burn with a clean blue flame in sufficient oxygen.', options: ['True', 'False'], answer: 'True', explanation: 'Unsaturated compounds burn with yellow sooty flame due to incomplete combustion.' },
      { type: 'fill_blank', difficulty: 'easy', question: 'The molecular formula of the first member of the alkene series (ethene) is ______.', options: [], answer: 'C2H4', explanation: 'Alkene requires C=C double bond, so n = 2 ⇒ C₂H₄.' },
      { type: 'one_word', difficulty: 'medium', question: 'Name the cluster structure formed by soap molecules around an oily dirt droplet.', options: [], answer: 'Micelle', explanation: 'Hydrophobic tails face oil inside; hydrophilic ionic heads face water.' },
    ],
  },

  '10:social-science:Nationalism in India': {
    summary: 'Traces First World War economic impact, Mahatma Gandhi’s Satyagraha (Champaran 1917, Kheda 1917, Ahmedabad 1918), Rowlatt Act & Jallianwala Bagh (13 April 1919), Khilafat & Non-Cooperation Movement (1920–22), diverse social participation (peasants of Awadh, Gudem hills tribals, Assam plantation workers), Simon Commission (1928), Purna Swaraj (Lahore Dec 1929), Civil Disobedience & Dandi March (1930), Gandhi-Irwin Pact, Poona Pact (1932), and cultural symbols of collective belonging (Vande Mataram, Bharat Mata, Tri-colour).',
    definitions: [
      { term: 'Satyagraha', definition: 'Gandhiji’s novel non-violent mass struggle anchored in the power of truth and appealing to the oppressor’s conscience.' },
      { term: 'Poona Pact (Sept 1932)', definition: 'Agreement between Dr. B.R. Ambedkar and Mahatma Gandhi providing reserved seats for Depressed Classes in provincial & central councils via general electorate.' },
    ],
    formulas: [
      { name: 'Chronology Key (NCERT Board Maps)', formula: '1917 Champaran/Kheda → 1919 Jallianwala → 1920 Non-Cooperation → 1930 Dandi → 1932 Poona Pact', note: 'Mark Calcutta (Sep 1920), Nagpur (Dec 1920), Madras (1927) accurately on India Map.' },
    ],
    solutions: [
      {
        exercise_name: 'NCERT Exercise',
        question_number: 'Q1 (d)',
        difficulty: 'medium',
        question_text: 'Why did Mahatma Gandhi decide to withdraw the Non-Cooperation Movement in February 1922?',
        steps: ['Gandhiji felt the movement was turning violent in several places and satyagrahis needed proper training.', 'Following the Chauri Chaura incident (Gorakhpur, UP) where a peaceful demonstration turned violent and 22 policemen died, he called off Non-Cooperation.'],
        final_answer: 'Growing violence culminating in the Chauri Chaura incident (Feb 1922).',
      },
      {
        exercise_name: 'NCERT Exercise',
        question_number: 'Q3',
        difficulty: 'medium',
        question_text: 'Distinguish between the Non-Cooperation Movement (1920–22) and the Civil Disobedience Movement (1930–34).',
        steps: ['Non-Cooperation asked Indians to refuse cooperation with British rule (boycott titles, schools, courts, foreign cloth).', 'Civil Disobedience went further: people were asked not only to refuse cooperation but also actively break colonial laws (e.g., making salt at Dandi, refusing forest laws/chowkidari tax).'],
        final_answer: 'Non-Cooperation = refusing cooperation; Civil Disobedience = active breaking of colonial laws.',
      },
    ],
    revision: [
      { category: 'fact_date', prompt: 'Congress Sessions for Class 10 Board Map Work', answer: 'Sept 1920: Calcutta | Dec 1920: Nagpur | 1927: Madras.' },
      { category: 'short_3_mark', prompt: 'Why did rich peasants (Patidars & Jats) join Civil Disobedience but show reluctance on restart?', answer: 'Hard hit by Great Depression falling crop prices & unchanged revenue demands, they joined; when called off in 1931 without revenue revision, many refused to rejoin in 1932.' },
    ],
    quizQuestions: [
      { type: 'mcq', difficulty: 'easy', question: 'At which Congress session was the resolution of "Purna Swaraj" adopted in December 1929?', options: ['Calcutta', 'Nagpur', 'Lahore', 'Madras'], answer: 'Lahore', explanation: 'Presided by Jawaharlal Nehru at Lahore (Dec 1929), declaring 26 Jan 1930 Independence Day.' },
      { type: 'assertion_reason', difficulty: 'medium', question: 'Assertion (A): Gandhiji chose salt as a powerful symbol to unite the nation.\nReason (R): Salt was an essential food item consumed by both rich and poor alike, yet British held a monopoly and taxed it.', options: ['Both Assertion (A) and Reason (R) are true and R is the correct explanation of A.', 'Both Assertion (A) and Reason (R) are true but R is NOT the correct explanation of A.', 'Assertion (A) is true but Reason (R) is false.', 'Assertion (A) is false but Reason (R) is true.'], answer: 'Both Assertion (A) and Reason (R) are true and R is the correct explanation of A.', explanation: 'Taxing salt affected every household across regions and classes.' },
      { type: 'case_based', difficulty: 'medium', question: '[Case Study]: On 13 April 1919, a large crowd unaware of martial law gathered inside an enclosed ground in Amritsar for the Baisakhi fair and peaceful protest. General Dyer blocked the exits and opened fire.\nQuestion: Identify the historical event described above.', options: ['Chauri Chaura', 'Jallianwala Bagh Massacre', 'Champaran Satyagraha', 'Kheda Movement'], answer: 'Jallianwala Bagh Massacre', explanation: 'Occurred on 13 April 1919 in Amritsar.' },
      { type: 'numerical', difficulty: 'easy', question: 'How many trusted volunteers accompanied Mahatma Gandhi from Sabarmati Ashram during the 240-mile Dandi Salt March?', options: [], answer: '78', explanation: '78 volunteers walked ~240 miles over 24 days.' },
      { type: 'one_word', difficulty: 'easy', question: 'Who painted the iconic image of Bharat Mata as an ascetic divine figure in 1905?', options: [], answer: 'Abanindranath Tagore', explanation: 'Abanindranath Tagore painted Bharat Mata during the Swadeshi movement.' },
      { type: 'true_false', difficulty: 'easy', question: 'The Simon Commission (1928) had no Indian member.', options: ['True', 'False'], answer: 'True', explanation: 'Greeted with "Go back Simon" across India because all members were British.' },
    ],
  },

  '12:chemistry:Electrochemistry': {
    summary: 'Covers Galvanic cells, standard electrode potential, Nernst equation (E = E° − (0.0591/n)log Q at 298 K), relation ΔG° = −nFE° = −RT ln Kc, conductance, molar conductivity (Λm), Kohlrausch’s Law of independent migration of ions, Faraday’s Laws of Electrolysis, Batteries (Dry cell, Lead storage, H₂–O₂ fuel cell), and corrosion chemistry.',
    definitions: [
      { term: 'Molar Conductivity (Λm)', definition: 'Conducting power of all ions produced by dissolving 1 mole of electrolyte in solution: Λm = κ × 1000 / M (S cm² mol⁻¹).' },
      { term: 'Kohlrausch’s Law', definition: 'Limiting molar conductivity Λ°m of an electrolyte equals the sum of limiting ionic conductivities of its cation and anion.' },
    ],
    formulas: [
      { name: 'Nernst Equation (298 K)', formula: 'E_cell = E°_cell − (0.0591 / n) log₁₀([Products]/[Reactants])', note: 'Use stoichiometric powers and omit pure solids/liquids.' },
      { name: 'Gibbs Free Energy & EMF', formula: 'ΔG° = −n F E°_cell', note: 'F = 96500 C mol⁻¹; spontaneous cell has E° > 0 and ΔG° < 0.' },
    ],
    solutions: [
      {
        exercise_name: 'NCERT Exercise',
        question_number: 'Q3.12',
        difficulty: 'medium',
        question_text: 'How much charge is required to reduce 1 mol of MnO₄⁻ to Mn²⁺?',
        steps: ['Mn oxidation state changes from +7 in MnO₄⁻ to +2 in Mn²⁺.', 'Half-reaction: MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O ⇒ n = 5 moles e⁻.', 'Charge Q = 5 × F = 5 × 96500 = 4,82,500 C.'],
        final_answer: '5 F = 4,82,500 C',
      },
    ],
    revision: [
      { category: 'short_2_mark', prompt: 'How does Λm change with dilution for weak vs strong electrolytes?', answer: 'Λm increases for both on dilution: slightly in strong electrolytes (reduced inter-ionic attraction, Debye–Hückel–Onsager), sharply in weak electrolytes (degree of dissociation α increases steeply).' },
    ],
    quizQuestions: [
      { type: 'mcq', difficulty: 'easy', question: 'At equilibrium in an electrochemical cell, E_cell equals:', options: ['1 V', '0 V', 'E°_cell', '−1 V'], answer: '0 V', explanation: 'Net reaction stops at equilibrium ⇒ E_cell = 0.' },
      { type: 'assertion_reason', difficulty: 'medium', question: 'Assertion (A): Conductivity (κ) always decreases with decrease in concentration (dilution).\nReason (R): Number of ions per unit volume carrying current decreases on dilution.', options: ['Both Assertion (A) and Reason (R) are true and R is the correct explanation of A.', 'Both Assertion (A) and Reason (R) are true but R is NOT the correct explanation of A.', 'Assertion (A) is true but Reason (R) is false.', 'Assertion (A) is false but Reason (R) is true.'], answer: 'Both Assertion (A) and Reason (R) are true and R is the correct explanation of A.', explanation: 'κ is specific conductance per unit volume.' },
      { type: 'numerical', difficulty: 'easy', question: 'How many Faradays (F) of charge are needed to deposit 1 mole of Al³⁺ from molten Al₂O₃?', options: [], answer: '3', explanation: 'Al³⁺ + 3e⁻ → Al requires 3 F.' },
      { type: 'case_based', difficulty: 'medium', question: '[Case Study]: A H₂–O₂ fuel cell was used in Apollo space missions, combining hydrogen and oxygen across porous carbon electrodes containing concentrated aqueous NaOH.\nQuestion: What is the sole benign reaction product formed during electricity generation?', options: ['CO₂ gas', 'Water (H₂O)', 'Sulfuric acid', 'Methane'], answer: 'Water (H₂O)', explanation: 'Fuel cells convert chemical energy cleanly with water as byproduct.' },
      { type: 'one_word', difficulty: 'easy', question: 'Name the metal used in sacrificial galvanisation of iron pipes.', options: [], answer: 'Zinc', explanation: 'Zn has lower reduction potential than Fe and oxidises preferentially.' },
    ],
  },

  '12:accountancy:Accounting for Share Capital': {
    summary: 'Covers types of companies, equity vs preference shares, Share Capital categories (Authorised, Issued, Subscribed, Called-up, Paid-up), issue at par & premium (Sec 52 Securities Premium), Calls-in-Arrears, Calls-in-Advance, Pro-rata allotment, Forfeiture of Shares (par & unpaid premium cases), Reissue of Forfeited Shares, and transfer to Capital Reserve.',
    definitions: [
      { term: 'Pro-Rata Allotment', definition: 'Proportionate allotment of shares when an issue is oversubscribed; excess application money is adjusted toward allotment/calls.' },
      { term: 'Capital Reserve (Forfeiture Gain)', definition: 'Net gain on reissue = (Forfeited amount on reissued shares) − (Discount allowed on reissue).' },
    ],
    formulas: [
      { name: 'Transfer to Capital Reserve', formula: 'Capital Reserve = [(Total Forfeited / Shares Forfeited) × Shares Reissued] − Reissue Discount', note: 'Verify securities premium status carefully before calculating forfeited credit.' },
    ],
    solutions: [
      {
        exercise_name: 'CBSE Board Numerical Pattern',
        question_number: 'Q1',
        difficulty: 'medium',
        question_text: 'X Ltd forfeited 200 shares of ₹10 each (₹8 called up) issued at par for non-payment of first call ₹2. All forfeited shares were reissued at ₹7 per share (₹8 paid-up). Find amount transferred to Capital Reserve.',
        steps: ['Called-up = 200 × ₹8 = ₹1,600. Unpaid first call = 200 × ₹2 = ₹400. So Share Forfeiture credited = ₹1,200.', 'Reissue discount = 200 × (₹8 − ₹7) = ₹200.', 'Capital Reserve = ₹1,200 − ₹200 = ₹1,000.'],
        final_answer: '₹1,000 transferred to Capital Reserve.',
      },
    ],
    revision: [
      { category: 'short_2_mark', prompt: 'Maximum permissible discount on reissue of forfeited shares', answer: 'Reissue discount cannot exceed the amount originally forfeited (received) on those specific shares.' },
    ],
    quizQuestions: [
      { type: 'numerical', difficulty: 'medium', question: '100 shares of ₹10 (₹6 paid, ₹4 unpaid) are forfeited and reissued at ₹8 fully paid. Find amount (in ₹) transferred to Capital Reserve.', options: [], answer: '400', explanation: 'Forfeited = 100×6 = 600; Reissue discount = 100×(10−8) = 200; Capital Reserve = 600 − 200 = ₹400.' },
      { type: 'mcq', difficulty: 'easy', question: 'As per Table F of Companies Act 2013, maximum interest rate on Calls-in-Arrears is:', options: ['5% p.a.', '10% p.a.', '12% p.a.', '6% p.a.'], answer: '10% p.a.', explanation: '10% p.a. on Calls-in-Arrears; 12% p.a. on Calls-in-Advance.' },
      { type: 'assertion_reason', difficulty: 'medium', question: 'Assertion (A): Securities Premium already received on forfeited shares cannot be cancelled during forfeiture.\nReason (R): Section 52(2) of Companies Act 2013 restricts utilisation of received Securities Premium.', options: ['Both Assertion (A) and Reason (R) are true and R is the correct explanation of A.', 'Both Assertion (A) and Reason (R) are true but R is NOT the correct explanation of A.', 'Assertion (A) is true but Reason (R) is false.', 'Assertion (A) is false but Reason (R) is true.'], answer: 'Both Assertion (A) and Reason (R) are true and R is the correct explanation of A.', explanation: 'Once collected, Securities Premium is NOT debited upon share forfeiture.' },
      { type: 'true_false', difficulty: 'easy', question: 'Balance of Share Forfeiture Account for shares NOT yet reissued is shown by adding to Subscribed Capital in Balance Sheet.', options: ['True', 'False'], answer: 'True', explanation: 'Only reissued portion gain moves to Capital Reserve.' },
    ],
  },
};
