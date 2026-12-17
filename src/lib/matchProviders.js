import { POPULATIONS } from './populations.js';

// Scores providers against the "Find my match" quiz answers. Runs entirely in the
// browser on the same parsed provider rows as the directory: answers are never
// stored or sent anywhere.
//
// Specialty tags are free text typed into the admin page (and contain typos such as
// "LGTBQ+"), so concerns match on lowercase keyword fragments rather than exact tags.

export const WHO_OPTIONS = [
  { value: 'me', label: 'Me', hint: 'Individual therapy for an adult' },
  { value: 'teen', label: 'My teen', hint: 'Ages 13 to 18' },
  { value: 'child', label: 'My child', hint: 'Under 13' },
  { value: 'couple', label: 'Me and my partner(s)', hint: 'Couples or relationship therapy' },
  { value: 'family', label: 'My family', hint: 'Family therapy' },
  { value: 'assessment', label: 'An ADHD or autism assessment', hint: 'Evaluation, not ongoing therapy' },
];

export const CONCERNS = [
  { value: 'anxiety', label: 'Anxiety, worry or stress', keywords: ['anxiety', 'ocd'] },
  { value: 'depression', label: 'Feeling down or stuck', keywords: ['depression', 'mood'] },
  { value: 'adhd', label: 'ADHD', keywords: ['adhd'] },
  { value: 'autism', label: 'Autism', keywords: ['autism'] },
  { value: 'trauma', label: 'Trauma or hard past experiences', keywords: ['trauma', 'domestic violence', 'dissociat'] },
  { value: 'relationships', label: 'Relationship struggles', keywords: ['relationship', 'infidelity', 'family conflict'] },
  { value: 'nonmonogamy', label: 'Polyamory or non-monogamy', keywords: ['polyamory', 'non-monogamy'] },
  { value: 'identity', label: 'LGBTQ+ or gender identity', keywords: ['lgbtq', 'lgtbq', 'gender identity'] },
  { value: 'selfesteem', label: 'Self-esteem or body image', keywords: ['self-esteem', 'body'] },
  { value: 'transitions', label: 'Life changes, grief or loss', keywords: ['life transition', 'grief', 'career'] },
  { value: 'health', label: 'Chronic illness or pain', keywords: ['chronic'] },
  { value: 'parenting', label: 'Parenting', keywords: ['parenting'] },
  { value: 'sex', label: 'Sex and intimacy', keywords: ['sex-positive', 'sex therapy'] },
  { value: 'race', label: 'Racial or cultural identity', keywords: ['racial'] },
  { value: 'spirituality', label: 'Spirituality or religious trauma', keywords: ['spiritual', 'religious'] },
];

export const LOCATION_OPTIONS = [
  { value: 'any', label: 'Either works' },
  { value: 'telehealth', label: 'Online (telehealth)' },
  { value: 'inperson', label: 'In person in the U-District' },
];

export const GENDER_OPTIONS = [
  { value: 'any', label: 'No preference' },
  { value: 'Female', label: 'A woman' },
  { value: 'Male', label: 'A man' },
  { value: 'Non-Binary', label: 'A nonbinary therapist' },
];

export const INSURANCE_UNSURE = '__unsure';

// Ages come from the "Ages seen" field. Until a provider's is filled in, fall back
// to what the rest of their row suggests, so the quiz keeps working during rollout.
function seesAge(p, population, fallback) {
  return p.populations.length ? p.populations.includes(population) : fallback(p);
}

// A provider counts as seeing each kind of client if their row says so.
const WHO_FILTERS = {
  me: (p) => p.services.includes('Individual') && seesAge(p, POPULATIONS.adults, () => true),
  teen: (p) => seesAge(p, POPULATIONS.teens, (q) => hasTag(q.specialties, ['teen'])),
  // 'children', not 'child': "Childhood Trauma" is about adult clients.
  child: (p) => seesAge(p, POPULATIONS.children, (q) => hasTag(q.specialties, ['children'])),
  couple: (p) => p.services.includes('Relationships'),
  family: (p) => p.services.includes('Family'),
  assessment: (p) => p.services.includes('Assessments'),
};

function hasTag(tags, keywords) {
  return (tags || []).some((tag) => {
    const t = tag.toLowerCase();
    return keywords.some((k) => t.includes(k));
  });
}

// 'open' sorts first, then 'soon', then 'waitlist'.
function availabilityOf(provider, who) {
  const status = (provider.acceptingClients || '').toLowerCase();
  if (status === 'yes') return 'open';
  if (status === 'assessments only') return who === 'assessment' ? 'open' : 'waitlist';
  if (status === 'starting soon') return 'soon';
  return 'waitlist';
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const WHO_REASON = {
  teen: 'Works with teens',
  child: 'Works with children',
  couple: 'Sees couples and relationships',
  family: 'Sees families',
  assessment: 'Offers ADHD and autism assessments',
};

/**
 * @param providers parsed provider rows (see parseProviderRow)
 * @param answers { who, concerns: string[], insurance, location, gender }
 * @returns { available: Match[], waitlisted: Match[] }, each sorted best first,
 *   where Match = { provider, score, availability, reasons: string[] }
 */
export function matchProviders(providers, answers) {
  const { who, concerns = [], insurance, location, gender } = answers;
  const chosenConcerns = CONCERNS.filter((c) => concerns.includes(c.value));

  const eligible = providers.filter((p) => {
    if (who && WHO_FILTERS[who] && !WHO_FILTERS[who](p)) return false;
    if (insurance && insurance !== INSURANCE_UNSURE && !p.insurance.includes(insurance)) return false;
    if (location === 'inperson' && !p.location.includes('U-District')) return false;
    if (location === 'telehealth' && !p.location.includes('Telehealth')) return false;
    return true;
  });

  // Shuffle before the stable sort so providers with equal scores don't always
  // appear in the same order: otherwise whoever is first in the admin list
  // would win every tie.
  const scored = shuffle(eligible).map((p) => {
    let score = 0;
    const topHits = [];
    const otherHits = [];

    for (const concern of chosenConcerns) {
      if (hasTag(p.topSpecialties, concern.keywords)) {
        score += 3;
        topHits.push(concern.label);
      } else if (hasTag(p.specialties, concern.keywords)) {
        score += 1;
        otherHits.push(concern.label);
      }
    }

    if (gender && gender !== 'any' && p.gender.includes(gender)) score += 2;

    const reasons = [];
    if (WHO_REASON[who]) reasons.push(WHO_REASON[who]);
    if (topHits.length) reasons.push(`Focuses on ${joinList(topHits)}`);
    if (otherHits.length) reasons.push(`Also works with ${joinList(otherHits)}`);
    if (insurance === 'Private Pay') reasons.push('Offers private-pay sessions');
    else if (insurance && insurance !== INSURANCE_UNSURE) reasons.push(`Accepts ${insurance}`);
    if (location === 'inperson') reasons.push('Sees clients in person in the U-District');

    return { provider: p, score, availability: availabilityOf(p, who), reasons };
  });

  const rank = { open: 0, soon: 1, waitlist: 2 };
  scored.sort((a, b) => b.score - a.score || rank[a.availability] - rank[b.availability]);

  return {
    available: scored.filter((m) => m.availability !== 'waitlist'),
    waitlisted: scored.filter((m) => m.availability === 'waitlist'),
  };
}

function joinList(items) {
  const lower = items.map((s) => (/^[A-Z]{2,}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1)));
  if (lower.length <= 1) return lower.join('');
  return `${lower.slice(0, -1).join(', ')} and ${lower[lower.length - 1]}`;
}

const WHO_PHRASE = {
  me: 'see adults',
  teen: 'see teens',
  child: 'see children',
  couple: 'see couples',
  family: 'see families',
  assessment: 'offer assessments',
};

/**
 * When no one matching every answer has openings, says which answer is limiting
 * things and which single change would turn up providers with openings.
 * Only location and insurance are loosened: who therapy is for isn't the
 * client's to change.
 * @returns null when someone already has openings, else
 *   { summary, options: [{ key, text, label, answers }] } (options may be empty)
 */
export function findAlternatives(providers, answers) {
  const openCount = (a) => matchProviders(providers, a).available.length;
  if (openCount(answers) > 0) return null;

  const { who, insurance, location } = answers;
  const options = [];

  if (location === 'inperson' || location === 'telehealth') {
    const other = location === 'inperson' ? 'telehealth' : 'inperson';
    const n = openCount({ ...answers, location: other });
    if (n > 0) {
      options.push({
        key: 'location',
        text: `${countPhrase(n)} ${other === 'telehealth' ? 'by telehealth (online)' : 'in person in the U-District'}.`,
        label: other === 'telehealth' ? 'Show online options' : 'Show in-person options',
        answers: { ...answers, location: other },
      });
    }
  }

  const hasPlan = insurance && insurance !== INSURANCE_UNSURE && insurance !== 'Private Pay';
  if (hasPlan) {
    const n = openCount({ ...answers, insurance: 'Private Pay' });
    if (n > 0) {
      options.push({
        key: 'insurance',
        text: `${countPhrase(n)} if you pay out of pocket.`,
        label: 'Show private-pay options',
        answers: { ...answers, insurance: 'Private Pay' },
      });
    }
  }

  const where = location === 'inperson' ? ' in person' : location === 'telehealth' ? ' online' : '';
  const plan = hasPlan ? ` and take ${insurance}` : '';
  const summary = `None of our therapists who ${WHO_PHRASE[who] || 'match your answers'}${where}${plan} have openings right now.`;

  return { summary, options };
}

function countPhrase(n) {
  return n === 1 ? '1 therapist has openings' : `${n} therapists have openings`;
}
