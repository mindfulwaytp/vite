import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import heroBg from '../assets/hero-bg.jpg';
import RebrandBanner from './RebrandBanner';

export default function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showHeader, setShowHeader] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Providers', path: '/providers' },
    {
      // Hub menu: points at landing pages rather than listing every leaf. Each
      // landing page does the work of explaining and listing its own children,
      // which keeps the nav short and gives those pages a reason to exist.
      label: 'How We Help',
      path: '/how-we-help',
      subMenu: [
        { label: 'Services', path: '/services' },
        { label: 'Specialties', path: '/specialties' },
        { label: 'Insurance & Rates', path: '/rates-fees' },
        { label: 'Help Paying for Therapy', path: '/affording-therapy' },
        { label: 'Neurodivergent Resources', path: '/resources' },
      ],
    },
    {
      label: 'For Clinicians',
      path: '/join-our-team',
      subMenu: [
        { label: 'Jobs & Internships', path: '/join-our-team' },
        { label: 'Clinical Supervision', path: '/clinical-supervision' },
      ],
    },
    { label: 'Blog', path: '/blog' },
    { label: 'Get Started', path: '/contact' },
    {
      label: 'Client Portal',
      path: 'https://mindfulwaytherapyintouch.insynchcs.com/',
      external: true,
    },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setShowHeader(false);
      } else {
        setShowHeader(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  return (
    <>
      {/* Hero Image Block: same shape as the photo (1600 × 659), so wide screens show
          all of it. minHeight keeps it from shrinking to a sliver on phones, where
          the sides get cropped instead. */}
      <div
        className="w-full"
        style={{
          aspectRatio: '1600 / 659',
          minHeight: '320px',
          backgroundImage: `url(${heroBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'bottom',
          backgroundRepeat: 'no-repeat',
        }}
      ></div>

      {/* Fixed Nav Overlay */}
      <header
        className={`fixed top-0 left-0 w-full z-50 bg-black/30 backdrop-blur-none text-white shadow-md transition-transform duration-300 ${
          showHeader ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <RebrandBanner />
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col">
          {/* Logo and Hamburger */}
          <div className="flex justify-between items-center">
            <div className="text-2xl md:text-3xl uppercase font-serif font-bold">
              Mindful Way Therapy, PLLC
            </div>

            <button
              className="md:hidden focus:outline-none"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation"
            >
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
 

          {/* Desktop Nav */}
          <nav className="hidden md:flex flex-wrap gap-8 mt-4 md:text-lg font-serif font-semibold relative">
            {navItems.map((item, idx) =>
              item.subMenu ? (
                <div key={idx} className="relative group">
                  <Link
                    to={item.path}
                    className={`hover:text-sky-400 transition inline-block ${
                      location.pathname === item.path || item.subMenu.some(sub => location.pathname.startsWith(sub.path))
                        ? 'underline underline-offset-4'
                        : ''
                    }`}
                  >
                    {item.label}
                  </Link>
                  <div className="absolute top-full left-0 mt-3 bg-white text-black rounded-2xl shadow-xl opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 z-50 min-w-[280px] py-3 px-2">
                    {item.subMenu.map((subItem, subIdx) => (
                      <Link
                        key={subIdx}
                        to={subItem.path}
                        className={`block px-4 py-2 text-sm hover:bg-sky-100 hover:text-sky-400 ${
                          location.pathname.startsWith(subItem.path)
                            ? 'font-semibold text-sky-400'
                            : ''
                        }`}
                      >
                        {subItem.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : item.path.startsWith('/') ? (
                <Link
                  key={idx}
                  to={item.path}
                  className={`hover:text-sky-400 transition ${
                    location.pathname === item.path ? 'underline underline-offset-4' : ''
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={idx}
                  href={item.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-sky-200 transition"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <nav aria-label="Mobile menu" className="fixed top-0 left-0 right-0 bg-white text-black z-50 px-6 py-8 text-lg shadow-md max-h-[90vh] overflow-y-auto rounded-b-xl transition-all duration-300 flex flex-col space-y-6 pt-[80px]">
          <button
            className="self-end text-3xl mb-4"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            &times;
          </button>

          {navItems.map((item, idx) =>
            item.subMenu ? (
              <div key={idx} className="flex flex-col space-y-2">
                <Link
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-semibold text-lg border-b border-gray-200 pb-2"
                >
                  {item.label}
                </Link>
                {item.subMenu.map((subItem, subIdx) => (
                  <Link
                    key={subIdx}
                    to={subItem.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className="ml-4 text-base text-gray-700 border-b border-gray-100 pb-2"
                  >
                    {subItem.label}
                  </Link>
                ))}
              </div>
            ) : item.path.startsWith('/') ? (
              <Link
                key={idx}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className="border-b pb-3 border-gray-200"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={idx}
                href={item.path}
                target="_blank"
                rel="noopener noreferrer"
                className="border-b pb-3 border-gray-200"
              >
                {item.label}
              </a>
            )
          )}
        </nav>
      )}
    </>
  );
}
