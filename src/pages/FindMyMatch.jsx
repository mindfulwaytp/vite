import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarCheck, FaCalendarTimes, FaUserClock } from 'react-icons/fa';
import SEO from '../components/SEO';
import { providerPhoto } from '../assets/images';
import { fetchProviders, seededProviders, slugify } from '../lib/providers';
import {
  WHO_OPTIONS,
  CONCERNS,
  LOCATION_OPTIONS,
  GENDER_OPTIONS,
  INSURANCE_UNSURE,
  matchProviders,
  findAlternatives,
} from '../lib/matchProviders';

// Answers live only in this component's state. They are deliberately kept out of
// the URL: Plausible records full URLs, and what someone is seeking therapy for is
// health information.

const STEPS = ['who', 'concerns', 'insurance', 'location', 'gender'];
const MAX_SHOWN = 3;

const EMPTY_ANSWERS = { who: null, concerns: [], insurance: null, location: null, gender: null };

function FindMyMatch() {
  const [providers, setProviders] = useState(seededProviders);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(EMPTY_ANSWERS);
  const [results, setResults] = useState(null);
  const headingRef = useRef(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    fetchProviders()
      .then(setProviders)
      .catch((err) => console.error('Error fetching providers:', err));
  }, []);

  // Move focus to the new question so screen reader and keyboard users land on it.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // The site hero is tall on phones; bring the question itself into view, not the page top.
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [step, results]);

  const insuranceOptions = useMemo(() => {
    const names = [...new Set(providers.flatMap((p) => p.insurance))]
      .filter((n) => n !== 'Private Pay')
      .sort((a, b) => a.localeCompare(b));
    return [
      ...names.map((n) => ({ value: n, label: n.replace('-', ' – ') })),
      { value: 'Private Pay', label: 'Paying out of pocket' },
      { value: INSURANCE_UNSURE, label: 'Not sure yet' },
    ];
  }, [providers]);

  const set = (key, value) => setAnswers((a) => ({ ...a, [key]: value }));

  const toggleConcern = (value) =>
    setAnswers((a) => ({
      ...a,
      concerns: a.concerns.includes(value)
        ? a.concerns.filter((c) => c !== value)
        : [...a.concerns, value],
    }));

  const current = STEPS[step];
  const canContinue = current === 'concerns' || answers[current] !== null;
  const isLast = step === STEPS.length - 1;

  const next = () => {
    if (isLast) setResults(computeResults(providers, answers));
    else setStep((s) => s + 1);
  };

  const back = () => setStep((s) => Math.max(s - 1, 0));

  const restart = () => {
    setAnswers(EMPTY_ANSWERS);
    setResults(null);
    setStep(0);
  };

  return (
    <div className="bg-[#f3f6f9] text-gray-800 min-h-[70vh]">
      <SEO
        title="Find a Therapist Who Fits You"
        description="Answer a few short questions and see which Mindful Way Therapy providers may be a good fit for you, based on your needs, insurance and availability."
        canonical="/find-my-match/"
      />

      <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
        <p className="max-w-3xl mx-auto text-center text-gray-800">
          <strong>If you need someone right now,</strong> call or text{' '}
          <a href="tel:988" className="text-sky-800 underline font-semibold">988</a> to reach the Suicide
          &amp; Crisis Lifeline, free, any time. If you are in immediate danger, call{' '}
          <a href="tel:911" className="text-sky-800 underline font-semibold">911</a>.
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-12">
        {results ? (
          <Results
            results={results}
            answers={answers}
            headingRef={headingRef}
            onRestart={restart}
            onEdit={() => setResults(null)}
            onTryAlternative={(option) => {
              setAnswers(option.answers);
              setResults({ ...computeResults(providers, option.answers), adjusted: option });
            }}
          />
        ) : (
          <>
            {step === 0 && (
              <header className="text-center mb-8">
                <h1 className="text-3xl text-sky-700 mb-3">Find a therapist who fits</h1>
                <p className="text-lg text-gray-700">
                  Five quick questions, about a minute. Your answers stay on this device; we don&apos;t
                  save or send them anywhere.
                </p>
              </header>
            )}

            <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
              <p className="text-sm text-gray-600 mb-2">
                Question {step + 1} of {STEPS.length}
              </p>
              <div
                className="h-1.5 bg-gray-100 rounded-full mb-6 overflow-hidden"
                role="progressbar"
                aria-label="Quiz progress"
                aria-valuemin={1}
                aria-valuemax={STEPS.length}
                aria-valuenow={step + 1}
              >
                <div
                  className="h-full bg-sky-700 transition-all"
                  style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                />
              </div>

              {current === 'who' && (
                <Question title="Who is therapy for?" headingRef={headingRef}>
                  <RadioGroup
                    name="who"
                    options={WHO_OPTIONS}
                    value={answers.who}
                    onChange={(v) => set('who', v)}
                  />
                </Question>
              )}

              {current === 'concerns' && (
                <Question
                  title="What would you like support with?"
                  hint="Choose as many as you like, or skip this if you're not sure."
                  headingRef={headingRef}
                >
                  <div className="flex flex-wrap gap-2">
                    {CONCERNS.map((c) => (
                      <label
                        key={c.value}
                        className="cursor-pointer select-none rounded-full border border-gray-300 px-4 py-2 text-base text-gray-800 hover:border-sky-700 has-[:checked]:bg-sky-700 has-[:checked]:border-sky-700 has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky-500 has-[:focus-visible]:ring-offset-2"
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={answers.concerns.includes(c.value)}
                          onChange={() => toggleConcern(c.value)}
                        />
                        {c.label}
                      </label>
                    ))}
                  </div>
                </Question>
              )}

              {current === 'insurance' && (
                <Question title="How do you plan to pay?" headingRef={headingRef}>
                  <RadioGroup
                    name="insurance"
                    options={insuranceOptions}
                    value={answers.insurance}
                    onChange={(v) => set('insurance', v)}
                    columns
                  />
                </Question>
              )}

              {current === 'location' && (
                <Question title="Online or in person?" headingRef={headingRef}>
                  <RadioGroup
                    name="location"
                    options={LOCATION_OPTIONS}
                    value={answers.location}
                    onChange={(v) => set('location', v)}
                  />
                </Question>
              )}

              {current === 'gender' && (
                <Question
                  title="Would you feel most comfortable with…"
                  hint="This only changes the order of your results, not who appears."
                  headingRef={headingRef}
                >
                  <RadioGroup
                    name="gender"
                    options={GENDER_OPTIONS}
                    value={answers.gender}
                    onChange={(v) => set('gender', v)}
                  />
                </Question>
              )}

              <div className="flex justify-between items-center mt-8">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={back}
                    className="text-sky-800 underline hover:text-sky-900 px-2 py-2"
                  >
                    Back
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={next}
                  disabled={!canContinue}
                  className="bg-sky-700 hover:bg-sky-800 disabled:bg-gray-300 disabled:text-gray-600 disabled:cursor-not-allowed text-white py-2.5 px-6 rounded-lg shadow transition"
                >
                  {isLast
                    ? 'See my matches'
                    : current === 'concerns' && answers.concerns.length === 0
                      ? 'Skip'
                      : 'Next'}
                </button>
              </div>
            </div>

            <p className="text-center text-gray-700 mt-6">
              Prefer to talk it through?{' '}
              <Link to="/contact" className="text-sky-800 underline">
                Contact us
              </Link>{' '}
              and we&apos;ll help you find the right fit. Or{' '}
              <Link to="/providers" className="text-sky-800 underline">
                browse all providers
              </Link>
              .
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function Question({ title, hint, headingRef, children }) {
  return (
    <fieldset>
      <legend className="w-full">
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl text-sky-800 outline-none">
          {title}
        </h2>
        {hint && <p className="text-gray-600 mt-1">{hint}</p>}
      </legend>
      <div className="mt-5">{children}</div>
    </fieldset>
  );
}

function RadioGroup({ name, options, value, onChange, columns = false }) {
  return (
    <div className={columns ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'space-y-3'}>
      {options.map((opt) => (
        <label
          key={opt.value}
          className="flex items-start gap-3 cursor-pointer rounded-xl border border-gray-300 px-4 py-3 hover:border-sky-700 has-[:checked]:border-sky-700 has-[:checked]:bg-sky-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky-500"
        >
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
            className="mt-1.5 accent-sky-700"
          />
          <span>
            <span className="block text-base text-gray-900">{opt.label}</span>
            {opt.hint && <span className="block text-sm text-gray-600">{opt.hint}</span>}
          </span>
        </label>
      ))}
    </div>
  );
}

function computeResults(providers, answers) {
  return { ...matchProviders(providers, answers), alternatives: findAlternatives(providers, answers) };
}

// Shown after someone takes a suggestion, so the changed results make sense.
function adjustedNote(option, previous) {
  if (option.key === 'location') {
    return option.answers.location === 'telehealth'
      ? 'Showing online options instead of in person.'
      : 'Showing in-person options instead of online.';
  }
  return `Showing private-pay options instead of ${previous.insurance}.`;
}

function Results({ results, answers, headingRef, onRestart, onEdit, onTryAlternative }) {
  const shown = results.available.slice(0, MAX_SHOWN);
  const waitlisted = results.waitlisted.slice(0, shown.length ? 2 : MAX_SHOWN);
  const contactPath = answers.who === 'assessment' ? '/contact/evaluation' : '/contact/therapy';
  const nothing = shown.length === 0 && waitlisted.length === 0;

  return (
    <div>
      <header className="text-center mb-8">
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl text-sky-700 mb-3 outline-none">
          {nothing ? "Let's find someone together" : 'Therapists who may be a good fit'}
        </h1>
        <p className="text-lg text-gray-700">
          {nothing
            ? "None of our providers match every answer right now, but our team can often still help, or point you to someone who can."
            : 'Based on your answers. The best way to know if someone is right for you is a conversation, and our team is happy to help you choose.'}
        </p>
        {results.adjusted && (
          <p className="mt-3 inline-block rounded-full bg-sky-50 border border-sky-200 px-4 py-1.5 text-sky-900">
            {adjustedNote(results.adjusted, results.adjusted.from)}{' '}
            <button type="button" onClick={onEdit} className="underline hover:text-sky-700">
              Change answers
            </button>
          </p>
        )}
      </header>

      {results.alternatives && (
        <section
          aria-labelledby="alternatives-heading"
          className="bg-amber-50 border border-amber-200 rounded-2xl px-6 py-5 mb-10"
        >
          <h2 id="alternatives-heading" className="text-xl text-gray-900">
            {results.alternatives.summary}
          </h2>
          {results.alternatives.options.length > 0 ? (
            <ul className="mt-3 space-y-3">
              {results.alternatives.options.map((option) => (
                <li key={option.key} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                  <span className="text-gray-800">{option.text}</span>
                  <button
                    type="button"
                    onClick={() => onTryAlternative({ ...option, from: answers })}
                    className="self-start sm:self-auto shrink-0 rounded-lg border border-sky-700 bg-white text-sky-800 px-4 py-1.5 font-medium hover:bg-sky-50"
                  >
                    {option.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-gray-800">
              Our team may still be able to help, or point you to someone who can.
            </p>
          )}
          {results.alternatives.options.some((o) => o.key === 'insurance') && (
            <p className="mt-3 text-gray-700">
              Worried about cost?{' '}
              <Link to="/affording-therapy" className="text-sky-800 underline">
                See ways to make therapy affordable
              </Link>
              , including sliding-scale options.
            </p>
          )}
        </section>
      )}

      {shown.length > 0 && (
        <section aria-labelledby="open-heading" className="mb-10">
          <h2 id="open-heading" className="text-xl text-sky-800 mb-4">
            Taking new clients
          </h2>
          <div className="space-y-4">
            {shown.map((m) => (
              <MatchCard key={m.provider.name} match={m} />
            ))}
          </div>
        </section>
      )}

      {waitlisted.length > 0 && (
        <section aria-labelledby="waitlist-heading" className="mb-10">
          <h2 id="waitlist-heading" className="text-xl text-sky-800 mb-1">
            {shown.length ? 'Also a strong fit, with a waitlist' : 'A good fit, with a waitlist'}
          </h2>
          <p className="text-gray-600 mb-4">
            These providers aren&apos;t taking new clients this week. You can still ask to join their
            waitlist.
          </p>
          <div className="space-y-4">
            {waitlisted.map((m) => (
              <MatchCard key={m.provider.name} match={m} />
            ))}
          </div>
        </section>
      )}

      <div className="bg-white rounded-2xl shadow-sm p-6 text-center">
        <p className="text-lg text-gray-800 mb-4">Ready to reach out, or want help choosing?</p>
        <Link
          to={contactPath}
          className="inline-block bg-sky-700 hover:bg-sky-800 text-white py-2.5 px-6 rounded-lg shadow transition"
        >
          {answers.who === 'assessment' ? 'Request an assessment' : 'Get started'}
        </Link>
        <p className="text-gray-700 mt-4">
          Mention who you&apos;d like to see in the form, or leave it open and we&apos;ll match you.
        </p>
        <div className="flex justify-center gap-6 mt-6">
          <button type="button" onClick={onEdit} className="text-sky-800 underline hover:text-sky-900">
            Change my answers
          </button>
          <button type="button" onClick={onRestart} className="text-sky-800 underline hover:text-sky-900">
            Start over
          </button>
          <Link to="/providers" className="text-sky-800 underline hover:text-sky-900">
            Browse all providers
          </Link>
        </div>
      </div>
    </div>
  );
}

const STATUS = {
  open: { icon: FaCalendarCheck, text: 'Accepting new clients', className: 'text-green-700' },
  soon: { icon: FaUserClock, text: 'Starting soon', className: 'text-purple-700' },
  waitlist: { icon: FaCalendarTimes, text: 'Waitlist', className: 'text-red-700' },
};

function MatchCard({ match }) {
  const { provider: p, reasons, availability } = match;
  const status = STATUS[availability];
  const StatusIcon = status.icon;

  return (
    <article className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 flex flex-col sm:flex-row gap-5">
      <img
        src={providerPhoto(p)}
        alt=""
        className="w-28 h-32 sm:w-32 sm:h-40 rounded-xl object-cover shadow-sm self-center sm:self-start"
      />
      <div className="flex-1">
        <h3 className="text-xl text-sky-800">
          {p.name}
          {p.license && <span className="text-base text-gray-800 ml-1">({p.license})</span>}
          {p.pronouns && <span className="text-base text-gray-600 ml-1">({p.pronouns})</span>}
        </h3>
        <p className={`flex items-center gap-1.5 mt-1 ${status.className}`}>
          <StatusIcon aria-hidden="true" /> {status.text}
        </p>
        {/* Providers without a bio yet have the placeholder "Coming soon". */}
        {p.bioIntro && !/^coming soon\.?$/i.test(p.bioIntro) && (
          <p className="text-gray-700 mt-2">{p.bioIntro}</p>
        )}
        {reasons.length > 0 && (
          <ul className="mt-3 space-y-1 text-gray-800">
            {reasons.map((r) => (
              <li key={r} className="flex gap-2">
                <span aria-hidden="true" className="text-sky-700">✓</span>
                {r}
              </li>
            ))}
          </ul>
        )}
        <Link
          to={`/providers/${slugify(p.name)}`}
          className="inline-block mt-4 text-sky-800 underline hover:text-sky-900"
        >
          Read {p.name.split(' ')[0]}&apos;s profile
        </Link>
      </div>
    </article>
  );
}

export default FindMyMatch;
