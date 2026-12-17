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
        title="Join Our Team | Therapist Jobs & Internships in Seattle"
        description="Therapist jobs and master's-level internships at Mindful Way Therapy, a queer-owned group practice in Seattle's University District. Remote across Washington or hybrid."
      />
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl text-sky-700 mb-6">Employment & Internship Opportunities</h1>
        <p className="text-lg md:text-xl text-gray-700 leading-relaxed max-w-5xl mx-auto">
          Mindful Way Therapy is looking for highly qualified master's level mental health clinicians of all specialties
          (LMFT/A, LMHC/A, LICSW/LSWAIC), as well as masters level student interns, to join our expanding group practice. By working at Mindful Way, you will be part
          of a team of clinicians who are excited to work with historically underserved clinical populations, including the
          LGBTQ+ community, BIPOC, and neurodivergent individuals.
        </p>
        <div className="mt-8">
          <img
            src={employmentImage}
            alt="Therapist taking notes during session"
            className="w-full h-auto rounded-lg shadow-md object-cover"
          />
        </div>
        <h2 className="text-3xl md:text-4xl text-sky-700 mt-8 mb-6">About Mindful Way Therapy</h2>
        <p className="text-lg md:text-xl text-gray-700 leading-relaxed max-w-5xl mx-auto">
            Mindful Way Therapy is a queer-owned group practice in Seattle, WA, in the heart of the University District. We offer individual, family and couples therapy, as well as ADHD and Autism evaluations, as well as gender-affirming care letters for those seeking medical transition interventions. 
            
        </p>
        <p className="text-lg md:text-xl text-gray-700 leading-relaxed mt-5 max-w-5xl mx-auto">
            Mindful Way was started in 2020 under the name of Mindfulway Psychotherapy, and rebranded in 2023 when Ryne, the practice owner, transitioned to a group practice. Since then, 
            Mindful Way has expanded rapidly, servicing more than 175 clients, many of whom are on Medicaid (Apple Health), with the support over over 10 clinicians and interns.
        </p>
      </div>
      
      {/* Job Listings Section */}
      <div className="text-center mt-16">
        <h2 className="text-2xl  text-sky-700 mb-6 text-center">Current Employment and Internship Openings</h2>
        {board.note && (
          <p className="italic text-lg md:text-xl text-gray-700 leading-relaxed max-w-5xl mx-auto mb-6">{board.note}</p>
        )}
        {board.jobs.length === 0 ? (
          <p className="text-lg text-gray-700">We don’t have any openings right now. Please check back soon.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {board.jobs.map((job) => (
              <Link
                key={job.id}
                to={`/join-our-team/${job.id}`}
                className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 hover:shadow-md transition"
              >
                <h3 className="text-xl  text-gray-800 mb-1">{job.title}</h3>
                {job.location && <p className="text-lg  text-sky-700 mb-1">{job.location}</p>}
                {job.type && <p className="text-lg  text-sky-700 mb-2">{job.type}</p>}
                <p className="text-gray-700 text-lg">{job.summary}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default JobBoard;