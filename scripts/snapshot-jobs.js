// Runs before `vite build`: refreshes src/data/jobs.json from Firestore so the
// pre-rendered job pages ship with current listings. Without credentials (or if
// Firestore has no jobs) it leaves the committed snapshot as is.

import fs from 'node:fs/promises';
import path from 'node:path';
import { ROOT, getAdminFirestore } from './lib/firebaseAdmin.js';

// Bookkeeping fields the pages don't use (and Timestamps don't survive JSON).
const NON_PAGE_FIELDS = ['order', 'updatedAt', 'updatedBy', 'hidden'];

async function main() {
  const db = await getAdminFirestore();
  if (!db) {
    console.warn('[snapshot-jobs] No Firebase credentials; keeping the existing jobs.json.');
    return;
  }

  const [jobsSnap, boardSnap] = await Promise.all([
    db.collection('jobs').orderBy('order').get(),
    db.collection('siteContent').doc('joinOurTeam').get(),
  ]);
  if (jobsSnap.empty) {
    console.warn('[snapshot-jobs] Firestore has no jobs; keeping the existing jobs.json.');
    return;
  }

  // Hidden jobs are drafts or closed postings; they get no page or sitemap entry.
  const jobs = jobsSnap.docs.filter((d) => !d.data().hidden).map((d) => {
    const job = { id: d.id, ...d.data() };
    for (const field of NON_PAGE_FIELDS) delete job[field];
    return job;
  });
  const note = boardSnap.exists ? boardSnap.data().note || '' : '';

  const filePath = path.join(ROOT, 'src', 'data', 'jobs.json');
  await fs.writeFile(filePath, JSON.stringify({ note, jobs }, null, 2) + '\n', 'utf-8');
  console.log(`[snapshot-jobs] Wrote ${jobs.length} jobs to jobs.json.`);
}

main().catch((err) => {
  // A snapshot failure shouldn't block a deploy; the committed file still works.
  console.warn('[snapshot-jobs] Failed; keeping the existing jobs.json:', err.message);
});
