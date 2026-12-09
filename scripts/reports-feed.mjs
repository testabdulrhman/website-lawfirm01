/**
 * خلاصة RSS للتقارير الشهرية لإعلانات الإفلاس.
 *
 * تُبنى من seo-data.json نفسه الذي يغذّي الترميز المسبق: كل مسار بصيغة
 * /bankruptcy/reports/YYYY-MM عنصرٌ في الخلاصة بعنوانه ووصفه وتاريخ نشره.
 * فإضافة تقرير جديد إلى seo-data.json تضيفه إلى الخلاصة تلقائياً في البناء التالي.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const SITE = 'https://redwan.sa';
const INDEX_ROUTE = '/bankruptcy/reports';
export const FEED_PATH = '/bankruptcy/reports/feed.xml';
const REPORT_ROUTE = /^\/bankruptcy\/reports\/\d{4}-\d{2}$/;

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function xml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// "2026-10-02" → "Fri, 02 Oct 2026 00:00:00 +0300" (منتصف الليل بتوقيت الرياض)
function rfc822(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const day = DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${day}, ${String(d).padStart(2, '0')} ${MONTHS[m - 1]} ${y} 00:00:00 +0300`;
}

// الاسم الرسمي من مصدره الوحيد في الكود حتى لا ينحرف هنا.
function firmNameAr(projectRoot) {
  const src = readFileSync(join(projectRoot, 'client/src/lib/firmIdentity.ts'), 'utf-8');
  const match = src.match(/FIRM_NAME_AR\s*=\s*"([^"]+)"/);
  if (!match) throw new Error('FIRM_NAME_AR not found in firmIdentity.ts');
  return match[1];
}

export function writeReportsFeed(seoData, distDir, projectRoot) {
  const index = seoData[INDEX_ROUTE];
  const reports = Object.keys(seoData)
    .filter((route) => REPORT_ROUTE.test(route))
    .sort()
    .reverse()
    .map((route) => ({ route, ...seoData[route] }));

  for (const r of reports) {
    if (!r.title || !r.description || !r.datePublished) {
      throw new Error(`${r.route}: title, description and datePublished are required for the RSS feed`);
    }
  }

  const firm = firmNameAr(projectRoot);
  const latest = reports
    .map((r) => r.dateModified || r.datePublished)
    .sort()
    .pop();

  const items = reports.map((r) => {
    const url = `${SITE}${r.route}`;
    return `    <item>
      <title>${xml(r.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${xml(r.description)}</description>
      <pubDate>${rfc822(r.datePublished)}</pubDate>
      <category>${xml(r.articleSection || 'تقارير الإفلاس')}</category>
    </item>`;
  });

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(index.title)}</title>
    <link>${SITE}${INDEX_ROUTE}</link>
    <atom:link href="${SITE}${FEED_PATH}" rel="self" type="application/rss+xml" />
    <description>${xml(index.description)}</description>
    <language>ar</language>
    <copyright>${xml(`© ${latest.slice(0, 4)} ${firm}`)}</copyright>
    <lastBuildDate>${rfc822(latest)}</lastBuildDate>
${items.join('\n')}
  </channel>
</rss>
`;

  const outDir = join(distDir, 'bankruptcy', 'reports');
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'feed.xml'), feed, 'utf-8');
  return reports.length;
}
