/* تقويم المحتوى — منطق نقي: توزيع المنشورات على أيام الشهر. */

export const ARABIC_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

export const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

/** أيام الأسبوع المقترحة حسب عدد المنشورات في الأسبوع. */
export const SLOTS = {
  1: [2],
  2: [1, 4],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
};

/** بنك أفكار: لكل محور شائع، عناوين منشورات جاهزة تتلف على المنشورات. */
export const IDEA_BANK = {
  'تعليمي': [
    '٣ أخطاء شائعة في {المحور} وإزاي تتجنبها',
    'شرح {المحور} في دقيقة واحدة',
    'خطوات عملية تبدأ بيها في {المحور} النهارده',
    'مصطلحات {المحور} اللي لازم تعرفها',
    'قبل وبعد: مثال حقيقي من {المحور}',
  ],
  'خلف الكواليس': [
    'يوم في شغلنا: إزاي بنجهز {المحور}',
    'أدوات بنستخدمها كل يوم في {المحور}',
    'غلطة عملناها في {المحور} واتعلمنا منها',
    'مين وراء {المحور}؟ تعرّف على الفريق',
  ],
  'عرض خدمة': [
    'خدمة {المحور}: لمين ومناسبة لإيه',
    'إيه اللي بتاخده لما تشتغل معانا في {المحور}',
    'سؤال وجواب عن {المحور}',
    'عرض هذا الشهر: {المحور}',
  ],
  'أسئلة متكررة': [
    'أكتر سؤال بيتكرر عن {المحور}',
    'الفرق بين {المحور} وبدائله',
    'أسئلة العملاء عن {المحور} — الجزء الأول',
    'إمتى تحتاج {المحور} فعلًا؟',
  ],
  'عام': [
    'فكرة سريعة عن {المحور}',
    'ليه {المحور} مهم دلوقتي؟',
    'تجربة عميل في {المحور}',
    '٣ نصائح في {المحور}',
  ],
};

/** اختار فكرة مناسبة لمحور معيّن (بيدور على كلمة مفتاحية جوه اسم المحور). */
export function suggestIdea(pillar, index = 0) {
  const name = String(pillar || 'عام').trim() || 'عام';
  const key = Object.keys(IDEA_BANK).find((k) => name.includes(k));
  const bank = IDEA_BANK[key || 'عام'];
  const template = bank[index % bank.length];
  return template.replaceAll('{المحور}', name);
}

export function daysInMonth(year, month) {
  return new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
}

export function firstWeekday(year, month) {
  return new Date(Date.UTC(Number(year), Number(month) - 1, 1)).getUTCDay();
}

export function pickSlots(perWeek) {
  const count = Math.min(Math.max(Math.trunc(Number(perWeek) || 3), 1), 7);
  return SLOTS[count];
}

export function splitList(text) {
  return String(text ?? '')
    .split(/[,،\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function buildCalendar({ year, month, pillars = [], platforms = [], perWeek = 3 }) {
  const total = daysInMonth(year, month);
  const slots = new Set(pickSlots(perWeek));
  const pillarList = pillars.length ? pillars : ['محتوى عام'];
  const platformList = platforms.length ? platforms : ['عام'];
  const offset = firstWeekday(year, month);

  const posts = [];
  for (let day = 1; day <= total; day += 1) {
    const weekday = (offset + day - 1) % 7;
    if (!slots.has(weekday)) continue;
    const index = posts.length;
    posts.push({
      day,
      weekday,
      weekdayName: WEEKDAYS[weekday],
      platform: platformList[index % platformList.length],
      pillar: pillarList[index % pillarList.length],
      title: suggestIdea(pillarList[index % pillarList.length], Math.floor(index / pillarList.length)),
    });
  }

  return {
    year: Number(year),
    month: Number(month),
    monthName: ARABIC_MONTHS[Number(month) - 1] || '',
    days: total,
    posts,
  };
}

export function postsPerWeekday(calendar) {
  const counts = new Array(7).fill(0);
  for (const post of calendar.posts) counts[post.weekday] += 1;
  return counts;
}

export function toMarkdown(calendar, { title } = {}) {
  const heading = title || `تقويم محتوى ${calendar.monthName} ${calendar.year}`;
  const lines = [`# ${heading}`, ''];
  for (const post of calendar.posts) {
    lines.push(`- **${post.day} ${calendar.monthName} (${post.weekdayName})** — ${post.platform} · ${post.pillar} — ${post.title}`);
  }
  return `${lines.join('\n')}\n`;
}

export function toCsv(calendar) {
  const rows = [['التاريخ', 'اليوم', 'المنصة', 'المحور', 'العنوان']];
  for (const post of calendar.posts) {
    rows.push([
      `${calendar.year}-${String(calendar.month).padStart(2, '0')}-${String(post.day).padStart(2, '0')}`,
      post.weekdayName,
      post.platform,
      post.pillar,
      post.title || '',
    ]);
  }
  // BOM في الأول عشان Excel يقرا العربي صح
  return `\ufeff${rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')}`;
}

export function validateInput({ year, month, perWeek }) {
  const problems = [];
  const y = Number(year);
  const m = Number(month);
  const p = Number(perWeek);
  if (!Number.isInteger(y) || y < 2000 || y > 2100) problems.push('السنة لازم تكون بين ٢٠٠٠ و٢١٠٠');
  if (!Number.isInteger(m) || m < 1 || m > 12) problems.push('الشهر لازم يكون من ١ لـ١٢');
  if (!Number.isFinite(p) || p < 1 || p > 7) problems.push('عدد المنشورات في الأسبوع من ١ لـ٧');
  return problems;
}

export function monthGrid(year, month) {
  const total = daysInMonth(year, month);
  const offset = firstWeekday(year, month);
  const cells = [];
  for (let i = 0; i < offset; i += 1) cells.push(null);
  for (let day = 1; day <= total; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
