/** Shown when the server itself fails, so it depends on nothing: a closed door and a way back. */
export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <title>تعذّر تحميل الصفحة — آلاء البناء</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <style>
      body { margin: 0; min-height: 100vh; min-height: 100svh; display: grid; place-items: center; text-align: center; font: 500 18px/1.9 Cairo, Tahoma, system-ui, sans-serif; color: #fff; background: #232153; }
      main { padding: 2rem 1.25rem; }
      svg { height: 34vh; }
      h1 { margin: 1.5rem 0 0; font-size: 1.9rem; font-weight: 800; line-height: 1.5; }
      p { margin: .25rem 0 1.75rem; color: #d2cfe6; }
      a, button { display: inline-block; min-height: 3.25rem; padding: .55rem 1.75rem; box-sizing: border-box; font: inherit; font-weight: 700; cursor: pointer; border: 0; color: #232153; background: #fff; }
      a { color: #fff; background: none; text-underline-offset: .5em; }
      :focus-visible { outline: 3px solid #fff; outline-offset: 4px; }
    </style>
  </head>
  <body>
    <main>
      <svg viewBox="-76 -184 152 470" aria-hidden="true">
        <rect x="-66.5" y="-174" width="133" height="436" fill="#2B2960" />
        <path d="M66.5 262H-66.5V-174H66.5" fill="none" stroke="#FFE7C4" stroke-width="3" />
        <circle cx="-48" cy="60" r="5.5" fill="#E9C08A" />
      </svg>
      <h1>تعذّر تحميل الصفحة</h1>
      <p>حدث خطأ غير متوقع. يمكنك المحاولة مجدداً.</p>
      <button onclick="location.reload()">حاول مجدداً</button>
      <a href="/">العودة إلى الرئيسية</a>
    </main>
  </body>
</html>`;
}
