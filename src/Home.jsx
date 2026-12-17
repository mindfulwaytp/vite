import React from 'react';
import therapyOffice from './assets/therapy-office.avif';
import therapyScene from './assets/therapy-scene.avif';
import { Link } from 'react-router-dom';
import SEO from './components/SEO';
import { organizationJsonLd } from './data/organization';

function Home() {
  return (
    <>
    <SEO
      title="Autism & ADHD Affirming Therapy | Seattle & Telehealth in WA | Mindful Way Therapy"
      description="Neurodivergent- and LGBTQ+ -affirming therapy and autism assessments for teens & adults. In the U-District and by telehealth statewide. Apple Health accepted."
      canonical="/"
      jsonLd={{ '@context': 'https://schema.org', ...organizationJsonLd }}
    />
      {/* Hero Section */}
      <section className="flex flex-col md:flex-row items-center justify-between gap-6 px-6 mt-20 md:px-12 py-5 bg-brand-100">
        <div className="md:w-1/2 text-center md:text-center">
          <h1 className="text-4xl md:text-4xl font-extrabold text-gray-900 mb-4">
            Autism, ADHD &amp; LGBTQ+ Affirming Therapy | Seattle & WA
          </h1>
          <p className="text-2xl text-gray-700 leading-relaxed mb-4">
            Welcome to Mindful Way Therapy — compassionate, trauma-informed care for individuals,
            couples, and families, in person and by telehealth across Washington.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 mt-6 mb-2">
            <Link
              to="/find-my-match"
              className="bg-sky-700 hover:bg-sky-800 text-white font-semibold py-3 px-8 rounded-lg shadow transition"
            >
              Find my match
            </Link>
            <Link
              to="/providers"
              className="bg-white border border-sky-700 text-sky-800 hover:bg-sky-50 font-semibold py-3 px-8 rounded-lg shadow-sm transition"
            >
              Meet our providers
            </Link>
          </div>
        </div>

        <div className="md:w-1/2">
          <img
            src={therapyScene}
            alt="therapy scene"
            className="rounded-lg shadow-md w-full h-auto object-cover"
          />
        </div>
      </section>

      {/* About Section */}
      <section className="flex flex-col md:flex-row items-start gap-10 px-6 md:px-12 py-20 bg-white">
        <div className="md:w-1/2">
          <img
            src={therapyOffice}
            alt="Mindful Way Therapy office interior"
            className="rounded-lg shadow-lg w-[900px] h-[900px] object-cover"
          />
        </div>

        <div className="md:w-1/2 space-y-4">
          <h2 className="text-3xl font-bold text-center text-sky-700">About Us</h2>

          <p className="text-lg text-gray-700">
            At Mindful Way Therapy, we offer affirming, trauma-informed care with a focus on the lived
            experiences of LGBTQ+ and neurodivergent people — autistic adults, people with ADHD,
          and their families. Many of our providers are members of these communities
            themselves, or have close connections that inform their work. Under the direction of Practice Owner, Ryne Evans, MA, LMFT,
            our providers are committed to providing care that is affirming and culturally sensitive. We know how painful it can feel
            to be misunderstood in a healthcare setting — and we are committed to doing it differently.
          </p>

          <h3 className="text-2xl font-semibold text-sky-700">Why Choose Us?</h3>
          <ul className="list-disc list-outside ml-6 text-gray-700 mb-6 space-y-2 text-lg">
            <li>We're not just affirming, we are part of your community. At Mindful Way, many of our providers are part of
              the communities we serve or have deep personal connections to these identities. We bring lived experiences, not just
              training to the therapy room.</li>
            <li>Experienced therapists who understand the challenges you're facing</li>
            <li>Safe and supportive environment where you can explore your thoughts and feelings</li>
            <li>Commitment to inclusivity and understanding of neurodiversity</li>
            <li>Flexible scheduling options to accommodate your lifestyle</li>
          </ul>

          <div className="flex flex-col sm:flex-row gap-4 pt-6 items-center justify-center">
            <Link
              to="/providers"
              className="px-5 py-3 border border-gray-400 rounded-lg text-gray-800 hover:border-sky-500 hover:text-sky-700 transition inline-flex items-center gap-2"
            >
              <span>👥</span> Our Providers
            </Link>
            <Link
              to="/rates-fees"
              className="px-5 py-3 border border-gray-400 rounded-lg text-gray-800 hover:border-sky-500 hover:text-sky-700 transition inline-flex items-center gap-2"
            >
              <span>💰</span> Our Rates and Fees
            </Link>
            <Link
              to="/services"
              className="px-5 py-3 border border-gray-400 rounded-lg text-gray-800 hover:border-sky-500 hover:text-sky-700 transition inline-flex items-center gap-2"
            >
              <span>📋</span> Services
            </Link>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="gap-10 px-6 md:px-12 bg-gray-100 pt-12">
        <div>
          <h2 className="text-center text-3xl font-bold text-sky-700">Our Services & Specialties</h2>
        </div>
      </section>

      <section className="flex flex-col md:flex-row px-2 md:px-1 pb-12 mb-20 bg-gray-100">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16 items-start">
          {/* Row 1, Col 1 */}
          <div className="flex flex-col space-y-2">
            <div className="flex items-start gap-2"></div>
            <Link to="/services">
            <h2 className="text-2xl font-bold text-center text-gray-700 leading-snug hover:text-sky-700 hover:underline transition-colors">Services</h2>
            </Link>
          <ul className="list-disc list-outside ml-2 text-gray-700 mb-6 space-y-2 text-lg">
              <li>
                <span className="font-bold text-gray-700">Individual Therapy:</span>
                <span className="font-normal text-gray-700"> Support for a wide variety of challenges, including anxiety, depression, identity exploration, relationships and more.</span>
              </li>
              <li>
                <span className="font-bold text-gray-700">Couples and Family Therapy:</span>
                <span className="font-normal text-gray-700"> Help navigating conflict, communication, and deeper connection.</span>
              </li>
              <li>
                <span className="font-bold text-gray-700">ADHD & Autism Evaluations:</span>
                <span className="font-normal text-gray-700"> Affirming assessments focused on insight, not diagnosis alone.</span>
              </li>
              <li>
                <span className="font-bold text-gray-700">Surgery and Gender-Affirming Letters:</span>
                <span className="font-normal text-gray-700"> Respectful documentation for clients seeking medical transition support.</span>
              </li>
            </ul>
        </div>

        {/* Row 1, Col 2 */}
        <div className="flex flex-col space-y-2">
            <div className="flex items-start gap-2"></div>
            <h2 className="text-2xl font-bold text-center text-gray-700">Specializations</h2>
            <ul className="list-disc list-outside ml-2 text-gray-700 mb-6 space-y-2 text-lg">
              <li>
                <span className="font-bold text-gray-700">Neurodiverse Affirming Therapy:</span> Affirming therapy for autism, ADHD, executive functioning differences, sensory sensitivities, burnout, and identity exploration.</li>
              <li>
                <span className="font-bold text-gray-700">LGBTQ+ Mental Health Support:</span> Queer, transgender, nonbinary, and gender-diverse clients navigating identity, relationships, and life transitions</li>
              <li>
                <span className="font-bold text-gray-700">Autism & ADHD Evaluations:</span> Comprehensive affirming assessments for teens and adults seeking clarity around their neurodivergent identity</li>
              <li>
                <span className="font-bold text-gray-700">Non-Monogamy and Other Relationship Styles:</span> Inclusive care for individuals, couples, and constellations exploring consensual non-monogamy, and alternative structures</li>
            </ul>
          </div>
      </div>
      </section>
    </>
  );
}

export default Home;