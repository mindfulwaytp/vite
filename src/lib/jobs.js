// Job listings live in Firestore (`jobs`, one doc per posting, the doc id is its
// URL: /join-our-team/<id>) and are edited at /admin/jobs. The note above the
// listings ("Our Fall internships are full…") is `siteContent/joinOurTeam.note`.
// src/data/jobs.json is a snapshot of both, refreshed on every build, so pages
// render straight away and still work if Firestore can't be reached.
import { collection, doc, getDoc, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from './firebase';
import jobsSnapshot from '../data/jobs.json';

export const seededJobBoard = jobsSnapshot;

export async function fetchJobs({ includeHidden = false } = {}) {
  const snap = await getDocs(query(collection(db, 'jobs'), orderBy('order')));
  const jobs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return includeHidden ? jobs : jobs.filter((job) => !job.hidden);
}

export const JOB_BOARD_DOC = ['siteContent', 'joinOurTeam'];

export async function fetchJobBoardNote() {
  const snap = await getDoc(doc(db, ...JOB_BOARD_DOC));
  return snap.exists() ? snap.data().note || '' : '';
}

/** Listings and note for the public pages: the snapshot, caught up to Firestore. */
export async function fetchJobBoard() {
  const [jobs, note] = await Promise.all([fetchJobs(), fetchJobBoardNote()]);
  // An empty collection means it hasn't been set up (or every job was deleted by
  // mistake); keep the snapshot rather than show "no openings".
  if (!jobs.length && !note) throw new Error('No jobs in Firestore');
  return { jobs, note };
}

// Same rule as provider URLs.
export function jobSlug(title) {
  return title.toLowerCase().replace(/&/g, 'and').replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/-+/g, '-');
}

export const DEFAULT_APPLY_URL = 'https://form.jotform.com/251684509750059';
