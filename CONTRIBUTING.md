# المساهمة · Contributing

- بلاغ: اكتب الشهر وعدد المنشورات، واللي ظهر، واللي كان متوقع.
- المنطق في `calendar.js`؛ أي تغيير لازم يبقى معاه اختبار.
- أي تغيير في صيغة CSV لازم يفضل يفتح في Excel من غير مشاكل (UTF-8 مع رأس واضح).
- شغّل `node --test` قبل أي Pull Request.
- مفيش مكتبات خارجية ولا خطوة بناء.

- Bug report: include the month and posts-per-week, what you got, and what you expected.
- Logic lives in `calendar.js`; every change needs a test.
- Any CSV change must still open cleanly in Excel (UTF-8 with a clear header).
- Run `node --test` before a pull request.
- No external dependencies, no build step.
