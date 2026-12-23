# Mo Tech Content Calendar

Generate a full month of content: days, platforms and pillars distributed, exported as CSV or Markdown.

**[Live demo](https://motechacademyeg.github.io/motech-content-calendar/)** — or download the repo and open `index.html`.

---

## The problem

"What am I posting this month?" stops everyone who creates content. The usual fix is a spreadsheet rebuilt every month,
or a paid template. The bigger problem is the distribution: five posts in one day, then a dead week.

This tool spreads the month's posts across fixed weekdays (three a week, for example) and rotates platforms and pillars,
so the whole month comes out balanced in a second.

## What it does

- **Month and year**, and posts per week (1 to 5).
- **Fixed weekdays**: three posts = Sunday/Tuesday/Thursday, and so on.
- **Rotation**: platforms and pillars cycle through the posts.
- **Calendar grid** like a real month, with each post on its day.
- **A suggested idea per post**: an idea bank (educational / behind the scenes / service offer / FAQ) rotates
  across the days and inserts your own pillar name into the idea.
- **CSV export** (with a BOM so Arabic opens correctly in Excel) and **Markdown**.

## Usage

1. Pick the month and year.
2. Set posts per week, and type your platforms and content pillars.
3. Download the CSV to work in, or the Markdown for Notion/Obsidian.

## Tests

```bash
node --test
```

18 tests on Node's built-in runner: month lengths (including February in a leap year), the first weekday, posting days for each
per-week count, post counts for a 31-day month at three a week (13) and a 30-day month at two (9), platform and pillar rotation,
fallbacks when none are given, posts per weekday, the month grid completing rows, suggested ideas and that they do not repeat, the CSV BOM, CSV and Markdown content, and input validation.

## Project layout

```
index.html        UI
app.js            Wiring, rendering, export
calendar.js       Logic: days, distribution, CSV, Markdown
calendar.test.js  Tests
```

## Honest notes

- **Distribution is simple and automatic**: it picks fixed weekdays for the whole month. No holidays, no peak days, no posting times.
- **The ideas are starting titles, not publish-ready copy**: each day gets a starting point; the final text is yours.
- **The file downloads to your device** — no saving, no sync.

## License

MIT.

## Contributing

Issues are welcome. Run `node --test` before a pull request.

**All tools in one place:** [Mo Tech tools hub](https://motechacademyeg.github.io/motech-tools/)

---

Part of the [Mo Tech tools program](https://github.com/motechacademyeg) — free, open-source tools for Arabic content.

**العربية:** [README.md](README.md)
