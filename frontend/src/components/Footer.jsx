import { Link } from "react-router-dom";
import { useState } from "react";
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Youtube,
  GraduationCap,
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle,
} from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setTimeout(() => {
      setSubscribed(true);
      setLoading(false);
      setEmail("");
      setTimeout(() => setSubscribed(false), 5000);
    }, 1000);
  };

  const socialLinks = [
    { icon: <Facebook size={18} />, href: "#", label: "Facebook" },
    { icon: <Twitter size={18} />, href: "#", label: "Twitter" },
    { icon: <Instagram size={18} />, href: "#", label: "Instagram" },
    { icon: <Linkedin size={18} />, href: "#", label: "LinkedIn" },
    { icon: <Youtube size={18} />, href: "#", label: "YouTube" },
  ];

  const platformLinks = [
    { label: "Mock Tests", to: "/tests" },
    { label: "Band Calculator", to: "/tools/band-calculator" },
    { label: "Help Center", to: "/help" },
    { label: "Upgrade to Pro", to: "/pricing" },
  ];

  const resourceLinks = [
    { label: "Resources", to: "/resources" },
    { label: "Vocabulary", to: "/vocabulary" },
    { label: "Blog", to: "/blogs" },
    { label: "Study Tips", to: "/blogs?category=Study+Tips" },
  ];

  const companyLinks = [
    { label: "About", to: "/about" },
    { label: "Careers", to: "/careers" },
    { label: "Contact", to: "/contact" },
    { label: "Press Kit", to: "/press" },
  ];

  const legalLinks = [
    { label: "Privacy Policy", to: "/privacy" },
    { label: "Terms of Service", to: "/terms" },
    { label: "Cookie Policy", to: "/cookies" },
    { label: "Accessibility", to: "/accessibility" },
  ];

  return (
    <footer className="bg-slate-950 dark:bg-gray-950 text-white transition-colors duration-300">
      {/* Top gradient line */}
      <div className="h-1 bg-gradient-to-r from-red-600 via-rose-500 to-red-600" />

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          
          {/* Links Grid - Takes 8 columns on large screens (LEFT SIDE) */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {/* Platform Links */}
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-wider mb-4 text-white">
                Platform
              </h3>
              <ul className="space-y-3 text-sm text-gray-300">
                {platformLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      to={link.to}
                      className="hover:text-white transition-colors inline-block hover:translate-x-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources Links */}
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-wider mb-4 text-white">
                Resources
              </h3>
              <ul className="space-y-3 text-sm text-gray-300">
                {resourceLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      to={link.to}
                      className="hover:text-white transition-colors inline-block hover:translate-x-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company Links */}
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-wider mb-4 text-white">
                Company
              </h3>
              <ul className="space-y-3 text-sm text-gray-300">
                {companyLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      to={link.to}
                      className="hover:text-white transition-colors inline-block hover:translate-x-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal Links */}
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-wider mb-4 text-white">
                Legal
              </h3>
              <ul className="space-y-3 text-sm text-gray-300">
                {legalLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      to={link.to}
                      className="hover:text-white transition-colors inline-block hover:translate-x-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Brand, Social, Contact - Takes 4 columns on large screens (RIGHT SIDE) */}
          <div className="lg:col-span-4 space-y-5">
            {/* Logo and Description */}
            <div>
              <Link
                to="/"
                className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-lg w-fit"
                aria-label="Go to homepage"
              >
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-white to-red-100 text-red-700 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                  <GraduationCap size={22} />
                </div>
                <div className="font-extrabold text-xl tracking-tight">
                  EASY <span className="text-red-400">IELTS</span>
                </div>
              </Link>
              <p className="mt-3 text-sm leading-relaxed text-gray-300">
                Practice smarter with realistic mock tests, AI-powered feedback,
                and comprehensive tools to reach your target band score.
              </p>
            </div>

            {/* Newsletter Subscription */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider mb-2 flex items-center gap-2">
                <Mail size={16} className="text-red-400" />
                Newsletter
              </h3>
              <p className="text-xs text-gray-300 mb-3">
                Get weekly study tips delivered to your inbox.
              </p>

              {subscribed ? (
                <div className="flex items-center gap-2 text-green-400 bg-green-400/10 px-4 py-2 rounded-lg">
                  <CheckCircle size={18} />
                  <span className="text-sm font-semibold">Subscribed!</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email"
                    required
                    className="flex-1 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm transition-all min-w-0"
                    aria-label="Email address for newsletter"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 min-w-[40px] justify-center"
                    aria-label="Subscribe to newsletter"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Social Media Links - FOLLOW US */}
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-wider mb-3">
                Follow Us
              </h3>
              <div className="flex items-center gap-3">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.href}
                    className="h-9 w-9 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center hover:bg-red-600 hover:border-red-500/40 transition-all duration-300 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    aria-label={social.label}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-2 text-sm text-gray-300 pt-2 border-t border-white/10">
              <a
                href="mailto:support@easyielts.com"
                className="flex items-center gap-2 hover:text-white transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded w-fit"
              >
                <Mail
                  size={14}
                  className="text-red-400 group-hover:scale-110 transition-transform"
                />
                support@easyielts.com
              </a>
              <a
                href="tel:+1234567890"
                className="flex items-center gap-2 hover:text-white transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded w-fit"
              >
                <Phone
                  size={14}
                  className="text-red-400 group-hover:scale-110 transition-transform"
                />
                +1 (234) 567-890
              </a>
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-red-400 flex-shrink-0" />
                <span className="text-xs">123 Education Street, Learning City</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-sm text-gray-400 order-2 sm:order-1">
            &copy; {currentYear} EASY IELTS. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 order-1 sm:order-2">
            <span>Made with ❤️ for IELTS learners worldwide</span>
            <span className="hidden sm:inline">•</span>
            <Link
              to="/contact"
              className="text-gray-200 hover:text-white font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
