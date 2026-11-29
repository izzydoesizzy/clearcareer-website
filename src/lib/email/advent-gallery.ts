/**
 * One review page with all 24 daily advent emails, exactly as they would be sent.
 * Served at a private, unlisted address under /team/ (see src/pages/team/).
 * Built from adventEmails(), so it can never drift from what goes to Brevo.
 */
import { adventEmails } from './advent.js';
import { adventWeekday } from '../../data/advent.js';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function buildAdventGallery(): string {
  const emails = adventEmails();

  const nav = emails
    .map((e) => {
      const day = adventWeekday(e.day).slice(0, 3);
      return `<li><a href="#door-${e.day}"><span class="n">${e.day}</span><span class="s">${esc(e.subject)}</span><span class="d">${day} Dec ${e.day}</span></a></li>`;
    })
    .join('');

  const sections = emails
    .map((e) => {
      // Brevo fills these in when it sends. Here we show what most subscribers will see.
      const html = e.html
        .replace(/\{\{ contact\.FIRSTNAME[^}]*\}\}/g, 'friend')
        .replace(/\{\{ unsubscribe \}\}/g, '#')
        .replace('<head>', '<head><base target="_blank">');
      return `<section id="door-${e.day}">
<header>
<p class="door">Door ${e.day} of 24 <span>${adventWeekday(e.day)}, December ${e.day} · suggested send 7:00 am Toronto</span></p>
<h2>${esc(e.subject)}</h2>
<p class="pre"><b>Preview text:</b> ${esc(e.preheader)}</p>
</header>
<iframe title="Email for door ${e.day}" loading="lazy" srcdoc="${esc(html)}"></iframe>
</section>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Advent calendar: all 24 daily emails</title>
<style>
  :root { --navy: #030620; --gold: #b98427; --ink: #1f2937; --muted: #6b7280; --line: #e5e7eb; --bg: #f4f1ea; }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; scroll-padding-top: 72px; }
  body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.55 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  .bar { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; padding: 12px 20px; background: var(--navy); color: #fff6e0; }
  .bar strong { font-family: Georgia, "Times New Roman", serif; font-size: 1.125rem; font-weight: 400; }
  .bar .tools { display: flex; align-items: center; gap: 8px; font-size: 0.875rem; }
  .bar button, .bar a { padding: 6px 12px; border: 1px solid rgba(255,255,255,0.35); border-radius: 8px; background: transparent; color: inherit; font: inherit; text-decoration: none; cursor: pointer; }
  .bar button[aria-pressed="true"] { background: #ecc162; border-color: #ecc162; color: #20160a; font-weight: 700; }
  main { max-width: 780px; margin: 0 auto; padding: 28px 16px 80px; }
  h1 { margin: 0 0 6px; font-family: Georgia, "Times New Roman", serif; font-weight: 400; font-size: clamp(1.75rem, 4vw, 2.375rem); line-height: 1.15; color: var(--navy); }
  .lede { margin: 0 0 20px; color: var(--muted); }
  .notes { margin: 0 0 28px; padding: 14px 18px; border-radius: 12px; background: #fff; border: 1px solid var(--line); font-size: 0.9375rem; }
  .notes ul { margin: 6px 0 0; padding-left: 20px; }
  .notes li { margin: 3px 0; }
  ol.jump { list-style: none; margin: 0 0 40px; padding: 0; border: 1px solid var(--line); border-radius: 12px; background: #fff; overflow: hidden; }
  ol.jump li + li { border-top: 1px solid var(--line); }
  ol.jump a { display: grid; grid-template-columns: 34px minmax(0, 1fr) auto; gap: 10px; align-items: baseline; padding: 9px 14px; color: inherit; text-decoration: none; }
  ol.jump a:hover { background: #fbf6ea; }
  ol.jump .n { font-family: Georgia, serif; font-size: 1.125rem; color: var(--gold); text-align: right; }
  ol.jump .s { font-weight: 600; }
  ol.jump .d { font-size: 0.8125rem; color: var(--muted); white-space: nowrap; }
  section { margin: 0 0 44px; }
  section header { padding: 0 2px 12px; }
  .door { margin: 0; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--gold); }
  .door span { margin-left: 8px; font-weight: 500; letter-spacing: 0; text-transform: none; color: var(--muted); }
  h2 { margin: 4px 0 2px; font-family: Georgia, "Times New Roman", serif; font-weight: 400; font-size: 1.5rem; line-height: 1.2; color: var(--navy); }
  .pre { margin: 0; font-size: 0.9375rem; color: var(--muted); }
  .pre b { color: var(--ink); font-weight: 600; }
  iframe { display: block; width: 100%; height: 900px; margin: 0 auto; border: 1px solid var(--line); border-radius: 14px; background: #fff; box-shadow: 0 10px 30px -18px rgba(3, 6, 32, 0.45); transition: width 0.25s ease; }
  body[data-view="phone"] iframe { width: 390px; max-width: 100%; }
  @media (max-width: 520px) {
    ol.jump a { grid-template-columns: 28px minmax(0, 1fr); }
    ol.jump .d { grid-column: 2; }
    .door span { display: block; margin: 2px 0 0; }
    .bar .tools span, .bar .tools button { display: none; }
  }
</style>
</head>
<body data-view="desktop">
<div class="bar">
  <strong>Advent calendar: all 24 daily emails</strong>
  <div class="tools">
    <span>View as</span>
    <button type="button" data-view="desktop" aria-pressed="true">Desktop</button>
    <button type="button" data-view="phone" aria-pressed="false">Phone</button>
    <a href="#top">Top</a>
  </div>
</div>
<main id="top">
  <h1>24 Days of Small Career Wins: the daily emails</h1>
  <p class="lede">Review copy, built from the same source as the emails themselves. Private page: not linked, not indexed.</p>
  <div class="notes">
    <strong>Reading notes</strong>
    <ul>
      <li>"Hey friend," is what most people will see. If Brevo has a first name for a contact, it uses that.</li>
      <li>Every email carries the whole challenge, with its prompt, template or script. The red button opens the same door on the site, where the tools are live.</li>
      <li>The Land and Level Up invitation at the bottom is identical in all 24.</li>
      <li>Suggested send time is 7:00 am Toronto each day.</li>
    </ul>
  </div>
  <ol class="jump">${nav}</ol>
${sections}
</main>
<script>
  // Size each frame to its email, and measure again when the width changes.
  function fit(frame) {
    try {
      var doc = frame.contentDocument;
      if (doc && doc.documentElement) frame.style.height = doc.documentElement.scrollHeight + 'px';
    } catch (e) {}
  }
  var frames = [].slice.call(document.querySelectorAll('iframe'));
  frames.forEach(function (frame) {
    frame.addEventListener('load', function () { fit(frame); setTimeout(function () { fit(frame); }, 600); });
    fit(frame);
  });
  window.addEventListener('resize', function () { frames.forEach(fit); });
  [].slice.call(document.querySelectorAll('button[data-view]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.body.setAttribute('data-view', btn.getAttribute('data-view'));
      [].slice.call(document.querySelectorAll('button[data-view]')).forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      setTimeout(function () { frames.forEach(fit); }, 320);
    });
  });
</script>
</body>
</html>`;
}
