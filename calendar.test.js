import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildCalendar,
  daysInMonth,
  firstWeekday,
  monthGrid,
  pickSlots,
  postsPerWeekday,
  splitList,
  suggestIdea,
  toCsv,
  toMarkdown,
  validateInput,
} from './calendar.js';

test('عدد أيام الشهور', () => {
  assert.equal(daysInMonth(2026, 1), 31);
  assert.equal(daysInMonth(2026, 2), 28);
  assert.equal(daysInMonth(2024, 2), 29);
  assert.equal(daysInMonth(2026, 4), 30);
});

test('أول يوم في الشهر', () => {
  assert.equal(firstWeekday(2026, 12), 2);
  assert.equal(firstWeekday(2000, 1), 6);
});

test('أيام النشر المقترحة', () => {
  assert.deepEqual(pickSlots(3), [0, 2, 4]);
  assert.deepEqual(pickSlots(1), [2]);
  assert.deepEqual(pickSlots(0), [0, 2, 4], 'صفر بيرجع للافتراضي ٣');
  assert.deepEqual(pickSlots(9), [0, 1, 2, 3, 4, 5, 6]);
});

test('تقويم ٣ منشورات في الأسبوع لشهر ٣١ يوم', () => {
  const calendar = buildCalendar({ year: 2026, month: 1, perWeek: 3 });
  assert.equal(calendar.days, 31);
  assert.equal(calendar.posts.length, 13);
  assert.ok(calendar.posts.every((post) => [0, 2, 4].includes(post.weekday)));
});

test('تقويم شهر ٣٠ يوم بـ٢ منشور في الأسبوع', () => {
  const calendar = buildCalendar({ year: 2026, month: 4, perWeek: 2 });
  assert.equal(calendar.posts.length, 9);
  assert.ok(calendar.posts.every((post) => [1, 4].includes(post.weekday)));
});

test('المحاور بتتوزع بالتبادل', () => {
  const calendar = buildCalendar({ year: 2026, month: 1, perWeek: 3, pillars: ['تعليم', 'ترفيه', 'بيع'] });
  assert.deepEqual(calendar.posts.slice(0, 4).map((p) => p.pillar), ['تعليم', 'ترفيه', 'بيع', 'تعليم']);
});

test('المنصات بتتوزع بالتبادل', () => {
  const calendar = buildCalendar({ year: 2026, month: 1, perWeek: 3, platforms: ['إنستجرام', 'لينكدإن'] });
  assert.deepEqual(calendar.posts.slice(0, 4).map((p) => p.platform), ['إنستجرام', 'لينكدإن', 'إنستجرام', 'لينكدإن']);
});

test('لو مفيش محاور أو منصات بيستخدم بدائل', () => {
  const calendar = buildCalendar({ year: 2026, month: 1, perWeek: 3 });
  assert.equal(calendar.posts[0].pillar, 'محتوى عام');
  assert.equal(calendar.posts[0].platform, 'عام');
});

test('عدد المنشورات لكل يوم أسبوع', () => {
  const calendar = buildCalendar({ year: 2026, month: 1, perWeek: 3 });
  const counts = postsPerWeekday(calendar);
  assert.equal(counts.reduce((a, b) => a + b, 0), calendar.posts.length);
  assert.equal(counts[1], 0);
});

test('شبكة الشهر بتكمل صفوف', () => {
  const grid = monthGrid(2026, 12);
  assert.equal(grid.length % 7, 0);
  assert.equal(grid.filter((cell) => cell !== null).length, 31);
});

test('Markdown فيه كل المنشورات', () => {
  const calendar = buildCalendar({ year: 2026, month: 12, perWeek: 2, platforms: ['إنستجرام'], pillars: ['تعليم'] });
  const markdown = toMarkdown(calendar, { title: 'ديسمبر' });
  assert.ok(markdown.startsWith('# ديسمبر'));
  assert.equal((markdown.match(/^- /gm) || []).length, calendar.posts.length);
});

test('CSV فيه رأس وصفوف', () => {
  const calendar = buildCalendar({ year: 2026, month: 12, perWeek: 2 });
  const lines = toCsv(calendar).split('\n');
  assert.equal(lines.length, calendar.posts.length + 1);
  assert.ok(lines[0].includes('"التاريخ"'));
  assert.ok(lines[1].startsWith('"2026-12-'));
});

test('splitList بيقسم على الفاصلة العربية', () => {
  assert.deepEqual(splitList('تعليم، ترفيه, بيع'), ['تعليم', 'ترفيه', 'بيع']);
});

test('validateInput بيرفض الغلط ويقبل الصح', () => {
  assert.ok(validateInput({ year: 1990, month: 1, perWeek: 3 }).length > 0);
  assert.ok(validateInput({ year: 2026, month: 13, perWeek: 3 }).length > 0);
  assert.ok(validateInput({ year: 2026, month: 1, perWeek: 0 }).length > 0);
  assert.deepEqual(validateInput({ year: 2026, month: 1, perWeek: 3 }), []);
});

test('كل منشور ليه فكرة مقترحة، والأفكار بتتلف', () => {
  const calendar = buildCalendar({
    year: 2026,
    month: 1,
    perWeek: 3,
    pillars: ['تعليمي', 'عرض خدمة'],
    platforms: ['لينكدإن'],
  });
  assert.ok(calendar.posts.every((post) => post.title && post.title.length > 5));
  const titles = calendar.posts.slice(0, 4).map((post) => post.title);
  assert.equal(new Set(titles).size, 4, 'الأفكار مش بتتكرر في أول ٤ منشورات');
  assert.match(calendar.posts[0].title, /تعليمي/);
});

test('اقتراح فكرة لمحور مش معروف بيرجع لفكرة عامة', () => {
  assert.match(suggestIdea('تسويق', 0), /تسويق/);
  assert.ok(suggestIdea('', 1).length > 3);
});

test('CSV بيبدأ بـ BOM عشان Excel', () => {
  const csv = toCsv(buildCalendar({ year: 2026, month: 1, perWeek: 1 }));
  assert.equal(csv.charCodeAt(0), 0xfeff);
});

test('Markdown فيه عنوان الفكرة', () => {
  const md = toMarkdown(buildCalendar({ year: 2026, month: 1, perWeek: 1, pillars: ['تعليمي'] }));
  assert.match(md, /تعليمي/);
  assert.ok(md.split('\n').filter((l) => l.startsWith('- **')).length > 0);
});
