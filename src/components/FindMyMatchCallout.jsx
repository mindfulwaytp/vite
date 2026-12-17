import { Link } from 'react-router-dom';
import { FaWandMagicSparkles } from 'react-icons/fa6';

// Points people who don't know where to start at the Find my match quiz.
export default function FindMyMatchCallout({
  title = 'Not sure where to start?',
  text = "Answer five quick questions and we'll suggest therapists who may be a good fit for you.",
  className = '',
}) {
  return (
    <div
      className={`bg-sky-50 border border-sky-200 rounded-2xl px-6 py-5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left ${className}`}
    >
      <FaWandMagicSparkles aria-hidden="true" className="text-3xl text-sky-700 shrink-0" />
      <div className="flex-1">
        <h2 className="text-xl text-sky-800">{title}</h2>
        <p className="text-gray-700 mt-1">{text}</p>
      </div>
      <Link
        to="/find-my-match"
        className="shrink-0 bg-sky-700 hover:bg-sky-800 text-white font-semibold py-2.5 px-6 rounded-lg shadow transition"
      >
        Find my match
      </Link>
    </div>
  );
}
