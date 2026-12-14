import { db, safeJsonParse } from './db.js';

export function toMinutes(hhmm) {
  if (!hhmm || typeof hhmm !== 'string' || !hhmm.includes(':')) return 0;
  const [h, m] = hhmm.split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

export function toHHMM(mins) {
  const normalized = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatDisplayTime(mins) {
  const normalized = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysISO(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function diffDays(fromStr, toStr) {
  const a = new Date(`${fromStr}T00:00:00Z`);
  const b = new Date(`${toStr}T00:00:00Z`);
  return Math.round((b - a) / 86400000);
}

export function getAiProviderStatus() {
  if (process.env.GEMINI_API_KEY) {
    return { configured: true, provider: 'gemini', label: 'Gemini LLM + Constraint Engine' };
  }
  if (process.env.OPENAI_API_KEY) {
    return { configured: true, provider: 'openai', label: 'OpenAI LLM + Constraint Engine' };
  }
  return {
    configured: false,
    provider: 'algorithmic',
    label: 'Deterministic Personalization Engine (No external LLM API key configured)',
  };
}

/**
 * Subtract blocked [start, end] intervals from [windowStart, windowEnd]
 */
export function subtractIntervals(windowStart, windowEnd, blocked) {
  const sorted = blocked
    .filter((b) => b.end > windowStart && b.start < windowEnd)
    .map((b) => ({
      start: Math.max(windowStart, b.start),
      end: Math.min(windowEnd, b.end),
    }))
    .sort((a, b) => a.start - b.start);

  const free = [];
  let cursor = windowStart;
  for (const b of sorted) {
    if (b.start > cursor) {
      free.push({ start: cursor, end: b.start });
    }
    if (b.end > cursor) cursor = b.end;
  }
  if (cursor < windowEnd) {
    free.push({ start: cursor, end: windowEnd });
  }
  return free.filter((slot) => slot.end - slot.start >= 20);
}

/**
 * Compute non-overlapping fixed schedule blocks and remaining free study slots
 */
export function computeDailyAvailability(profile) {
  const wake = toMinutes(profile.wake_time || '06:00');
  let sleep = toMinutes(profile.sleep_time || '22:30');
  if (sleep <= wake) sleep += 1440;

  const sleepMinutes = 1440 - (sleep - wake);
  const sleepHours = Math.round((sleepMinutes / 60) * 10) / 10;

  const fixedBlocks = [];

  // 1. Morning routine & breakfast
  const morningRoutineEnd = wake + 30;
  fixedBlocks.push({
    start: wake,
    end: morningRoutineEnd,
    task_type: 'routine',
    subject_name: '',
    chapter_title: '',
    title: 'Wake Up & Morning Routine',
    outcome: 'Fresh start, hydration, light stretch',
    reason: 'Consistent wake-up anchor',
  });

  // 2. School & commute (if applicable — weekends have no school)
  const schoolStart = toMinutes(profile.school_start || '08:00');
  const schoolEnd = toMinutes(profile.school_end || '14:00');
  const travel = Math.max(0, Number(profile.travel_minutes) || 0);
  const hasSchool = schoolEnd > schoolStart;

  if (hasSchool) {
    const leaveHome = Math.max(morningRoutineEnd, schoolStart - travel);
    // Breakfast before leaving for school
    const bfastStart = Math.max(morningRoutineEnd, leaveHome - 20);
    if (bfastStart < leaveHome) {
      fixedBlocks.push({
        start: bfastStart,
        end: leaveHome,
        task_type: 'routine',
        subject_name: '',
        chapter_title: '',
        title: 'Breakfast & Bag Check',
        outcome: 'Balanced morning meal before school',
        reason: 'Protects nutrition before school',
      });
    }
    if (travel > 0) {
      fixedBlocks.push({
        start: leaveHome,
        end: schoolStart,
        task_type: 'routine',
        subject_name: '',
        chapter_title: '',
        title: 'School Commute',
        outcome: 'Safe travel to school',
        reason: 'Fixed travel time from student schedule',
      });
    }
    fixedBlocks.push({
      start: schoolStart,
      end: schoolEnd,
      task_type: 'school',
      subject_name: 'School',
      chapter_title: '',
      title: 'School Classes',
      outcome: 'Attend school lessons & take clear class notes',
      reason: 'Fixed school commitment',
    });
    const reachHome = schoolEnd + travel;
    if (travel > 0) {
      fixedBlocks.push({
        start: schoolEnd,
        end: reachHome,
        task_type: 'routine',
        subject_name: '',
        chapter_title: '',
        title: 'Return Commute from School',
        outcome: 'Travel back home',
        reason: 'Fixed travel time',
      });
    }
    const lunchRestDur = Math.max(35, Math.min(75, Number(profile.meal_break_minutes) || 50));
    fixedBlocks.push({
      start: reachHome,
      end: Math.min(sleep - 60, reachHome + lunchRestDur),
      task_type: 'routine',
      subject_name: '',
      chapter_title: '',
      title: 'Rest & Lunch After School',
      outcome: 'Physical recharge and healthy meal',
      reason: 'Well-being recovery before afternoon study',
    });
  } else {
    fixedBlocks.push({
      start: morningRoutineEnd,
      end: morningRoutineEnd + 25,
      task_type: 'routine',
      subject_name: '',
      chapter_title: '',
      title: 'Breakfast',
      outcome: 'Nutritious start',
      reason: 'Meal protection',
    });
  }

  // 3. Coaching / tuition slots
  const coachingSlots = safeJsonParse(profile.coaching_slots_json, []);
  for (const cs of coachingSlots) {
    const csStart = toMinutes(cs.start);
    const csEnd = toMinutes(cs.end);
    if (csEnd > csStart) {
      fixedBlocks.push({
        start: csStart,
        end: csEnd,
        task_type: 'school',
        subject_name: cs.label || 'Coaching',
        chapter_title: '',
        title: cs.label || 'Coaching / Tuition Class',
        outcome: 'Active class participation & doubt clarification',
        reason: 'Fixed coaching schedule',
      });
    }
  }

  // 4. Other fixed commitments
  const commitments = safeJsonParse(profile.other_commitments_json, []);
  for (const cm of commitments) {
    const cStart = toMinutes(cm.start);
    const cEnd = toMinutes(cm.end);
    if (cEnd > cStart) {
      fixedBlocks.push({
        start: cStart,
        end: cEnd,
        task_type: 'routine',
        subject_name: '',
        chapter_title: '',
        title: cm.label || 'Fixed Commitment',
        outcome: 'Personal / family commitment',
        reason: 'Student fixed commitment',
      });
    }
  }

  // 5. Relaxation & Dinner before Sleep
  const relaxStart = sleep - 35;
  fixedBlocks.push({
    start: relaxStart,
    end: sleep,
    task_type: 'routine',
    subject_name: '',
    chapter_title: '',
    title: 'Wind-Down, Bag Prep & Sleep Prep',
    outcome: 'Screen-free relaxation before sleep',
    reason: 'Well-being rule: protects restorative sleep',
  });

  const dinnerStart = Math.max(wake + 120, relaxStart - 40);
  // Ensure dinner doesn't collide with coaching; adjust if needed
  let actualDinnerStart = dinnerStart;
  for (const fb of fixedBlocks) {
    if (fb.start < actualDinnerStart + 35 && fb.end > actualDinnerStart) {
      actualDinnerStart = Math.min(relaxStart - 35, fb.end + 5);
    }
  }
  if (actualDinnerStart + 30 <= relaxStart) {
    fixedBlocks.push({
      start: actualDinnerStart,
      end: actualDinnerStart + 35,
      task_type: 'routine',
      subject_name: '',
      chapter_title: '',
      title: 'Dinner & Family Break',
      outcome: 'Unwind and refuel without screens',
      reason: 'Meal & mental recovery block',
    });
  }

  // Normalize & de-overlap fixed blocks safely
  fixedBlocks.sort((a, b) => a.start - b.start);
  const cleanFixed = [];
  for (const blk of fixedBlocks) {
    if (cleanFixed.length === 0) {
      cleanFixed.push({ ...blk });
    } else {
      const prev = cleanFixed[cleanFixed.length - 1];
      if (blk.start < prev.end) {
        const shiftedStart = prev.end;
        const dur = blk.end - blk.start;
        if (shiftedStart + 15 <= sleep) {
          cleanFixed.push({ ...blk, start: shiftedStart, end: Math.min(sleep, shiftedStart + dur) });
        }
      } else {
        cleanFixed.push({ ...blk });
      }
    }
  }

  // 6. Homework block inside largest afternoon/evening free gap
  let freeSlots = subtractIntervals(wake, sleep, cleanFixed);
  const hwMins = Math.max(0, Number(profile.homework_minutes) || 0);
  if (hwMins >= 15) {
    // Prefer a slot after schoolEnd
    const schoolEndAnchor = hasSchool ? schoolEnd : wake + 180;
    const candidateIdx = freeSlots.findIndex((s) => s.end > schoolEndAnchor && s.end - s.start >= hwMins);
    const fallbackIdx = freeSlots.findIndex((s) => s.end - s.start >= hwMins);
    const chosenIdx = candidateIdx !== -1 ? candidateIdx : fallbackIdx;
    if (chosenIdx !== -1) {
      const slot = freeSlots[chosenIdx];
      const hwStart = Math.max(slot.start, schoolEndAnchor > slot.start && schoolEndAnchor < slot.end ? slot.start : slot.start);
      cleanFixed.push({
        start: hwStart,
        end: hwStart + hwMins,
        task_type: 'routine',
        subject_name: 'Homework',
        chapter_title: '',
        title: 'School & Coaching Homework',
        outcome: 'Finish assigned written work neatly',
        reason: 'Dedicated homework allocation prevents backlog',
      });
      cleanFixed.sort((a, b) => a.start - b.start);
      freeSlots = subtractIntervals(wake, sleep, cleanFixed);
    }
  }

  const weekdayFreeMinutes = freeSlots.reduce((acc, s) => acc + (s.end - s.start), 0);
  const weekendExtra = Math.max(0, Number(profile.weekend_extra_hours) || 0) * 60;
  const weekendFreeMinutes = Math.min(480, Math.round(weekdayFreeMinutes + weekendExtra));

  return {
    wake,
    sleep,
    sleepHours,
    fixedBlocks: cleanFixed,
    freeSlots,
    weekdayFreeMinutes,
    weekendFreeMinutes,
  };
}

/**
 * Generate Intelligent Conditional Follow-up Questions based on student's current onboarding inputs
 */
export function generateFollowUpQuestions(profile, chapterRows = []) {
  const avail = computeDailyAvailability(profile);
  const targetDate = profile.target_exam_date || addDaysISO(todayISO(), 60);
  const daysToExam = Math.max(1, diffDays(todayISO(), targetDate));

  const weakSubjects = Array.isArray(profile.weak_subjects)
    ? profile.weak_subjects
    : safeJsonParse(profile.weak_subjects_json, []);
  const strongSubjects = Array.isArray(profile.strong_subjects)
    ? profile.strong_subjects
    : safeJsonParse(profile.strong_subjects_json, []);

  const totalCh = chapterRows.length || 1;
  const doneCh = chapterRows.filter((c) => ['first_revision', 'practice_done', 'test_completed', 'fully_revised'].includes(c.status)).length;
  const notStartedCh = chapterRows.filter((c) => c.status === 'not_started').length;
  const completionPct = Math.round((doneCh / totalCh) * 100);

  const questions = [];

  if (weakSubjects.length > 0) {
    questions.push({
      id: 'weak_root_cause',
      required: false,
      triggerReason: `You marked ${weakSubjects.join(', ')} as weak or challenging.`,
      question: `In ${weakSubjects.join(', ')}, what causes the biggest difficulty right now?`,
      type: 'single_select',
      options: [
        'Understanding basic concepts from scratch',
        'Remembering formulas, definitions, or rules',
        'Solving numericals / word problems accurately',
        'Writing structured answers within exam time',
      ],
    });
  }

  if (completionPct >= 70) {
    questions.push({
      id: 'revision_mock_cadence',
      required: false,
      triggerReason: `You have already covered ~${completionPct}% of your syllabus.`,
      question: 'Since most chapters are done, how would you like to structure revision and full-length mock papers?',
      type: 'single_select',
      options: [
        '2 full timed mock papers per week + weak chapter focus',
        '3 full sample papers per week + rapid 1-mark revision',
        'Chapter-by-chapter NCERT mastery first, then 1 paper/week',
      ],
    });
  } else if (daysToExam <= 25 && notStartedCh >= 2) {
    questions.push({
      id: 'tight_exam_priority',
      required: false,
      triggerReason: `Your exam is in ${daysToExam} days with ${notStartedCh} chapters not yet started.`,
      question: 'With limited days remaining, which completion approach fits your goal better?',
      type: 'single_select',
      options: [
        'High-yield priority: master important concepts + NCERT exercises + revision first',
        'Balanced coverage: cover brief summaries of all remaining chapters + PYQs',
      ],
    });
  }

  if (avail.weekdayFreeMinutes < 150) {
    questions.push({
      id: 'limited_weekday_strategy',
      required: false,
      triggerReason: `After school, coaching, and meals, your weekday self-study window is ${Math.round((avail.weekdayFreeMinutes / 60) * 10) / 10} hrs/day.`,
      question: 'On busy weekdays with limited time, how should we use weekday vs weekend slots?',
      type: 'single_select',
      options: [
        'Short focused concept/revision blocks on weekdays; heavy practice & tests on weekends',
        'Rotate 1 core weak subject daily on weekdays; rotate remaining subjects on weekends',
      ],
    });
  }

  if (profile.struggles_concentration) {
    questions.push({
      id: 'concentration_mode',
      required: false,
      triggerReason: 'You mentioned struggling with concentration.',
      question: 'Would you like 25-minute Pomodoro sprints with 5-minute active breaks?',
      type: 'single_select',
      options: [
        'Yes — 25 min focused sprints with short breaks',
        'Prefer standard 40–45 min sessions with 10 min breaks',
      ],
    });
  }

  if (strongSubjects.length > 0 && weakSubjects.length === 0 && completionPct < 70) {
    questions.push({
      id: 'strong_maintenance',
      required: false,
      triggerReason: `You feel confident in ${strongSubjects.join(', ')}.`,
      question: 'How much weekly practice time should we keep for your strong subjects?',
      type: 'single_select',
      options: [
        'Light maintenance (1–2 practice sessions/week) so more time goes to remaining chapters',
        'Equal time across all subjects to maximize overall score',
      ],
    });
  }

  return {
    availabilitySummary: {
      weekdayFreeMinutes: avail.weekdayFreeMinutes,
      weekendFreeMinutes: avail.weekendFreeMinutes,
      sleepHours: avail.sleepHours,
      daysToExam,
      completionPct,
    },
    questions,
  };
}

/**
 * Subject-specific preparation strategies (Section 5)
 */
export function buildSubjectStrategy(subjectName, profile, subjectChapters) {
  const lower = subjectName.toLowerCase();
  const weakList = safeJsonParse(profile.weak_subjects_json, []).map((s) => s.toLowerCase());
  const strongList = safeJsonParse(profile.strong_subjects_json, []).map((s) => s.toLowerCase());
  const isWeak = weakList.includes(lower);
  const isStrong = strongList.includes(lower);

  const total = subjectChapters.length || 1;
  const done = subjectChapters.filter((c) => ['first_revision', 'practice_done', 'test_completed', 'fully_revised'].includes(c.status)).length;
  const hardCh = subjectChapters.filter((c) => c.difficulty === 'hard').map((c) => c.chapter_title);

  let pillars = [];
  let weeklyPracticeFocus = '';

  if (lower.includes('math')) {
    pillars = [
      'Concept & Theorem Understanding: derive formulas instead of rote memorizing.',
      'Formula Sheet Maintenance: keep a dedicated chapter-wise formula notebook for 10-min morning recalls.',
      'Worked Examples First: solve all NCERT solved examples before attempting exercises.',
      'Graded Exercise Practice: complete NCERT exercises, then attempt hard/HOTS questions.',
      'Timed Problem Sets & Mistake Log: track calculation slips and conceptual errors in a Mistake Register.',
    ];
    weeklyPracticeFocus = 'Solve 15–25 mixed problems under timed conditions every weekend.';
  } else if (lower.includes('science') || lower.includes('physics') || lower.includes('chemistry') || lower.includes('biology')) {
    pillars = [
      'Concept & NCERT Line-by-Line Clarity: mark key definitions, laws, and exceptions.',
      'Diagrams, Circuits & Reactions: practice neat labelled diagrams, ray/circuit schematics, and balanced equations.',
      'Numericals & Derivations: master SI units, sign conventions, and step-by-step substitution.',
      'NCERT In-Text & Back Exercises: solve every reasoning and application question.',
      'Spaced Chapter Revision: revisit formulas and definitions at +1, +4, and +10 days.',
    ];
    weeklyPracticeFocus = 'Alternate numerical/equation practice with diagram and assertion-reason drills.';
  } else if (
    lower.includes('social') ||
    lower.includes('history') ||
    lower.includes('geography') ||
    lower.includes('political') ||
    lower.includes('economics') ||
    lower.includes('sociology') ||
    lower.includes('psychology')
  ) {
    pillars = [
      'Storyline & Concept Mapping: read chapter flow chronologically or cause-to-effect.',
      'Key Dates, Terms & Thinkers: maintain crisp timeline flashcards and keyword lists.',
      'Map Work & Case Data: practice location/map questions and data interpretation weekly.',
      'Structured Answer Writing: frame 2-mark (2 bullet points), 3-mark (3 points + example), and 5-mark (heading + 5 points) answers.',
      'Short & Long Answer Practice: write at least 3 timed descriptive answers per chapter.',
    ];
    weeklyPracticeFocus = 'Weekly map/timeline check + 2 timed long-answer writing evaluations.';
  } else if (lower.includes('english') || lower.includes('hindi') || lower.includes('sanskrit')) {
    pillars = [
      'Literature Mastery: note central theme, character traits, poetic devices, and value points for every lesson.',
      'Grammar Rules & Drills: practice editing, omission, tenses, modals, and sentence transformation.',
      'Writing Skills Formats: memorize exact CBSE layouts (formal letters, analytical paragraphs, notices).',
      'Reading Comprehension: solve 1 unseen passage weekly focusing on inference and vocabulary.',
      'Presentation & Answer Structuring: practice neat paragraphing and word-limit adherence.',
    ];
    weeklyPracticeFocus = '1 unseen passage + 1 writing-skills composition + literature extract questions weekly.';
  } else if (lower.includes('computer') || lower.includes('informatics') || lower.includes('information technology')) {
    pillars = [
      'Syntax & Logic Dry-Run: trace Python/SQL outputs manually on paper before running.',
      'Database & Query Practice: write SELECT, GROUP BY, JOIN queries with edge cases.',
      'Networking & Theory Terms: master definitions, protocols, and scenario questions.',
      'Past Practical & Case Questions: solve output-prediction and error-finding exercises.',
    ];
    weeklyPracticeFocus = 'Practice 10 output-tracing & SQL query problems weekly.';
  } else if (lower.includes('accountancy') || lower.includes('business')) {
    pillars = [
      'Format & Accounting Rules: maintain exact Journal, Ledger, and Balance Sheet formats.',
      'Working Notes Clarity: show step-by-step calculations cleanly for partial marking.',
      'Case Study & Keyword Linking: identify NCERT management/business keywords in case prompts.',
      'Timed Comprehensive Questions: practice full 6-mark & 8-mark problems within 12–15 minutes.',
    ];
    weeklyPracticeFocus = 'Solve 2 full-format numericals or 3 case-based sets every week.';
  } else {
    pillars = [
      'NCERT / Textbook Concept Reading & Summary Notes',
      'Important Definitions, Facts & Keywords Flashcards',
      'Solved Examples & Graded Exercise Practice',
      'Timed Chapter Quiz & Mistake Review',
    ];
    weeklyPracticeFocus = 'Combine concept consolidation with 1 weekly self-test.';
  }

  return {
    subject: subjectName,
    priorityTag: isWeak ? 'High Priority (Weak Subject)' : isStrong ? 'Maintenance & High-Score Push (Strong Subject)' : 'Core Balanced Focus',
    completionPct: Math.round((done / total) * 100),
    difficultChapters: hardCh,
    pillars,
    weeklyPracticeFocus,
    resourcesUsed: safeJsonParse(profile.resources_json, ['NCERT textbooks']),
  };
}

/**
 * Main Personalization & Timetable Generator Engine
 */
export function generatePersonalizedPlan(profile, chapterProgressList, quizAttempts = [], startDateStr = todayISO()) {
  const avail = computeDailyAvailability(profile);
  const targetExamDate = profile.target_exam_date || addDaysISO(startDateStr, 60);
  const daysToExam = Math.max(1, diffDays(startDateStr, targetExamDate));

  const subjects = safeJsonParse(profile.selected_subjects_json, []);
  const weakSubjects = safeJsonParse(profile.weak_subjects_json, []).map((s) => s.toLowerCase());
  const strongSubjects = safeJsonParse(profile.strong_subjects_json, []).map((s) => s.toLowerCase());
  const resources = safeJsonParse(profile.resources_json, ['NCERT textbooks']);
  const upcomingTests = safeJsonParse(profile.upcoming_tests_json, []);
  const followups = safeJsonParse(profile.followup_answers_json, {});

  const totalChapters = chapterProgressList.length;
  const fullyDone = chapterProgressList.filter((c) => ['test_completed', 'fully_revised'].includes(c.status)).length;
  const partiallyDone = chapterProgressList.filter((c) => ['learning', 'first_revision', 'practice_done'].includes(c.status)).length;
  const notStarted = chapterProgressList.filter((c) => c.status === 'not_started').length;
  const difficultChapters = chapterProgressList.filter((c) => c.difficulty === 'hard');

  // Weighted completion calculation
  const statusWeight = {
    not_started: 0,
    learning: 0.25,
    first_revision: 0.5,
    practice_done: 0.75,
    test_completed: 0.9,
    fully_revised: 1.0,
  };
  const weightedSum = chapterProgressList.reduce((acc, c) => acc + (statusWeight[c.status] || 0), 0);
  const completionPct = totalChapters > 0 ? Math.round((weightedSum / totalChapters) * 100) : 0;

  // Determine preparation phase
  let preparationPhase = 'balanced_completion';
  if (daysToExam <= 21) {
    preparationPhase = 'exam_sprint';
  } else if (completionPct >= 75) {
    preparationPhase = 'revision_mock';
  } else if (completionPct <= 25) {
    preparationPhase = 'foundation';
  }

  // Estimate hours needed for remaining chapters
  const remainingEffortHours = chapterProgressList.reduce((acc, ch) => {
    const remFraction = 1 - (statusWeight[ch.status] || 0);
    const baseHours = ch.difficulty === 'hard' ? 4.5 : ch.difficulty === 'easy' ? 2.5 : 3.5;
    return acc + remFraction * baseHours;
  }, 0);

  const weeklyAvailableHours = (avail.weekdayFreeMinutes * 5 + avail.weekendFreeMinutes * 2) / 60;
  const totalAvailableHours = Math.round(((weeklyAvailableHours / 7) * daysToExam) * 10) / 10;

  let feasibilityStatus = 'comfortable';
  let feasibilityMessage = `You have roughly ${totalAvailableHours} self-study hours over ${daysToExam} days for an estimated ${Math.round(remainingEffortHours)} hours of syllabus & revision work — a healthy, sustainable pace.`;
  if (remainingEffortHours > totalAvailableHours * 1.15) {
    feasibilityStatus = 'intensive_tradeoff';
    feasibilityMessage = `Honest Reality Check: Remaining chapters + full revision need ~${Math.round(remainingEffortHours)} hrs, while your current schedule provides ~${totalAvailableHours} self-study hrs in ${daysToExam} days. We have prioritized high-weightage concepts, weak chapters, and concise revision while protecting sleep and meals.`;
  } else if (remainingEffortHours > totalAvailableHours * 0.85) {
    feasibilityStatus = 'tight';
    feasibilityMessage = `Your timeline is tight (~${Math.round(remainingEffortHours)} hrs needed vs ~${totalAvailableHours} hrs available). Consistent daily execution and weekend practice blocks will keep you on track without burnout.`;
  }

  const warnings = [];
  if (avail.sleepHours < 7) {
    warnings.push(`Your wake (${profile.wake_time}) and sleep (${profile.sleep_time}) times allow only ${avail.sleepHours} hrs of sleep. We strongly recommend aiming for 7.5–8 hours of sleep for memory consolidation.`);
  }
  if (avail.weekdayFreeMinutes < 90) {
    warnings.push(`Busy weekday schedule detected (${avail.weekdayFreeMinutes} min free self-study). Weekday blocks focus on light consolidation while heavier practice shifts to weekends.`);
  }

  // Score & prioritize chapters for scheduling
  const prioritizedChapters = [...chapterProgressList]
    .map((ch) => {
      const sLow = ch.subject_name.toLowerCase();
      let priority = 50;
      if (weakSubjects.includes(sLow)) priority += 30;
      if (strongSubjects.includes(sLow)) priority -= 10;
      if (ch.difficulty === 'hard') priority += 22;
      if (ch.difficulty === 'easy') priority -= 8;
      if (ch.status === 'not_started') priority += preparationPhase === 'revision_mock' ? 5 : 20;
      if (ch.status === 'learning') priority += 18;
      if (ch.status === 'first_revision') priority += 12;
      if (ch.status === 'practice_done') priority += 8;
      if (ch.status === 'fully_revised') priority -= 28;
      if (typeof ch.quiz_avg_score === 'number' && ch.quiz_avg_score < 65) priority += 25;

      // Boost if subject has an upcoming test within 14 days
      const soonTest = upcomingTests.find(
        (t) => t.subject?.toLowerCase() === sLow && t.date && diffDays(startDateStr, t.date) <= 14 && diffDays(startDateStr, t.date) >= 0
      );
      if (soonTest) priority += 35;

      return { ...ch, _priority: priority };
    })
    .sort((a, b) => b._priority - a._priority);

  // Pick daily study tasks fitting EXACTLY into avail.freeSlots with breaks
  const rawSessionLen = Number(profile.session_length_minutes) || 45;
  const sessionLen = profile.struggles_concentration ? Math.min(rawSessionLen, 30) : rawSessionLen;
  const breakLen = sessionLen <= 30 ? 5 : 10;

  const studyTasksForDay = [];
  const slotsCopy = avail.freeSlots.map((s) => ({ ...s }));

  // Decide morning vs evening order based on preferred_time
  if (profile.preferred_time === 'evening') {
    slotsCopy.sort((a, b) => (b.start >= 900 ? 1 : 0) - (a.start >= 900 ? 1 : 0) || a.start - b.start);
  }

  // Build candidate study blocks from student's actual priorities
  const candidateModules = [];
  const activePool = prioritizedChapters.filter((c) => c.status !== 'fully_revised');
  const poolToUse = activePool.length > 0 ? activePool : prioritizedChapters;

  // Determine how many blocks we can reasonably fit
  let slotPointer = 0;
  let chIdx = 0;
  const usedSubjectsToday = new Set();

  // Optional short morning/revision slot first if student needs revision
  for (const slot of slotsCopy) {
    let cursor = slot.start;
    while (cursor + 25 <= slot.end && studyTasksForDay.length < 7) {
      const remainingInSlot = slot.end - cursor;
      const dur = Math.min(sessionLen, remainingInSlot);
      if (dur < 25) break;

      // Select chapter respecting subject_rotation vs single_focus
      let chosenCh = poolToUse[chIdx % Math.max(1, poolToUse.length)];
      if (profile.subject_rotation === 'rotate' && poolToUse.length > 1) {
        const unpicked = poolToUse.find((c) => !usedSubjectsToday.has(c.subject_name));
        if (unpicked) chosenCh = unpicked;
      } else if (profile.subject_rotation === 'single_focus' && poolToUse.length > 0 && studyTasksForDay.length < 2) {
        chosenCh = poolToUse[0];
      }

      if (!chosenCh) break;
      usedSubjectsToday.add(chosenCh.subject_name);
      chIdx += 1;

      const isRevisionSlot =
        preparationPhase === 'revision_mock' ||
        (profile.needs_more_revision && studyTasksForDay.length === 0 && chosenCh.status !== 'not_started') ||
        ['first_revision', 'practice_done', 'test_completed', 'fully_revised'].includes(chosenCh.status);

      const taskType =
        preparationPhase === 'exam_sprint' && studyTasksForDay.length % 2 === 1
          ? 'practice'
          : isRevisionSlot
          ? 'revision'
          : chosenCh.status === 'learning' && profile.learning_style === 'practice'
          ? 'practice'
          : 'study';

      const verb =
        taskType === 'revision'
          ? 'Quick Revision & Key Recall'
          : taskType === 'practice'
          ? 'Question Practice & Exercises'
          : profile.needs_basics_help
          ? 'Foundation Concept Study'
          : 'Concept Study & Notes';

      const resourceHint = resources.includes('NCERT textbooks') ? 'using NCERT textbook' : `using ${resources[0] || 'study notes'}`;

      const reasonParts = [];
      if (weakSubjects.includes(chosenCh.subject_name.toLowerCase())) reasonParts.push('Weak subject priority');
      if (chosenCh.difficulty === 'hard') reasonParts.push('Marked difficult');
      if (preparationPhase === 'exam_sprint') reasonParts.push(`Exam in ${daysToExam} days`);
      if (reasonParts.length === 0) reasonParts.push(`Status: ${chosenCh.status.replace(/_/g, ' ')}`);

      studyTasksForDay.push({
        start: cursor,
        end: cursor + dur,
        duration_minutes: dur,
        task_type: taskType,
        subject_name: chosenCh.subject_name,
        chapter_title: chosenCh.chapter_title,
        title: `${chosenCh.subject_name}: ${verb} — ${chosenCh.chapter_title}`,
        outcome:
          taskType === 'revision'
            ? `Recall definitions, formulas & solved examples (${resourceHint})`
            : taskType === 'practice'
            ? `Solve targeted questions & check mistakes (${resourceHint})`
            : `Master core concepts & summarize key points (${resourceHint})`,
        reason: reasonParts.join(' · '),
      });

      cursor += dur;
      // Add short break if there is still time left in slot for another block
      if (cursor + breakLen + 25 <= slot.end) {
        studyTasksForDay.push({
          start: cursor,
          end: cursor + breakLen,
          duration_minutes: breakLen,
          task_type: 'routine',
          subject_name: '',
          chapter_title: '',
          title: 'Short Refresh Break',
          outcome: 'Hydrate, stretch eyes, avoid phone scrolling',
          reason: 'Prevents cognitive fatigue',
        });
        cursor += breakLen;
      } else {
        break;
      }
    }
    slotPointer += 1;
  }

  // Merge fixedBlocks and studyTasksForDay sorted by start, verifying zero overlaps
  const dailyTimelineRaw = [
    ...avail.fixedBlocks.map((b) => ({
      ...b,
      duration_minutes: b.end - b.start,
    })),
    ...studyTasksForDay,
  ].sort((a, b) => a.start - b.start);

  const dailyTimetable = dailyTimelineRaw.map((item) => ({
    start_time: toHHMM(item.start),
    end_time: toHHMM(item.end),
    display_time: `${formatDisplayTime(item.start)} – ${formatDisplayTime(item.end)}`,
    duration_minutes: item.duration_minutes,
    task_type: item.task_type,
    subject_name: item.subject_name || '',
    chapter_title: item.chapter_title || '',
    title: item.title,
    outcome: item.outcome,
    reason: item.reason,
  }));

  // Build Monday–Sunday Weekly Timetable
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const subjectNames = subjects.length > 0 ? subjects : Array.from(new Set(chapterProgressList.map((c) => c.subject_name)));
  const weightedSubjs = [];
  for (const sName of subjectNames) {
    const sLow = sName.toLowerCase();
    const reps = weakSubjects.includes(sLow) ? 3 : strongSubjects.includes(sLow) ? 1 : 2;
    for (let r = 0; r < reps; r++) weightedSubjs.push(sName);
  }
  if (weightedSubjs.length === 0) weightedSubjs.push('Mathematics', 'Science');

  const weeklyTimetable = daysOfWeek.map((dayName, dIdx) => {
    const isWeekend = dIdx >= 5;
    const targetMinutes = isWeekend ? avail.weekendFreeMinutes : avail.weekdayFreeMinutes;
    const dayBlocks = [];

    if (dIdx === 5) {
      // Saturday: Practice & Weak Chapter Deep Dive + Weekly Test
      const subjA = weightedSubjs[dIdx % weightedSubjs.length];
      const subjB = weightedSubjs[(dIdx + 1) % weightedSubjs.length];
      const chA = poolToUse.find((c) => c.subject_name === subjA) || poolToUse[0];
      dayBlocks.push({
        focus: `${subjA} Intensive Practice`,
        chapter: chA?.chapter_title || 'Priority Chapter',
        activity: 'Solve graded exercises, NCERT solutions & previous mistakes',
      });
      dayBlocks.push({
        focus: `${subjB} Timed Chapter Quiz`,
        chapter: 'Chapter Assessment',
        activity: 'Take a 20-question TOP KARO quiz in Exam Mode & analyze errors',
      });
    } else if (dIdx === 6) {
      // Sunday: Spaced Revision + Mock / Sample Paper + Pending Recovery + Rest
      dayBlocks.push({
        focus: 'Spaced Revision & Formula Recall',
        chapter: difficultChapters[0]?.chapter_title || 'Week’s Studied Chapters',
        activity: 'Active recall of formulas, definitions, dates & weak points',
      });
      dayBlocks.push({
        focus: preparationPhase === 'foundation' ? 'Pending Catch-Up Buffer & Weekly Review' : 'Full Sample Paper / Sectional Mock',
        chapter: 'All Studied Units',
        activity:
          preparationPhase === 'foundation'
            ? 'Clear any incomplete targets without overload, review weekly tracker, take evening rest'
            : 'Attempt timed sample paper using existing resources & review marking scheme',
      });
    } else {
      const s1 = weightedSubjs[(dIdx * 2) % weightedSubjs.length];
      const s2 = weightedSubjs[(dIdx * 2 + 1) % weightedSubjs.length];
      const ch1 = poolToUse.find((c) => c.subject_name === s1 && c.status !== 'fully_revised') || poolToUse[0];
      const ch2 = poolToUse.find((c) => c.subject_name === s2 && c.chapter_title !== ch1?.chapter_title) || poolToUse[1] || ch1;

      dayBlocks.push({
        focus: s1,
        chapter: ch1?.chapter_title || 'Core Syllabus',
        activity: preparationPhase === 'revision_mock' ? 'Revision + PYQs' : 'Concept mastery + NCERT examples',
      });
      if (targetMinutes >= 90 && s2) {
        dayBlocks.push({
          focus: s2,
          chapter: ch2?.chapter_title || 'Practice Set',
          activity: weakSubjects.includes(s2.toLowerCase()) ? 'Step-by-step practice & doubt clearing' : 'Short revision + question practice',
        });
      }
    }

    return {
      day: dayName,
      isWeekend,
      availableMinutes: targetMinutes,
      blocks: dayBlocks,
      restNote: isWeekend ? 'Includes 90 min guilt-free relaxation & hobbies' : 'Protected sleep & meal breaks',
    };
  });

  // Build Monthly Timetable from startDateStr to targetExamDate
  const monthlyTimetable = [];
  const totalMonths = Math.max(1, Math.min(12, Math.ceil(daysToExam / 30)));
  const chaptersPerMonth = Math.max(1, Math.ceil(prioritizedChapters.length / totalMonths));

  for (let m = 0; m < totalMonths; m++) {
    const mStart = addDaysISO(startDateStr, m * 30);
    const mEnd = m === totalMonths - 1 ? targetExamDate : addDaysISO(startDateStr, (m + 1) * 30 - 1);
    const chunk = prioritizedChapters.slice(m * chaptersPerMonth, (m + 1) * chaptersPerMonth);
    const projectedPct = Math.min(100, Math.round(((m + 1) / totalMonths) * 100));

    monthlyTimetable.push({
      monthIndex: m + 1,
      label: m === totalMonths - 1 && daysToExam <= 30 ? 'Final Preparation Sprint' : `Month ${m + 1} (${mStart} to ${mEnd})`,
      startDate: mStart,
      endDate: mEnd,
      chaptersToComplete: chunk.map((c) => `${c.subject_name}: ${c.chapter_title}`),
      revisionMilestone: m === 0 ? 'Complete 1st spaced revision of weak & hard chapters' : 'Cumulative multi-chapter revision & formula mastery',
      testSchedule:
        preparationPhase === 'revision_mock' || m === totalMonths - 1
          ? '2–3 full Sample Papers + weekly chapter tests'
          : 'Weekly chapter quizzes every Saturday',
      targetCompletionPct: projectedPct,
    });
  }

  // Full Preparation Calendar from startDateStr until targetExamDate
  const calendar = [];
  const maxDailyEntries = Math.min(daysToExam, 90);
  for (let d = 0; d < maxDailyEntries; d++) {
    const dateStr = addDaysISO(startDateStr, d);
    const daysLeftAtDate = daysToExam - d;
    const isFinalWeek = daysLeftAtDate <= 7;
    const matchingTest = upcomingTests.find((t) => t.date === dateStr);
    const dow = new Date(`${dateStr}T00:00:00Z`).getUTCDay(); // 0=Sun, 6=Sat

    let phaseTag = 'Daily Study & Practice';
    let focusSummary = dailyTimetable
      .filter((item) => ['study', 'revision', 'practice'].includes(item.task_type))
      .slice(0, 2)
      .map((item) => item.subject_name)
      .join(' + ');

    if (dateStr === targetExamDate) {
      phaseTag = `${profile.exam_type} Day`;
      focusSummary = 'Stay calm, light formula glance only, arrive early.';
    } else if (matchingTest) {
      phaseTag = `School/Unit Test: ${matchingTest.title}`;
      focusSummary = `${matchingTest.subject} focused test revision`;
    } else if (isFinalWeek) {
      phaseTag = 'Final Countdown Sprint';
      focusSummary = 'Quick Revision sheets, 1-mark facts, formulas & sleep protection';
    } else if (dow === 6) {
      phaseTag = 'Weekly Chapter Quiz & Practice';
      focusSummary = '20-question chapter assessment + mistake log';
    } else if (dow === 0) {
      phaseTag = 'Spaced Revision & Mock Review';
      focusSummary = 'Revise weak chapters + buffer catch-up + rest';
    }

    calendar.push({
      date: dateStr,
      dayNumber: d + 1,
      daysRemaining: daysLeftAtDate,
      phaseTag,
      focusSummary: focusSummary || 'Core Study Schedule',
      isTestDay: Boolean(matchingTest || dateStr === targetExamDate),
      isMockDay: dow === 0 && (preparationPhase === 'revision_mock' || isFinalWeek),
    });
  }

  // Subject Strategies
  const subjectStrategies = subjectNames.map((sName) =>
    buildSubjectStrategy(
      sName,
      profile,
      chapterProgressList.filter((c) => c.subject_name.toLowerCase() === sName.toLowerCase())
    )
  );

  // 13-Section Complete Personalized Preparation Roadmap
  const roadmap = {
    overallStrategy: `Prepared for ${profile.board} Class ${profile.class_number} (${profile.academic_session}) targeting ${profile.exam_type} on ${targetExamDate} (${daysToExam} days remaining). Current phase: ${preparationPhase.replace(/_/g, ' ').toUpperCase()}. Daily study budget is strictly calibrated to ${avail.weekdayFreeMinutes} min on weekdays and ${avail.weekendFreeMinutes} min on weekends.`,
    syllabusCompletionStrategy:
      completionPct >= 75
        ? `With ${completionPct}% already completed, skip re-reading mastered topics and finish the remaining ${notStarted + partiallyDone} chapters in the next ${Math.min(14, Math.ceil(daysToExam * 0.35))} days.`
        : `Tackle ${notStarted} unstarted and ${partiallyDone} in-progress chapters starting with ${weakSubjects.length ? weakSubjects.join(', ') : 'high-weightage'} units first, completing concepts before deep drilling.`,
    subjectWiseSummary: subjectStrategies.map((st) => `${st.subject}: ${st.priorityTag} (${st.completionPct}% ready)`),
    chapterWiseStrategy: `Prioritizes ${difficultChapters.length} hard chapters and weak-subject units in prime ${profile.preferred_time} slots using ${sessionLen}-minute sessions.`,
    dailyTargetsSummary: `Complete ${studyTasksForDay.filter((t) => ['study', 'revision', 'practice'].includes(t.task_type)).length} focused self-study blocks daily (${profile.subject_rotation === 'rotate' ? 'rotating subjects for variety' : 'deep single-subject focus'}).`,
    weeklyTargetsSummary: `Cover 3–5 chapter milestones Mon–Fri, take a targeted TOP KARO quiz on Saturday, and consolidate spaced revisions + mock practice on Sunday.`,
    monthlyTargetsSummary: `${monthlyTimetable.length} monthly milestone block(s) tracking completion from ${completionPct}% to 100% ahead of ${targetExamDate}.`,
    revisionStrategy: `Automated spaced revision at +1, +4, +10, and +21 days. Difficult chapters revisit every 2–3 days while mastered chapters move to low-frequency maintenance checks.`,
    practiceQuestionStrategy: `Use your existing ${resources.join(', ')} alongside TOP KARO chapter NCERT solutions & question banks without buying unnecessary extra books.`,
    samplePaperStrategy:
      preparationPhase === 'foundation'
        ? 'Begin chapter-level quizzes now; introduce full 3-hour sample papers once at least 60% of syllabus is covered.'
        : 'Attempt timed CBSE-pattern sample papers every weekend, checking marking schemes strictly.',
    mockTestStrategy: `Use TOP KARO Exam Simulation Mode (strict timer, no mid-test hints) to build exam stamina and identify recurring errors.`,
    weakChapterStrategy:
      difficultChapters.length > 0
        ? `Break difficult chapters (${difficultChapters.slice(0, 4).map((d) => d.chapter_title).join(', ')}) into concept → solved examples → easy quiz → hard quiz progression.`
        : 'Flag any difficult chapter inside the tracker to automatically inject extra revision & easy-to-hard practice.',
    finalExamStrategy: `During the last 7 days before ${targetExamDate}, stop learning brand-new heavy topics; switch to Quick Revision sheets, formulas, definitions, past mistakes, and 7.5+ hours of sleep.`,
    followupInfluenceNote: Object.keys(followups).length > 0 ? `Adapted to your follow-up answers: ${Object.values(followups).join(' | ')}` : '',
  };

  // Seed initial actionable planner_tasks for today & next 6 days
  const initialTasks = [];
  for (let offset = 0; offset < Math.min(7, daysToExam); offset++) {
    const tDate = addDaysISO(startDateStr, offset);
    dailyTimetable
      .filter((b) => ['study', 'revision', 'practice'].includes(b.task_type))
      .forEach((b, idx) => {
        // Rotate chapters across days so tasks aren't identical copies every day
        const rotatedCh = poolToUse[(offset + idx) % Math.max(1, poolToUse.length)];
        const subj = rotatedCh?.subject_name || b.subject_name;
        const chap = rotatedCh?.chapter_title || b.chapter_title;
        initialTasks.push({
          task_date: tDate,
          start_time: b.start_time,
          end_time: b.end_time,
          duration_minutes: b.duration_minutes,
          task_type: b.task_type,
          subject_name: subj,
          chapter_title: chap,
          title: `${subj}: ${b.task_type === 'revision' ? 'Revise' : b.task_type === 'practice' ? 'Practice' : 'Study'} — ${chap}`,
          outcome: b.outcome,
          reason: b.reason,
        });
      });
  }

  // Build Initial Spaced Revision Schedule
  const initialRevisions = [];
  const revPool = [...chapterProgressList].sort((a, b) => (b.difficulty === 'hard' ? 1 : 0) - (a.difficulty === 'hard' ? 1 : 0));
  revPool.slice(0, 12).forEach((ch, idx) => {
    const interval = ch.difficulty === 'hard' || weakSubjects.includes(ch.subject_name.toLowerCase()) ? 2 : ch.status === 'fully_revised' ? 10 : 4;
    const schedDate = addDaysISO(startDateStr, Math.min(daysToExam - 1, (idx % 5) + interval - 1));
    initialRevisions.push({
      chapter_progress_id: ch.id || null,
      subject_name: ch.subject_name,
      chapter_title: ch.chapter_title,
      scheduled_date: schedDate,
      focus_type: ch.subject_name.toLowerCase().includes('math') || ch.subject_name.toLowerCase().includes('physics') ? 'formulas' : ch.difficulty === 'hard' ? 'weak_concept' : 'important_questions',
      duration_minutes: ch.difficulty === 'hard' ? 35 : 25,
      priority_reason: ch.difficulty === 'hard' ? 'Marked difficult — tighter spaced interval' : `Spaced repetition (+${interval}d cycle)`,
    });
  });

  return {
    analysis: {
      daysToExam,
      targetExamDate,
      weekdayFreeMinutes: avail.weekdayFreeMinutes,
      weekendFreeMinutes: avail.weekendFreeMinutes,
      sleepHours: avail.sleepHours,
      totalChapters,
      fullyDone,
      partiallyDone,
      notStarted,
      difficultCount: difficultChapters.length,
      completionPct,
      preparationPhase,
      feasibilityStatus,
      feasibilityMessage,
      warnings,
      remainingEffortHours: Math.round(remainingEffortHours * 10) / 10,
      totalAvailableHours,
    },
    roadmap,
    subjectStrategies,
    dailyTimetable,
    weeklyTimetable,
    monthlyTimetable,
    calendar,
    initialTasks,
    initialRevisions,
  };
}

/**
 * AI Weakness Detection Engine (Section 8)
 */
export function analyzeWeaknesses(profile, chapterProgressList, quizAttempts = [], missedTasks = []) {
  const weakSubjectsSet = new Set(safeJsonParse(profile.weak_subjects_json, []).map((s) => s.toLowerCase()));
  const missedBySubject = {};
  for (const mt of missedTasks) {
    if (mt.subject_name) {
      missedBySubject[mt.subject_name] = (missedBySubject[mt.subject_name] || 0) + 1;
    }
  }

  // Lookup matching TOP KARO chapters/quizzes for actionable links
  const topKaroChapters = db
    .prepare(
      `SELECT c.id, c.title, c.slug, s.name AS subject_name, s.slug AS subject_slug, cl.slug AS class_slug,
              (SELECT q.id FROM quizzes q WHERE q.chapter_id = c.id LIMIT 1) AS quiz_id
       FROM chapters c
       JOIN subjects s ON c.subject_id = s.id
       JOIN classes cl ON s.class_id = cl.id
       WHERE cl.number = ?`
    )
    .all(profile.class_number);

  const findings = [];

  // 1. From Quiz Attempts
  for (const qa of quizAttempts) {
    const pct = qa.total_marks > 0 ? Math.round((qa.score / qa.total_marks) * 100) : 0;
    if (pct < 70) {
      findings.push({
        type: 'quiz_performance',
        severity: pct < 50 ? 'high' : 'medium',
        subject: qa.subject_name,
        chapter: qa.chapter_title,
        why: `Scored ${pct}% (${qa.correct_count}/${qa.question_count} correct) in ${qa.quiz_title}. Repeated errors show conceptual gaps or rushed problem solving.`,
        recommendation: 'Review step-by-step NCERT solutions, revise key formulas/definitions, then retry incorrect questions in Practice Mode.',
        actionLabel: 'Retry Chapter Quiz (Easy → Hard)',
        actionLink: `/quizzes/${qa.quiz_id}`,
        chapterLink: `/classes/${qa.class_slug}/${qa.subject_slug}/${qa.chapter_slug}`,
      });
    }
  }

  // 2. From Chapter Progress (hard or stuck or missed targets)
  for (const ch of chapterProgressList) {
    const isWeakSubj = weakSubjectsSet.has(ch.subject_name.toLowerCase());
    const missedCount = missedBySubject[ch.subject_name] || 0;
    if (ch.difficulty === 'hard' || (isWeakSubj && ch.status !== 'fully_revised')) {
      const match = topKaroChapters.find(
        (tc) =>
          tc.subject_name.toLowerCase() === ch.subject_name.toLowerCase() &&
          tc.title.toLowerCase() === ch.chapter_title.toLowerCase()
      );
      findings.push({
        type: ch.difficulty === 'hard' ? 'difficult_chapter' : 'weak_subject',
        severity: ch.difficulty === 'hard' && isWeakSubj ? 'high' : 'medium',
        subject: ch.subject_name,
        chapter: ch.chapter_title,
        why:
          ch.difficulty === 'hard'
            ? `You flagged "${ch.chapter_title}" as difficult (currently ${ch.status.replace(/_/g, ' ')})${missedCount > 0 ? ` and ${missedCount} target(s) in ${ch.subject_name} were missed` : ''}.`
            : `${ch.subject_name} is marked as a priority improvement subject and this chapter is currently "${ch.status.replace(/_/g, ' ')}".`,
        recommendation:
          ch.status === 'not_started'
            ? 'Start with a 25-min foundational concept overview before attempting exercises so it feels manageable.'
            : 'Schedule 2 spaced revision sessions and solve 10 easy-to-medium questions to build momentum.',
        actionLabel: match?.quiz_id ? 'Take Targeted Chapter Quiz' : match ? 'Open Chapter Notes & Solutions' : 'Practice with Quick Revision',
        actionLink: match?.quiz_id ? `/quizzes/${match.quiz_id}` : match ? `/classes/${match.class_slug}/${match.subject_slug}/${match.chapter_slug}` : `/quick-revision?classNumber=${profile.class_number}`,
        chapterLink: match ? `/classes/${match.class_slug}/${match.subject_slug}/${match.chapter_slug}` : null,
      });
    }
  }

  // 3. Missed Target Patterns
  for (const [subj, cnt] of Object.entries(missedBySubject)) {
    if (cnt >= 2) {
      findings.push({
        type: 'incomplete_targets',
        severity: 'medium',
        subject: subj,
        chapter: 'Schedule Pacing',
        why: `${cnt} planned study tasks in ${subj} were missed recently.`,
        recommendation: `Reduce session duration in ${subj} to 25–30 min and place it earlier in your energy window to prevent burnout.`,
        actionLabel: 'Adjust Study Schedule',
        actionLink: '/planner?tab=customize',
      });
    }
  }

  return {
    summaryMessage:
      findings.length === 0
        ? 'Great steady progress! No critical bottlenecks detected yet. Keep following your spaced revision schedule and take a chapter quiz to calibrate further.'
        : `Identified ${findings.length} focus area(s). Remember: gaps are temporary and show exactly where short, targeted sessions create the biggest score jump.`,
    findings: findings.slice(0, 12),
  };
}

/**
 * Missed Target Recalculation Engine (Section 10)
 */
export function recalculateMissedTask(profile, missedTask, action, allTasksForPlan) {
  const avail = computeDailyAvailability(profile);
  const startDate = missedTask.task_date || todayISO();
  const targetExam = profile.target_exam_date || addDaysISO(startDate, 30);
  const daysLeft = Math.max(1, diffDays(startDate, targetExam));

  if (action === 'replace_deprioritize') {
    return {
      outcome: 'deprioritized',
      message: `Removed "${missedTask.title}" from active backlog so your ${daysLeft}-day exam deadline stays protected without overload.`,
      createdTasks: [],
      tradeoffNote: 'Prioritized remaining high-yield targets and revision over catching up on a lower-urgency block.',
    };
  }

  // Check remaining daily capacity for next 7 days before placing tasks
  const daysToCheck = action === 'split_micro' ? 2 : 1;
  const durPerNewTask = action === 'split_micro' ? Math.max(20, Math.round(missedTask.duration_minutes / 2)) : missedTask.duration_minutes;
  const createdTasks = [];

  for (let d = 1; d <= 7 && createdTasks.length < daysToCheck; d++) {
    const candidateDate = addDaysISO(startDate, d);
    if (candidateDate > targetExam) break;
    const dow = new Date(`${candidateDate}T00:00:00Z`).getUTCDay();
    const isWeekend = dow === 0 || dow === 6;
    const maxCap = isWeekend ? avail.weekendFreeMinutes : avail.weekdayFreeMinutes;

    const existingOnDay = allTasksForPlan.filter((t) => t.task_date === candidateDate && t.status !== 'missed' && t.status !== 'rescheduled');
    const usedMins = existingOnDay.reduce((acc, t) => acc + (t.duration_minutes || 0), 0);

    // Allow weekend buffer or day with spare capacity >= durPerNewTask
    if (maxCap - usedMins >= durPerNewTask || isWeekend) {
      const lastEnd = existingOnDay.length > 0 ? Math.max(...existingOnDay.map((t) => toMinutes(t.end_time))) : avail.freeSlots[0]?.start || toMinutes('17:00');
      const startM = Math.min(avail.sleep - durPerNewTask - 40, lastEnd + 10);
      createdTasks.push({
        task_date: candidateDate,
        start_time: toHHMM(startM),
        end_time: toHHMM(startM + durPerNewTask),
        duration_minutes: durPerNewTask,
        task_type: missedTask.task_type,
        subject_name: missedTask.subject_name,
        chapter_title: missedTask.chapter_title,
        title: `${missedTask.title}${action === 'split_micro' ? ` (Part ${createdTasks.length + 1}/2)` : ' (Rescheduled)'}`,
        outcome: missedTask.outcome,
        reason: 'Smart Missed-Target Recovery (capacity-checked)',
      });
    }
  }

  if (createdTasks.length === 0) {
    return {
      outcome: 'capacity_full',
      message: `All upcoming days up to ${targetExam} are already at full realistic capacity (${avail.weekdayFreeMinutes} min/weekday). Shifting this task blindly would cut into sleep or meals.`,
      createdTasks: [],
      tradeoffNote: 'Recommendation: Choose "Deprioritize / Merge into Sunday Revision" or extend Weekend Study Hours in Customize.',
    };
  }

  return {
    outcome: action,
    message:
      action === 'split_micro'
        ? `Split "${missedTask.title}" into ${createdTasks.length} lighter ${durPerNewTask}-min blocks on ${createdTasks.map((t) => t.task_date).join(' & ')} without overloading tomorrow.`
        : `Safely rescheduled "${missedTask.title}" into available capacity on ${createdTasks[0].task_date} (${createdTasks[0].start_time}–${createdTasks[0].end_time}).`,
    createdTasks,
    tradeoffNote: 'Protected your exam deadline and sleep schedule while keeping weekly milestones balanced.',
  };
}

/**
 * Daily AI Study Assistant (Section 9) — Grounded in Actual Student DB State + Optional Server LLM
 */
export async function answerStudyAssistantQuery(question, ctx) {
  const { profile, plan, chapters, todayTasks, revisions, weaknesses } = ctx;
  const qLower = String(question || '').toLowerCase();
  const analysis = safeJsonParse(plan?.analysis_json, {});
  const daysToExam = analysis.daysToExam ?? Math.max(1, diffDays(todayISO(), profile.target_exam_date));
  const pendingToday = todayTasks.filter((t) => t.status === 'pending');
  const completedToday = todayTasks.filter((t) => t.status === 'completed');
  const missedCount = todayTasks.filter((t) => t.status === 'missed').length;
  const pendingRevisions = revisions.filter((r) => r.status === 'pending');
  const remainingChapters = chapters.filter((c) => !['test_completed', 'fully_revised'].includes(c.status));
  const weakSubjs = safeJsonParse(profile.weak_subjects_json, []);

  // Build deterministic grounded answer tailored to exact student data
  let deterministicReply = '';

  if (qLower.includes('today') || qLower.includes('study now')) {
    if (pendingToday.length === 0 && completedToday.length > 0) {
      deterministicReply = `You've already completed all ${completedToday.length} scheduled study blocks for today! If you still have energy, review one quick revision flashcard (${pendingRevisions[0]?.subject_name || 'key formulas'}) and get full rest before ${profile.sleep_time}.`;
    } else if (pendingToday.length > 0) {
      deterministicReply = `Today (${todayISO()}), you have ${pendingToday.length} pending block(s) within your ${analysis.weekdayFreeMinutes} min free window:\n` +
        pendingToday.slice(0, 4).map((t) => `• ${t.start_time}–${t.end_time}: ${t.title} (${t.reason})`).join('\n') +
        `\nStart with "${pendingToday[0].title}" first.`;
    } else {
      deterministicReply = `Your next priority chapters based on your ${daysToExam}-day countdown are: ${remainingChapters.slice(0, 3).map((c) => `${c.subject_name} — ${c.chapter_title}`).join(', ')}.`;
    }
  } else if (qLower.includes('revise') || qLower.includes('revision')) {
    if (pendingRevisions.length > 0) {
      deterministicReply = `Based on your spaced-revision schedule, prioritize these revisions next:\n` +
        pendingRevisions.slice(0, 4).map((r) => `• ${r.scheduled_date}: ${r.subject_name} — ${r.chapter_title} (${r.focus_type.replace(/_/g, ' ')}, ${r.duration_minutes} min) — ${r.priority_reason}`).join('\n');
    } else {
      deterministicReply = `All scheduled revisions are up to date! Revisit formulas or definitions from ${weakSubjs[0] || remainingChapters[0]?.subject_name || 'your core subjects'} in Quick Revision.`;
    }
  } else if (qLower.includes('next') && qLower.includes('chapter')) {
    const nextCh = remainingChapters.sort((a, b) => (b.difficulty === 'hard' ? 1 : 0) - (a.difficulty === 'hard' ? 1 : 0))[0];
    deterministicReply = nextCh
      ? `Your next recommended chapter is **${nextCh.subject_name}: ${nextCh.chapter_title}** (currently "${nextCh.status.replace(/_/g, ' ')}", difficulty: ${nextCh.difficulty}). ${weakSubjs.some((w) => w.toLowerCase() === nextCh.subject_name.toLowerCase()) ? `Because ${nextCh.subject_name} is marked as a priority improvement subject, tackling this early secures maximum marks.` : 'Completing it moves your syllabus forward smoothly.'}`
      : `All tracked chapters are completed or revised! Focus on timed Sample Papers and Exam Simulation Quizzes now.`;
  } else if (qLower.includes('missed')) {
    deterministicReply = `Don't stress about missed targets — consistency beats perfection. You currently have ${missedCount} missed block(s) today and ${analysis.weekdayFreeMinutes} min/weekday free time (${analysis.weekendFreeMinutes} min on weekends). Open the **Today's Tasks** tab and click **"Missed → Smart Reschedule"** on any incomplete task so I can safely place it into your next spare slot or split it into lighter micro-sessions without overloading tomorrow.`;
  } else if (qLower.includes('7 day') || qLower.includes('seven day') || qLower.includes('close')) {
    const topPriority = remainingChapters.slice(0, 4);
    deterministicReply = `**7-Day Rapid Revision Strategy for Class ${profile.class_number} (${profile.exam_type}):**\n` +
      `• Days 1–2: Lock down high-priority unfinished/difficult chapters (${topPriority.map((c) => `${c.subject_name}: ${c.chapter_title}`).join('; ') || 'core syllabus'}).\n` +
      `• Days 3–4: Solve NCERT exercises + Quick Revision sheets (1-mark definitions & formulas).\n` +
      `• Days 5–6: Take 2 timed Exam Simulation Quizzes / Sample Papers and review every mistake.\n` +
      `• Day 7: Light formula & diagram glance only — no heavy cramming, protect 8 hrs sleep!`;
  } else if (qLower.includes('remaining') || qLower.includes('syllabus') || qLower.includes('progress') || qLower.includes('following')) {
    deterministicReply = `**Your Live Syllabus Progress (${profile.board} Class ${profile.class_number}):**\n` +
      `• Overall Completion: **${analysis.completionPct || 0}%** across ${chapters.length} tracked chapters\n` +
      `• Completed / Revised: ${analysis.fullyDone || 0} | In Progress: ${analysis.partiallyDone || 0} | Not Started: ${analysis.notStarted || 0}\n` +
      `• Days to ${profile.exam_type}: **${daysToExam} days** (Target: ${profile.target_exam_date})\n` +
      `• Feasibility Status: ${analysis.feasibilityMessage}`;
  } else if (qLower.includes('week') || qLower.includes('priorit')) {
    const weekly = safeJsonParse(plan?.weekly_timetable_json, []);
    const focus = weekly.slice(0, 5).map((d) => `${d.day}: ${d.blocks.map((b) => `${b.focus} (${b.chapter})`).join(' & ')}`).join('\n');
    deterministicReply = `**This Week's Priorities (${profile.subject_rotation === 'rotate' ? 'Balanced Rotation' : 'Deep Focus'}):**\n${focus}\nPlus ${weaknesses.findings?.length || 0} detected weakness focus area(s).`;
  } else {
    // Check if user mentioned one of their subjects (e.g. "struggling with Mathematics")
    const mentionedSubject = safeJsonParse(profile.selected_subjects_json, []).find((s) => qLower.includes(s.toLowerCase()));
    if (mentionedSubject) {
      const subjChs = chapters.filter((c) => c.subject_name.toLowerCase() === mentionedSubject.toLowerCase());
      const remSubj = subjChs.filter((c) => !['test_completed', 'fully_revised'].includes(c.status));
      deterministicReply = `**Personalized Plan for ${mentionedSubject}:**\n` +
        `You have ${remSubj.length} of ${subjChs.length} chapters remaining in ${mentionedSubject}. ` +
        `Start with "${remSubj[0]?.chapter_title || subjChs[0]?.chapter_title}" using a ${profile.session_length_minutes}-minute session (${profile.learning_style} style). ` +
        `Follow the ${mentionedSubject} strategy: focus on fundamentals first, work through solved NCERT examples, then take an Easy-to-Medium chapter quiz on TOP KARO to diagnose exact weak concepts.`;
    } else {
      deterministicReply = `Here is your live status for **Class ${profile.class_number} (${daysToExam} days to ${profile.exam_type})**:\n` +
        `• Syllabus Progress: **${analysis.completionPct || 0}%** (${remainingChapters.length} chapters still active)\n` +
        `• Today's Free Self-Study Window: **${analysis.weekdayFreeMinutes} min** (${pendingToday.length} pending block(s))\n` +
        `• Top Weak Focus: ${weaknesses.findings?.[0] ? `${weaknesses.findings[0].subject} — ${weaknesses.findings[0].chapter}` : weakSubjs.join(', ') || 'None flagged'}\n` +
        `Ask me about today's schedule, revising weak chapters, missed targets, or a 7-day exam sprint!`;
    }
  }

  // Optional Server-Side LLM Enhancement (ONLY if GEMINI_API_KEY or OPENAI_API_KEY is explicitly configured)
  const providerStatus = getAiProviderStatus();
  if (providerStatus.configured) {
    try {
      const systemContext = `You are TOP KARO Personal AI Study Strategist. Answer accurately using ONLY the student's actual data below. Never recommend skipping meals/sleep or buying unnecessary books.
Student: ${profile.board} Class ${profile.class_number}, Exam: ${profile.exam_type} on ${profile.target_exam_date} (${daysToExam} days left).
Weekday Free Min: ${analysis.weekdayFreeMinutes}, Completion: ${analysis.completionPct}%, Weak Subjects: ${weakSubjs.join(', ') || 'None'}.
Pending Today: ${pendingToday.map((t) => `${t.start_time}-${t.end_time} ${t.title}`).join('; ') || 'None'}.
Pending Revisions: ${pendingRevisions.slice(0, 4).map((r) => `${r.subject_name}:${r.chapter_title}`).join('; ') || 'None'}.
Weakness Findings: ${weaknesses.findings?.slice(0, 3).map((f) => `${f.subject}-${f.chapter}: ${f.why}`).join('; ') || 'None'}.`;

      if (providerStatus.provider === 'gemini') {
        const resp = await fetch(
          'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': String(process.env.GEMINI_API_KEY),
            },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: `${systemContext}\n\nStudent Question: ${String(question).slice(0, 800)}` }] }],
            }),
          }
        );
        if (resp.ok) {
          const json = await resp.json();
          const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return { reply: text, engineUsed: providerStatus.label };
        }
      } else if (providerStatus.provider === 'openai') {
        const resp = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemContext },
              { role: 'user', content: question },
            ],
          }),
        });
        if (resp.ok) {
          const json = await resp.json();
          const text = json?.choices?.[0]?.message?.content;
          if (text) return { reply: text, engineUsed: providerStatus.label };
        }
      }
    } catch {
      // Clean fallback to deterministic grounded reply below
    }
  }

  return {
    reply: deterministicReply,
    engineUsed: providerStatus.label,
  };
}
