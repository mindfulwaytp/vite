import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { providerPhoto } from '../assets/images';
import { ORGANIZATION_ID, SITE_URL, organizationJsonLd } from '../data/organization';

const PAGE_URL = `${SITE_URL}/clinical-supervision/`;
const DESCRIPTION =
  'Clinical supervision toward Washington licensure for LMFTAs, LMHCAs and LSWAICs with Ryne Evans, LMFT. Individual and dyadic supervision, with a focus on autism, ADHD, LGBTQ+ clients and group practice.';
const EMAIL = 'support@mindfulway-therapy.com';
const INQUIRY = `mailto:${EMAIL}?subject=${encodeURIComponent('Clinical supervision inquiry')}`;

const LICENSES = [
  { name: 'LMFTA', full: 'Marriage and Family Therapist Associate' },
  { name: 'LMHCA', full: 'Mental Health Counselor Associate' },
  {
    name: 'LSWAIC',
    full: 'Social Worker Associate Independent Clinical',
    note: 'The Department of Health limits how many of your supervision hours can come from a supervisor who isn’t a social worker. Check how many you have left before we start.',
  },
];

const FORMATS = [
  {
    name: 'Individual',
    price: '$75',
    unit: 'per hour',
    description: 'One-on-one supervision, built around your caseload and your goals.',
  },
  {
    name: 'Dyadic',
    price: '$130',
    unit: 'per hour',
    description: 'Two supervisees meet with Ryne together, so you learn from each other’s cases too.',
  },
  {
    name: 'Group',
    price: 'Coming soon',
    unit: '',
    description:
      'Three or more supervisees. Group hours count toward licensure for LMFTAs and LSWAICs. Let us know if you’d like to join when it starts.',
  },
];

const FOCUS = [
  { label: 'Autism and ADHD', to: '/specialties/autism-adhd-therapy' },
  { label: 'Autism and ADHD assessments', to: '/services/autism-adhd-assessments' },
  { label: 'LGBTQ+ clients', to: '/specialties/queer-affirming-therapy' },
  { label: 'Teens and families', to: '/services/couples-family-therapy' },
  { label: 'Therapeutic tabletop RPG groups', to: '/services/groups/ttrpg' },
  { label: 'Running a group practice' },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    organizationJsonLd,
    {
      '@type': 'Service',
      '@id': `${PAGE_URL}#service`,
      name: 'Clinical supervision for associate clinicians',
      serviceType: 'Clinical supervision toward licensure',
      description: DESCRIPTION,
      url: PAGE_URL,
      provider: { '@id': ORGANIZATION_ID },
      areaServed: { '@type': 'State', name: 'Washington' },
      audience: { '@type': 'Audience', audienceType: 'LMFTA, LMHCA and LSWAIC associate clinicians' },
      offers: [
        { '@type': 'Offer', name: 'Individual supervision', price: '75', priceCurrency: 'USD', unitText: 'hour' },
        { '@type': 'Offer', name: 'Dyadic supervision', price: '130', priceCurrency: 'USD', unitText: 'hour' },
      ],
    },
  ],
};

function Section({ title, children, className = '' }) {
  return (
    <section className={`max-w-5xl mx-auto px-4 ${className}`}>
      <h2 className="text-2xl md:text-3xl text-sky-700 mb-6">{title}</h2>
      {children}
    </section>
  );
}

export default function ClinicalSupervision() {
  return (
    <div className="bg-[#f3f6f9] text-gray-800 pb-16">
      <SEO title="Clinical Supervision for Associates in Washington" description={DESCRIPTION} jsonLd={jsonLd} />

      <div className="bg-white">
        <div className="max-w-5xl mx-auto px-4 py-12 text-center">
          <h1 className="text-3xl md:text-4xl text-sky-700 mb-4">Clinical Supervision</h1>
          <p className="text-lg md:text-xl text-gray-700 leading-relaxed max-w-3xl mx-auto">
            Supervision toward your Washington license with Ryne Evans, LMFT, owner of Mindful Way Therapy. For
            associates who want a supervisor experienced in neurodivergent and LGBTQ+ affirming care, or who are
            curious about running a group practice.
          </p>
          <a
            href={INQUIRY}
            className="inline-block mt-8 bg-sky-700 text-white font-semibold py-3 px-8 rounded-lg shadow hover:bg-sky-800 transition"
          >
            Ask about supervision
          </a>
        </div>
      </div>

      <Section title="Who it’s for" className="pt-14">
        <p className="text-lg text-gray-700 mb-6">
          Associates practicing in Washington State and working toward full licensure. You don’t need to work at
          Mindful Way.
        </p>
        <ul className="grid gap-4 md:grid-cols-3">
          {LICENSES.map((l) => (
            <li key={l.name} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <p className="text-2xl font-semibold text-gray-900">{l.name}</p>
              <p className="text-gray-600 mt-1">{l.full}</p>
              {l.note && <p className="text-sm text-gray-700 mt-3 border-t border-gray-100 pt-3">{l.note}</p>}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Formats and rates" className="pt-14">
        <ul className="grid gap-4 md:grid-cols-3">
          {FORMATS.map((f) => (
            <li key={f.name} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col">
              <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">{f.name}</p>
              <p className="mt-2">
                <span className="text-3xl font-semibold text-gray-900">{f.price}</span>
                {f.unit && <span className="text-gray-600"> {f.unit}</span>}
              </p>
              <p className="text-gray-700 mt-3">{f.description}</p>
            </li>
          ))}
        </ul>
        <p className="text-gray-600 mt-6">
          The Department of Health sets which supervision hours count toward each license. Check the current
          requirements for yours, and bring any questions to our first conversation.
        </p>
      </Section>

      <Section title="Areas of focus" className="pt-14">
        <ul className="flex flex-wrap gap-3">
          {FOCUS.map((f) => (
            <li key={f.label}>
              {f.to ? (
                <Link
                  to={f.to}
                  className="inline-block rounded-full bg-white border border-sky-200 text-sky-800 px-4 py-2 hover:border-sky-400"
                >
                  {f.label}
                </Link>
              ) : (
                <span className="inline-block rounded-full bg-white border border-gray-200 text-gray-700 px-4 py-2">
                  {f.label}
                </span>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="About your supervisor" className="pt-14">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8 flex flex-col sm:flex-row gap-6 items-start">
          <img
            src={providerPhoto({ name: 'Ryne Evans' })}
            alt="Ryne Evans"
            width={275}
            height={325}
            className="w-[165px] h-[195px] rounded-2xl object-cover shadow-sm shrink-0"
          />
          <div className="space-y-4 text-lg text-gray-700 leading-relaxed">
            <p>
              Ryne Evans, MA, LMFT, started Mindful Way in 2020 and has grown it into a queer-owned group practice
              in Seattle’s University District, where Ryne also supervises the practice’s student interns.
            </p>
            <p>
              Ryne works from a relational and psychodynamic lens, seeing clients as part of a larger system
              rather than just as individuals.
            </p>
            <Link to="/providers/ryne-evans" className="inline-block text-sky-700 underline font-semibold">
              Read Ryne’s full profile
            </Link>
          </div>
        </div>
      </Section>

      <Section title="Getting started" className="pt-14">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8">
          <p className="text-lg text-gray-700">
            Email us with your license type, roughly how many hours you have left, and what you’re hoping to get
            from supervision. We’ll set up a time to talk and see if it’s a good fit.
          </p>
          <a
            href={INQUIRY}
            className="inline-block mt-6 bg-sky-700 text-white font-semibold py-3 px-8 rounded-lg shadow hover:bg-sky-800 transition"
          >
            Email {EMAIL}
          </a>
          <p className="text-gray-600 mt-6">
            Looking for a job or internship instead?{' '}
            <Link to="/join-our-team" className="text-sky-700 underline font-semibold">
              See our openings
            </Link>
            .
          </p>
        </div>
      </Section>
    </div>
  );
}
