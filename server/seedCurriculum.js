export const CLASSES_DATA = [
  { number: 1, name: 'Class 1', slug: 'class-1', stage: 'Primary', description: 'Foundational literacy, numeracy, and curiosity-driven learning as per CBSE & NCF-FS.' },
  { number: 2, name: 'Class 2', slug: 'class-2', stage: 'Primary', description: 'Building fluency in language, basic arithmetic, and observation skills.' },
  { number: 3, name: 'Class 3', slug: 'class-3', stage: 'Primary', description: 'Introduction to structured Environmental Studies alongside Maths, English, and Hindi.' },
  { number: 4, name: 'Class 4', slug: 'class-4', stage: 'Primary', description: 'Strengthening comprehension, problem-solving, and world awareness.' },
  { number: 5, name: 'Class 5', slug: 'class-5', stage: 'Primary', description: 'Bridge year preparing primary learners for middle-school concepts.' },
  { number: 6, name: 'Class 6', slug: 'class-6', stage: 'Middle', description: 'Introduction to dedicated Science, Social Science, Sanskrit, and Computer Studies.' },
  { number: 7, name: 'Class 7', slug: 'class-7', stage: 'Middle', description: 'Deepening analytical foundations across Maths, Science, Humanities, and Languages.' },
  { number: 8, name: 'Class 8', slug: 'class-8', stage: 'Middle', description: 'Pre-secondary mastery of algebra, physics/chemistry basics, and modern Indian history.' },
  { number: 9, name: 'Class 9', slug: 'class-9', stage: 'Secondary', description: 'CBSE Secondary Stage Part 1 — conceptual rigor for Board readiness.' },
  { number: 10, name: 'Class 10', slug: 'class-10', stage: 'Secondary', description: 'CBSE Secondary Board Examination preparation with full NCERT, PYQs, and Sample Papers.' },
  { number: 11, name: 'Class 11', slug: 'class-11', stage: 'Senior Secondary', description: 'Stream-wise specialization across Science, Commerce, and Humanities.' },
  { number: 12, name: 'Class 12', slug: 'class-12', stage: 'Senior Secondary', description: 'CBSE Senior Secondary Board Examination prep across all streams and electives.' },
];

export function getSubjectsForClass(classNum) {
  if (classNum <= 2) {
    return [
      { name: 'Mathematics', slug: 'mathematics', code: `MAT-${classNum}`, stream: 'Common', icon: 'Calculator', is_popular: 1, textbook: classNum === 1 ? 'Joyful Mathematics Book 1' : 'Joyful Mathematics Book 2' },
      { name: 'English', slug: 'english', code: `ENG-${classNum}`, stream: 'Common', icon: 'BookOpen', is_popular: 1, textbook: `Mridang Book ${classNum}` },
      { name: 'Hindi', slug: 'hindi', code: `HIN-${classNum}`, stream: 'Common', icon: 'Languages', is_popular: 0, textbook: `Sarangi Book ${classNum}` },
    ];
  }
  if (classNum <= 5) {
    return [
      { name: 'Mathematics', slug: 'mathematics', code: `MAT-${classNum}`, stream: 'Common', icon: 'Calculator', is_popular: 1, textbook: `Maths Mela Class ${classNum}` },
      { name: 'Environmental Studies', slug: 'evs', code: `EVS-${classNum}`, stream: 'Common', icon: 'Leaf', is_popular: 1, textbook: `Our Wondrous World / Looking Around Class ${classNum}` },
      { name: 'English', slug: 'english', code: `ENG-${classNum}`, stream: 'Common', icon: 'BookOpen', is_popular: 1, textbook: `Santoor / Marigold Class ${classNum}` },
      { name: 'Hindi', slug: 'hindi', code: `HIN-${classNum}`, stream: 'Common', icon: 'Languages', is_popular: 0, textbook: `Veena / Rimjhim Class ${classNum}` },
    ];
  }
  if (classNum <= 8) {
    return [
      { name: 'Mathematics', slug: 'mathematics', code: `MAT-${classNum}`, stream: 'Common', icon: 'Calculator', is_popular: 1, textbook: classNum === 6 ? 'Ganita Prakash Class 6' : `NCERT Mathematics Class ${classNum}` },
      { name: 'Science', slug: 'science', code: `SCI-${classNum}`, stream: 'Common', icon: 'Atom', is_popular: 1, textbook: classNum === 6 ? 'Curiosity Class 6' : `NCERT Science Class ${classNum}` },
      { name: 'Social Science', slug: 'social-science', code: `SST-${classNum}`, stream: 'Common', icon: 'Globe', is_popular: 1, textbook: classNum === 6 ? 'Exploring Society: India and Beyond' : `NCERT Social Science Class ${classNum}` },
      { name: 'English', slug: 'english', code: `ENG-${classNum}`, stream: 'Common', icon: 'BookOpen', is_popular: 0, textbook: classNum === 6 ? 'Poorvi Class 6' : `Honeycomb / Honeydew Class ${classNum}` },
      { name: 'Hindi', slug: 'hindi', code: `HIN-${classNum}`, stream: 'Common', icon: 'Languages', is_popular: 0, textbook: classNum === 6 ? 'Malhar Class 6' : `Vasant Class ${classNum}` },
      { name: 'Sanskrit', slug: 'sanskrit', code: `SAN-${classNum}`, stream: 'Common', icon: 'ScrollText', is_elective: 1, textbook: classNum === 6 ? 'Deepakam Class 6' : `Ruchira Class ${classNum}` },
      { name: 'Computer Studies', slug: 'computer-studies', code: `CMP-${classNum}`, stream: 'Common', icon: 'Monitor', is_elective: 1, textbook: `CBSE Coding & Digital Skills Class ${classNum}` },
    ];
  }
  if (classNum <= 10) {
    return [
      { name: 'Mathematics', slug: 'mathematics', code: classNum === 10 ? '041' : '041-IX', stream: 'Common', icon: 'Calculator', is_popular: 1, textbook: `NCERT Mathematics Class ${classNum}` },
      { name: 'Science', slug: 'science', code: classNum === 10 ? '086' : '086-IX', stream: 'Common', icon: 'Atom', is_popular: 1, textbook: `NCERT Science Class ${classNum}` },
      { name: 'Social Science', slug: 'social-science', code: classNum === 10 ? '087' : '087-IX', stream: 'Common', icon: 'Globe', is_popular: 1, textbook: `India and the Contemporary World & Democratic Politics Class ${classNum}` },
      { name: 'English', slug: 'english', code: '184', stream: 'Common', icon: 'BookOpen', is_popular: 1, textbook: classNum === 10 ? 'First Flight & Footprints Without Feet' : 'Beehive & Moments' },
      { name: 'Hindi', slug: 'hindi', code: '002', stream: 'Common', icon: 'Languages', is_popular: 0, textbook: `Kshitij & Kritika Class ${classNum}` },
      { name: 'Information Technology', slug: 'information-technology', code: '402', stream: 'Skill Elective', icon: 'Cpu', is_elective: 1, textbook: `CBSE Employability & IT Skills Class ${classNum}` },
      { name: 'Sanskrit', slug: 'sanskrit', code: '122', stream: 'Elective', icon: 'ScrollText', is_elective: 1, textbook: `Shemushi Class ${classNum}` },
    ];
  }
  // Classes 11 & 12
  return [
    { name: 'Physics', slug: 'physics', code: '042', stream: 'Science', icon: 'Zap', is_popular: 1, textbook: `NCERT Physics Part I & II Class ${classNum}` },
    { name: 'Chemistry', slug: 'chemistry', code: '043', stream: 'Science', icon: 'FlaskConical', is_popular: 1, textbook: `NCERT Chemistry Part I & II Class ${classNum}` },
    { name: 'Biology', slug: 'biology', code: '044', stream: 'Science', icon: 'Dna', is_popular: 1, textbook: `NCERT Biology Class ${classNum}` },
    { name: 'Mathematics', slug: 'mathematics', code: '041', stream: 'Science / Commerce', icon: 'Calculator', is_popular: 1, textbook: `NCERT Mathematics Part I & II Class ${classNum}` },
    { name: 'Accountancy', slug: 'accountancy', code: '055', stream: 'Commerce', icon: 'Receipt', is_popular: 1, textbook: `NCERT Accountancy Class ${classNum}` },
    { name: 'Business Studies', slug: 'business-studies', code: '054', stream: 'Commerce', icon: 'Briefcase', is_popular: 0, textbook: `NCERT Business Studies Class ${classNum}` },
    { name: 'Economics', slug: 'economics', code: '030', stream: 'Commerce / Humanities', icon: 'TrendingUp', is_popular: 1, textbook: classNum === 12 ? 'Introductory Macroeconomics & Indian Economic Development' : 'Statistics for Economics & Introductory Microeconomics' },
    { name: 'English Core', slug: 'english-core', code: '301', stream: 'Common', icon: 'BookOpen', is_popular: 1, textbook: classNum === 12 ? 'Flamingo & Vistas' : 'Hornbill & Snapshots' },
    { name: 'Computer Science', slug: 'computer-science', code: '083', stream: 'Science / Elective', icon: 'Code2', is_elective: 1, textbook: `NCERT Computer Science Python Class ${classNum}` },
    { name: 'Informatics Practices', slug: 'informatics-practices', code: '065', stream: 'Elective', icon: 'Database', is_elective: 1, textbook: `NCERT Informatics Practices Class ${classNum}` },
    { name: 'History', slug: 'history', code: '027', stream: 'Humanities', icon: 'Landmark', is_elective: 1, textbook: classNum === 12 ? 'Themes in Indian History I, II & III' : 'Themes in World History' },
    { name: 'Geography', slug: 'geography', code: '029', stream: 'Humanities', icon: 'Map', is_elective: 1, textbook: classNum === 12 ? 'Fundamentals of Human Geography' : 'Fundamentals of Physical Geography' },
    { name: 'Political Science', slug: 'political-science', code: '028', stream: 'Humanities', icon: 'Scale', is_elective: 1, textbook: classNum === 12 ? 'Contemporary World Politics & Politics in India Since Independence' : 'Indian Constitution at Work & Political Theory' },
    { name: 'Psychology', slug: 'psychology', code: '037', stream: 'Humanities', icon: 'Brain', is_elective: 1, textbook: `NCERT Psychology Class ${classNum}` },
    { name: 'Sociology', slug: 'sociology', code: '039', stream: 'Humanities', icon: 'Users', is_elective: 1, textbook: classNum === 12 ? 'Indian Society & Social Change' : 'Introducing Sociology' },
  ];
}

export function getStarterChaptersForSubject(classNum, subjectSlug) {
  const catalog = {
    mathematics: {
      1: ['Shapes and Space', 'Numbers from One to Nine', 'Addition and Subtraction'],
      2: ['What is Long, What is Round?', 'Counting in Groups', 'Patterns and Tens'],
      3: ['Where to Look From', 'Fun with Numbers', 'Give and Take'],
      4: ['Building with Bricks', 'Long and Short', 'A Trip to Bhopal'],
      5: ['The Fish Tale', 'Shapes and Angles', 'Parts and Wholes'],
      6: ['Patterns in Mathematics', 'Lines and Angles', 'Number Play', 'Prime Time'],
      7: ['Integers', 'Fractions and Decimals', 'Simple Equations', 'Triangles and Its Properties'],
      8: ['Rational Numbers', 'Linear Equations in One Variable', 'Understanding Quadrilaterals', 'Squares and Square Roots'],
      9: ['Number Systems', 'Polynomials', 'Coordinate Geometry', 'Linear Equations in Two Variables', 'Triangles'],
      10: ['Real Numbers', 'Polynomials', 'Pair of Linear Equations in Two Variables', 'Quadratic Equations', 'Arithmetic Progressions', 'Triangles', 'Coordinate Geometry', 'Introduction to Trigonometry', 'Statistics'],
      11: ['Sets', 'Relations and Functions', 'Trigonometric Functions', 'Complex Numbers and Quadratic Equations', 'Straight Lines'],
      12: ['Relations and Functions', 'Inverse Trigonometric Functions', 'Matrices', 'Determinants', 'Continuity and Differentiability', 'Integrals', 'Vector Algebra'],
    },
    science: {
      6: ['The Wonderful World of Science', 'Diversity in the Living World', 'Mindful Eating: A Path to a Healthy Body', 'Exploring Magnets'],
      7: ['Nutrition in Plants', 'Nutrition in Animals', 'Heat', 'Acids, Bases and Salts', 'Physical and Chemical Changes'],
      8: ['Crop Production and Management', 'Microorganisms: Friend and Foe', 'Force and Pressure', 'Friction', 'Sound'],
      9: ['Matter in Our Surroundings', 'Is Matter Around Us Pure?', 'Atoms and Molecules', 'The Fundamental Unit of Life', 'Motion', 'Force and Laws of Motion', 'Gravitation'],
      10: ['Chemical Reactions and Equations', 'Acids, Bases and Salts', 'Metals and Non-metals', 'Carbon and Its Compounds', 'Life Processes', 'Control and Coordination', 'Light - Reflection and Refraction', 'Electricity', 'Magnetic Effects of Electric Current'],
    },
    evs: {
      3: ['Poonam’s Day Out', 'The Plant Fairy', 'Water O Water'],
      4: ['Going to School', 'Ear to Ear', 'A Day with Nandu'],
      5: ['Super Senses', 'A Snake Charmer’s Story', 'From Tasting to Digesting'],
    },
    english: {
      1: ['Two Little Hands', 'Greetings', 'Picture Time'],
      2: ['My Bicycle', 'Out! Out!', 'It is Fun'],
      3: ['Colours', 'Badal and Moti', 'Best Friends'],
      4: ['Wake Up!', 'Neha’s Alarm Clock', 'Noses'],
      5: ['Ice-cream Man', 'Wonderful Waste!', 'Teamwork'],
      6: ['A Bottle of Dew', 'The Raven and the Fox', 'Rama to the Rescue'],
      7: ['Three Questions', 'A Gift of Chappals', 'Gopal and the Hilsa-fish'],
      8: ['The Best Christmas Present in the World', 'The Tsunami', 'Glimpses of the Past'],
      9: ['The Fun They Had', 'The Sound of Music', 'The Little Girl'],
      10: ['A Letter to God', 'Nelson Mandela: Long Walk to Freedom', 'Two Stories about Flying', 'From the Diary of Anne Frank'],
    },
    'english-core': {
      11: ['The Portrait of a Lady', 'We’re Not Afraid to Die... if We Can All Be Together'],
      12: ['The Last Lesson', 'Lost Spring', 'Deep Water', 'The Rattrap'],
    },
    hindi: {
      1: ['Meena ka Parivar', 'Dada-Dadi', 'Reena ka Din'],
      2: ['Neema ki Dadi', 'Ghar', 'Mala ki Chandi ki Payal'],
      3: ['Seekho', 'Chiti', 'Kitne Pair'],
      4: ['Man ke Bhole-Bhale Badal', 'Jaisa Sawal Waisa Jawab'],
      5: ['Rakh ki Rassi', 'Faslon ke Tyohar'],
      6: ['Matribhumi', 'Gol', 'Pehli Boond'],
      7: ['Hum Panchhi Unmukt Gagan Ke', 'Himalaya ki Betiyan'],
      8: ['Lakh ki Chudiyan', 'Bus ki Yatra'],
      9: ['Do Bailon ki Katha', 'Lhasa ki Or'],
      10: ['Surdas ke Pad', 'Ram-Lakshman-Parashuram Samvad', 'Netaji ka Chashma'],
    },
    'social-science': {
      6: ['Locating Places on the Earth', 'Oceans and Continents', 'Timeline and Sources of History', 'India, That Is Bharat'],
      7: ['Tracing Changes Through a Thousand Years', 'On Equality', 'Environment'],
      8: ['How, When and Where', 'The Indian Constitution', 'Resources'],
      9: ['The French Revolution', 'India - Size and Location', 'What is Democracy? Why Democracy?', 'The Story of Village Palampur'],
      10: ['The Rise of Nationalism in Europe', 'Nationalism in India', 'Resources and Development', 'Power-sharing', 'Development'],
    },
    physics: {
      11: ['Units and Measurements', 'Motion in a Straight Line', 'Laws of Motion', 'Work, Energy and Power'],
      12: ['Electric Charges and Fields', 'Electrostatic Potential and Capacitance', 'Current Electricity', 'Moving Charges and Magnetism', 'Ray Optics and Optical Instruments'],
    },
    chemistry: {
      11: ['Some Basic Concepts of Chemistry', 'Structure of Atom', 'Chemical Bonding and Molecular Structure'],
      12: ['Solutions', 'Electrochemistry', 'Chemical Kinetics', 'Coordination Compounds'],
    },
    biology: {
      11: ['The Living World', 'Biological Classification', 'Cell: The Unit of Life'],
      12: ['Sexual Reproduction in Flowering Plants', 'Human Reproduction', 'Principles of Inheritance and Variation', 'Molecular Basis of Inheritance'],
    },
    accountancy: {
      11: ['Introduction to Accounting', 'Theory Base of Accounting', 'Recording of Transactions - I'],
      12: ['Accounting for Partnership: Basic Concepts', 'Reconstitution of a Partnership Firm', 'Accounting for Share Capital'],
    },
    'business-studies': {
      11: ['Business, Trade and Commerce', 'Forms of Business Organisation'],
      12: ['Nature and Significance of Management', 'Principles of Management', 'Business Environment'],
    },
    economics: {
      11: ['Introduction to Microeconomics', 'Consumer’s Equilibrium', 'Collection of Data'],
      12: ['National Income and Related Aggregates', 'Money and Banking', 'Indian Economy on the Eve of Independence'],
    },
    'computer-science': {
      11: ['Computer System', 'Getting Started with Python', 'Conditional and Iterative Statements'],
      12: ['Exception Handling in Python', 'File Handling in Python', 'Database Concepts and SQL', 'Computer Networks'],
    },
    'informatics-practices': {
      11: ['Computer System', 'Brief Overview of Python', 'Database Concepts'],
      12: ['Data Handling using Pandas - I', 'Data Visualization', 'Querying and SQL Functions'],
    },
    'information-technology': {
      9: ['Communication Skills', 'Digital Documentation', 'Electronic Spreadsheet'],
      10: ['Communication Skills - II', 'Digital Documentation (Advanced)', 'Electronic Spreadsheet (Advanced)', 'Database Management System'],
    },
    sanskrit: {
      6: ['Vayam Varnamalam Pathamah', 'Esha Kah? Esha Ka?'],
      7: ['Subhashitani', 'Durbuddhi Vinashyati'],
      8: ['Subhashitani', 'Bilasya Vani Na Kadapi Me Shruta'],
      9: ['Bharati Vasantagiti', 'Swarnakakah'],
      10: ['Shuchiparyavaranam', 'Buddhirbalavati Sada'],
    },
    'computer-studies': {
      6: ['Fundamentals of Computers', 'Introduction to Scratch & Flowcharts'],
      7: ['Number Systems & Binary Logic', 'HTML Basics'],
      8: ['Algorithms & Python Basics', 'Cyber Safety and Ethics'],
    },
    history: {
      11: ['Writing and City Life', 'An Empire Across Three Continents'],
      12: ['Bricks, Beads and Bones', 'Kings, Farmers and Towns', 'Mahatma Gandhi and the Nationalist Movement'],
    },
    geography: {
      11: ['Geography as a Discipline', 'Interior of the Earth'],
      12: ['Human Geography Nature and Scope', 'The World Population'],
    },
    'political-science': {
      11: ['Constitution: Why and How?', 'Rights in the Indian Constitution'],
      12: ['The End of Bipolarity', 'Challenges of Nation Building'],
    },
    psychology: {
      11: ['What is Psychology?', 'Methods of Enquiry in Psychology'],
      12: ['Variations in Psychological Attributes', 'Self and Personality'],
    },
    sociology: {
      11: ['Sociology and Society', 'Understanding Social Institutions'],
      12: ['Introducing Indian Society', 'The Demographic Structure of the Indian Society'],
    },
  };

  return catalog[subjectSlug]?.[classNum] || ['Introduction & Core Concepts', 'Key Principles & Applications'];
}
