const OFFLINE_KEY = 'topkaro_offline_chapters_v1';

export function getOfflineChapters() {
  try {
    return JSON.parse(localStorage.getItem(OFFLINE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function isChapterSavedOffline(chapterId) {
  return getOfflineChapters().some((c) => Number(c.id) === Number(chapterId));
}

export function saveChapterOffline(payload) {
  if (!payload?.chapter?.id) return false;
  try {
    const existing = getOfflineChapters().filter((c) => Number(c.id) !== Number(payload.chapter.id));
    const entry = {
      id: payload.chapter.id,
      classSlug: payload.classInfo.slug,
      subjectSlug: payload.subject.slug,
      chapterSlug: payload.chapter.slug,
      title: payload.chapter.title,
      className: payload.classInfo.name,
      subjectName: payload.subject.name,
      savedAt: new Date().toISOString(),
      payload,
    };
    const next = [entry, ...existing].slice(0, 35);
    localStorage.setItem(OFFLINE_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function removeOfflineChapter(chapterId) {
  const next = getOfflineChapters().filter((c) => Number(c.id) !== Number(chapterId));
  localStorage.setItem(OFFLINE_KEY, JSON.stringify(next));
}

export function getOfflineChapterByPath(classSlug, subjectSlug, chapterSlug) {
  const hit = getOfflineChapters().find(
    (c) => c.classSlug === classSlug && c.subjectSlug === subjectSlug && c.chapterSlug === chapterSlug
  );
  return hit?.payload || null;
}
