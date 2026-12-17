import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SEO from '../../components/SEO';
import { DEFAULT_APPLY_URL, fetchJobs, seededJobBoard } from '../../lib/jobs';
import { JOB_CLASSES, JOB_TAGS, bioToHtml } from '../../lib/providerBio';

const findJob = (jobs, id) => jobs.find((job) => job.id === id) || null;

// One page for every listing; the content is edited at /admin/jobs.
export default function JobPosting() {
  const { slug } = useParams();
  const [job, setJob] = useState(() => findJob(seededJobBoard.jobs, slug));
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setJob(findJob(seededJobBoard.jobs, slug));
    setChecked(false);
    fetchJobs()
      .then((jobs) => {
        // An empty list means Firestore isn't set up; keep the snapshot's copy.
        if (jobs.length) setJob(findJob(jobs, slug));
      })
      .catch((err) => console.warn('Showing saved job listing:', err.message))
      .finally(() => setChecked(true));
  }, [slug]);

  const backLink = (
    <Link
      to="/join-our-team"
      className="inline-block mb-6 bg-sky-700 text-white px-4 py-2 rounded-md hover:bg-sky-800 transition"
    >
      ← Back to Job Listings
    </Link>
  );

  if (!job) {
    return (
      <div className="p-8 max-w-6xl mx-auto">
        <SEO title="Job Listing" description="" />
        {backLink}
        {checked ? (
          <>
            <h1 className="text-2xl font-bold text-sky-700 mb-4">This position isn’t open right now</h1>
            <p className="text-xl text-gray-700">It may have been filled. Take a look at our current openings instead.</p>
          </>
        ) : (
          <p className="text-gray-600">Loading…</p>
        )}
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <SEO title={`${job.title} | Join Our Team`} description={job.summary || ''} />
      {backLink}

      <h1 className="text-center text-2xl font-bold text-sky-700 mb-2">{job.title}</h1>
      {(job.location || job.type) && (
        <p className="text-center text-lg text-gray-600 mb-6">
          {[job.location, job.type].filter(Boolean).join(' · ')}
        </p>
      )}

      <div className={JOB_CLASSES} dangerouslySetInnerHTML={{ __html: bioToHtml(job.body, JOB_TAGS) }} />

      <div className="mt-10 flex justify-center">
        <a
          href={job.applyUrl || DEFAULT_APPLY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block bg-sky-700 text-white px-6 py-3 rounded-lg font-medium hover:bg-sky-800 transition"
        >
          Apply Now
        </a>
      </div>
    </div>
  );
}
