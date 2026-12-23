import {
  ARABIC_MONTHS,
  buildCalendar,
  monthGrid,
  splitList,
  toCsv,
  toMarkdown,
  validateInput,
  WEEKDAYS,
} from './calendar.js';

const $ = (id) => document.getElementById(id);

for (const [index, name] of ARABIC_MONTHS.entries()) {
  const option = document.createElement('option');
  option.value = String(index + 1);
  option.textContent = name;
  $('month').append(option);
}

const now = new Date();
$('month').value = String(now.getMonth() + 1);
$('year').value = String(now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear());

function currentInput() {
  return {
    year: Number($('year').value),
    month: Number($('month').value),
    perWeek: Number($('per-week').value),
    platforms: splitList($('platforms').value),
    pillars: splitList($('pillars').value),
  };
}

function render() {
  const input = currentInput();
  const errorBox = $('error');
  const problems = validateInput(input);

  if (problems.length) {
    errorBox.hidden = false;
    errorBox.textContent = problems.join(' · ');
    return;
  }
  errorBox.hidden = true;
  errorBox.textContent = '';

  const calendar = buildCalendar(input);
  $('title').textContent = `تقويم ${calendar.monthName} ${calendar.year}`;

  const grid = $('grid');
  grid.textContent = '';

  for (const day of WEEKDAYS) {
    const head = document.createElement('div');
    head.className = 'dow';
    head.textContent = day;
    grid.append(head);
  }

  const byDay = new Map();
  for (const post of calendar.posts) {
    if (!byDay.has(post.day)) byDay.set(post.day, []);
    byDay.get(post.day).push(post);
  }

  for (const cell of monthGrid(calendar.year, calendar.month)) {
    const box = document.createElement('div');
    box.className = cell === null ? 'cell empty' : 'cell';
    if (cell !== null) {
      const day = document.createElement('div');
      day.className = 'day';
      day.textContent = String(cell);
      box.append(day);
      for (const post of byDay.get(cell) || []) {
        const chip = document.createElement('div');
        chip.className = 'post';
        chip.textContent = `${post.platform} · ${post.pillar}`;
        chip.title = post.title;
        box.append(chip);
      }
    }
    grid.append(box);
  }

  $('meta').textContent =
    `${calendar.posts.length} منشور في ${calendar.days} يوم · ${input.platforms.length || 1} منصة · ${input.pillars.length || 1} محور`;
}

for (const id of ['month', 'year', 'per-week', 'platforms', 'pillars']) {
  $(id).addEventListener('input', render);
  $(id).addEventListener('change', render);
}

function download(text, name, type) {
  const blob = new Blob([text], { type });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

$('csv').addEventListener('click', () => {
  const input = currentInput();
  const calendar = buildCalendar(input);
  download(toCsv(calendar), `content-${calendar.year}-${String(calendar.month).padStart(2, '0')}.csv`, 'text/csv;charset=utf-8');
});

$('md').addEventListener('click', () => {
  const input = currentInput();
  const calendar = buildCalendar(input);
  download(toMarkdown(calendar), `content-${calendar.year}-${String(calendar.month).padStart(2, '0')}.md`, 'text/markdown;charset=utf-8');
});

render();
