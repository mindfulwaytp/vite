import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import employmentImage from '../../assets/employmentimage.avif';
import SEO from '../../components/SEO';
import { fetchJobBoard, seededJobBoard } from '../../lib/jobs';


// Listings are edited at /admin/jobs.
function JobBoard() {
  const [board, setBoard] = useState(seededJobBoard);

  useEffect(() => {
    fetchJobBoard()
      .then(setBoard)
      .catch((err) => console.warn('Showing saved job listings:', err.message));
  }, []);

  return (
    <div className="px-4 py-12 max-w-6xl mx-auto">
      <SEO
        title="Therapist Jobs & Internships in Seattle"
        description="Therapist jobs and master's-level internships at Mindful Way Therapy, a queer-owned group practice in Seattle's University District. Remote across Washington or hybrid."
      />
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl text-sky-700 mb-4">Jobs &amp; Internships</h1>
        <p className="text-lg md:text-xl text-gray-700 leading-relaxed max-w-4xl mx-auto">
          We’re looking for master’s-level clinicians of every specialty (LMFT/A, LMHC/A, LICSW/LSWAIC) and
          master’s-level student interns who are excited to work with communities that have often been
          underserved, including LGBTQ+, BIPOC and neurodivergent people.
        </p>
      </div>

      <section aria-labelledby="openings">
        <h2 id="openings" className="text-2xl md:text-3xl text-sky-700 mb-4 text-center">
          Current openings
        </h2>
        {board.note && (
          <p className="italic text-lg text-gray-700 leading-relaxed max-w-4xl mx-auto mb-6 text-center">{board.note}</p>
        )}
        {board.jobs.length === 0 ? (
          <p className="text-lg text-gray-700 text-center">We don’t have any openings right now. Please check back soon.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {board.jobs.map((job) => (
              <Link
                key={job.id}
                to={`/join-our-team/${job.id}`}
                className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 hover:shadow-md hover:border-sky-300 transition"
              >
                <h3 className="text-xl text-gray-800 mb-1">{job.title}</h3>
                {(job.location || job.type) && (
                  <p className="text-sky-700 mb-2">{[job.location, job.type].filter(Boolean).join(' · ')}</p>
                )}
                <p className="text-gray-700 text-lg">{job.summary}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="about" className="mt-16 grid md:grid-cols-2 gap-8 items-center">
        <img
          src={employmentImage}
          alt="Therapist taking notes during session"
          className="w-full h-auto rounded-lg shadow-md object-cover"
        />
        <div>
          <h2 id="about" className="text-2xl md:text-3xl text-sky-700 mb-4">About Mindful Way Therapy</h2>
          <div className="space-y-4 text-lg text-gray-700 leading-relaxed">
            <p>
              We’re a queer-owned group practice in Seattle’s University District. We offer individual, couples
              and family therapy, ADHD and autism evaluations, and gender-affirming care letters.
            </p>
            <p>
              Ryne Evans started the practice in 2020 as Mindfulway Psychotherapy and grew it into a group practice
              in 2023. Since then, more than 10 clinicians and interns have served more than 175 clients, many of
              them on Apple Health (Medicaid).
            </p>
          </div>
        </div>
      </section>

      <div className="mt-16 bg-sky-50 border border-sky-200 rounded-2xl p-6 md:p-8 text-center">
        <h2 className="text-xl md:text-2xl text-gray-900 mb-2">Need supervision toward your license?</h2>
        <p className="text-lg text-gray-700 mb-4">
          Ryne offers clinical supervision to LMFTAs, LMHCAs and LSWAICs in Washington, including associates who
          work elsewhere.
        </p>
        <Link
          to="/clinical-supervision"
          className="inline-block bg-sky-700 text-white font-semibold py-2 px-6 rounded-lg shadow hover:bg-sky-800 transition"
        >
          Clinical supervision
        </Link>
      </div>
    </div>
  );
}

export default JobBoard;