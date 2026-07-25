import { Link, useNavigate } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  TrendingUp,
  Award,
  Users,
  CheckCircle,
  ArrowRight,
  Star,
  Globe,
  Clock,
  Shield,
  ChevronDown,
  ChevronUp,
  FileText,
  Calendar,
  Search,
  User,
  Mail,
} from "lucide-react";
import AuthContext from "../context/AuthContext";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const features = [
  {
    icon: <BookOpen className="w-8 h-8 text-indigo-500 dark:text-indigo-400" />,
    title: "Reading Practice",
    description:
      "Access hundreds of reading passages with instant answer checking and detailed explanations for every question type.",
    color: "bg-indigo-50 dark:bg-indigo-900/20",
  },
  {
    icon: (
      <Headphones className="w-8 h-8 text-purple-500 dark:text-purple-400" />
    ),
    title: "Listening Tests",
    description:
      "Real exam-like audio recordings with diverse accents. Practice section-by-section or take full mock tests.",
    color: "bg-purple-50 dark:bg-purple-900/20",
  },
  {
    icon: <PenTool className="w-8 h-8 text-pink-500 dark:text-pink-400" />,
    title: "Writing Assistant",
    description:
      "Get instant AI grading for Task 1 and Task 2. detailed feedback on grammar, vocabulary, coherence, and task response.",
    color: "bg-pink-50 dark:bg-pink-900/20",
  },
  {
    icon: <Mic className="w-8 h-8 text-orange-500 dark:text-orange-400" />,
    title: "Speaking Partner",
    description:
      "Practice with our AI examiner. Record your answers, get transcribed feedback, and improve your pronunciation.",
    color: "bg-orange-50 dark:bg-orange-900/20",
  },
];

const stats = [
  { number: "20,000+", label: "Active Users", icon: Users },
  { number: "150,000+", label: "Tests Taken", icon: FileText },
  { number: "Band 7.5", label: "Average Score", icon: Award },
  { number: "98%", label: "Success Rate", icon: TrendingUp },
];

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Student, Canada",
    content:
      "I jumped from Band 6.0 to 7.5 in just 3 weeks! The AI writing feedback is incredible—it's like having a private tutor 24/7.",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
  },
  {
    name: "Mohammed Ali",
    role: "Professional, UK",
    content:
      "The speaking practice module helped me overcome my nervousness. Real-time feedback on my pronunciation was a game changer.",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    name: "Liu Wei",
    role: "Student, Australia",
    content:
      "Detailed explanations for reading answers helped me understand my mistakes. Highly recommended for anyone serious about IELTS.",
    image: "https://randomuser.me/api/portraits/men/85.jpg",
  },
];

const faqs = [
  {
    question: "Is the content updated for the latest IELTS format?",
    answer:
      "Yes! We constantly update our test materials to reflect the latest IELTS Academic and General Training exam patterns.",
  },
  {
    question: "How accurate is the AI grading?",
    answer:
      "Our AI is trained on thousands of real examiner-graded essays and speaking samples. It provides scores with 95% accuracy compared to human examiners.",
  },
  {
    question: "Can I use it on my mobile phone?",
    answer:
      "Absolutely. Our platform is fully responsive and works perfectly on smartphones, tablets, and desktop computers.",
  },
  {
    question: "Do you offer a free trial?",
    answer:
      "Yes, you can sign up for free and access a limited number of practice tests and AI evaluations to see how it works before upgrading.",
  },
];

const FaqItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-all duration-300 hover:shadow-md">
      <button
        className="w-full px-6 py-5 text-left flex justify-between items-center gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-inset"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-base font-semibold text-gray-900 dark:text-white">
          {question}
        </span>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isOpen ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rotate-180' : 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400'}`}>
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <div className="px-6 pb-5">
          <div className="pt-2 border-t border-gray-100 dark:border-slate-700">
            <p className="pt-3 text-gray-600 dark:text-gray-300 leading-relaxed text-sm">
              {answer}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const Home = () => {
  const { user } = useContext(AuthContext);
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeGraduate, setActiveGraduate] = useState(0);

  const graduates = [
    {
      name: "Ariana",
      role: "Graduate • Canada",
      band: "8.0",
      image: "https://randomuser.me/api/portraits/women/44.jpg",
      highlight: "Placed at a top firm",
    },
    {
      name: "Samir",
      role: "Graduate • UK",
      band: "7.5",
      image: "https://randomuser.me/api/portraits/men/32.jpg",
      highlight: "Started a new role",
    },
    {
      name: "Wei",
      role: "Graduate • Australia",
      band: "8.5",
      image: "https://randomuser.me/api/portraits/men/85.jpg",
      highlight: "University admission",
    },
    {
      name: "Nadia",
      role: "Graduate • Germany",
      band: "7.0",
      image: "https://randomuser.me/api/portraits/women/65.jpg",
      highlight: "Visa milestone",
    },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/blogs?search=${encodeURIComponent(searchTerm)}`);
  };

  const handleCategoryClick = (category) => {
    navigate(`/blogs?category=${encodeURIComponent(category)}`);
  };

  const categories = [
    "All",
    "Study Tips",
    "Vocabulary",
    "Grammar",
    "Exam Strategy",
    "Success Stories",
    "News & Updates",
  ];

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await axios.get(
          "http://localhost:8000/api/blogs?published_only=1",
        );
        if (response.data && response.data.data) {
          setBlogPosts(response.data.data.slice(0, 3));
        }
      } catch (error) {
        console.error("Error fetching blog posts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveGraduate((prev) => (prev + 1) % graduates.length);
    }, 3200);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getImageUrl = (imagePath) => {
    if (!imagePath)
      return "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"; // Fallback
    if (imagePath.startsWith("http")) return imagePath;
    return `http://localhost:8000${imagePath}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateString).toLocaleDateString("en-US", options);
  };

  return (
    <div className="bg-white dark:bg-gray-900 overflow-hidden font-sans transition-colors duration-300">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-red-950 via-red-900 to-slate-900 dark:from-gray-950 dark:via-red-950 dark:to-slate-950 text-white min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-blob"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-red-400 rounded-full mix-blend-overlay filter blur-3xl animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-rose-400 rounded-full mix-blend-overlay filter blur-3xl animate-blob animation-delay-4000"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full py-12 pt-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
              className="text-center lg:text-left"
            >
              <motion.div
                variants={fadeInUp}
                className="inline-block px-4 py-1.5 rounded-full bg-red-800/50 border border-red-500/40 text-red-100 text-sm font-medium mb-6 backdrop-blur-sm"
              >
                🚀 Practice smarter. Score higher.
              </motion.div>
              <motion.h1
                variants={fadeInUp}
                className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-tight mb-6 text-white"
              >
                Achieve Your Dream{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-200 to-rose-200">
                  Band 8+
                </span>
              </motion.h1>
              <motion.p
                variants={fadeInUp}
                className="text-xl text-red-100/90 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
              >
                Master Listening, Reading, Writing, and Speaking with realistic
                mock tests, smart feedback, and personalized practice.
              </motion.p>
              <motion.div
                variants={fadeInUp}
                className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
              >
                {user ? (
                  <Link
                    to="/dashboard"
                    className="px-8 py-4 bg-white text-red-900 rounded-full font-bold text-lg hover:bg-red-50 transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
                  >
                    Go to Dashboard <ArrowRight size={20} />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="px-8 py-4 bg-white text-red-900 rounded-full font-bold text-lg hover:bg-red-50 transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
                    >
                      Start Free Trial <ArrowRight size={20} />
                    </Link>
                    <Link
                      to="/login"
                      className="px-8 py-4 bg-transparent border-2 border-white/30 text-white rounded-full font-bold text-lg hover:bg-white/10 transition-all flex items-center justify-center"
                    >
                      Log In
                    </Link>
                  </>
                )}
              </motion.div>
              <motion.div
                variants={fadeInUp}
                className="mt-12 flex flex-wrap items-center justify-center lg:justify-start gap-y-4 gap-x-8 text-sm font-medium text-red-100 bg-red-900/30 p-4 rounded-2xl backdrop-blur-sm border border-red-700/30 inline-flex"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle size={18} className="text-green-400" />{" "}
                  <span>No Credit Card</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle size={18} className="text-green-400" />{" "}
                  <span>AI Instant Grading</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle size={18} className="text-green-400" />{" "}
                  <span>20+ Mock Tests</span>
                </div>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative mt-10 lg:mt-0"
            >
              <div className="relative z-10 bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-2xl">
                <div className="flex items-center justify-between mb-5">
                  <div className="text-white font-extrabold text-lg">
                    Graduate Success
                  </div>
                  <div className="bg-white/10 text-white px-3 py-1 rounded-full text-xs font-extrabold border border-white/10">
                    Launch stories
                  </div>
                </div>

                <div className="relative h-[220px]">
                  {graduates.map((g, idx) => (
                    <motion.div
                      key={g.name}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{
                        opacity: idx === activeGraduate ? 1 : 0,
                        y: idx === activeGraduate ? 0 : 10,
                      }}
                      transition={{ duration: 0.45 }}
                      className={`absolute inset-0 ${idx === activeGraduate ? "pointer-events-auto" : "pointer-events-none"}`}
                      aria-hidden={idx !== activeGraduate}
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={g.image}
                          alt={`${g.name} profile`}
                          loading="lazy"
                          className="h-14 w-14 rounded-2xl object-cover border border-white/20"
                        />
                        <div className="min-w-0">
                          <div className="text-white font-extrabold truncate">
                            {g.name}
                          </div>
                          <div className="text-red-100/80 text-xs font-semibold truncate">
                            {g.role}
                          </div>
                        </div>
                        <div className="ml-auto bg-emerald-500/15 text-emerald-200 px-3 py-1 rounded-full text-xs font-extrabold border border-emerald-500/25">
                          Band {g.band}
                        </div>
                      </div>

                      <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-red-100/80">
                          Outcome
                        </div>
                        <div className="mt-1 text-white font-extrabold text-xl">
                          {g.highlight}
                        </div>
                        <div className="mt-4 h-2 rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full bg-red-300 w-[88%]" />
                        </div>
                        <div className="mt-3 text-xs text-red-100/80">
                          New profile every few seconds
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {graduates.slice(0, 3).map((g) => (
                      <img
                        key={g.name}
                        src={g.image}
                        alt=""
                        loading="lazy"
                        className="h-8 w-8 rounded-full border-2 border-slate-900/40 object-cover"
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    {graduates.map((_, idx) => (
                      <button
                        key={`dot-${idx}`}
                        type="button"
                        onClick={() => setActiveGraduate(idx)}
                        className={`h-2.5 w-2.5 rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                          idx === activeGraduate
                            ? "bg-white border-white"
                            : "bg-white/20 border-white/30 hover:bg-white/40"
                        }`}
                        aria-label={`Show graduate ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white dark:bg-gray-900 relative z-10 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="relative group bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700 hover:border-indigo-100 dark:hover:border-indigo-900 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
              >
                <div className="absolute -right-6 -top-6 opacity-5 group-hover:opacity-10 transition-opacity duration-500 rotate-12">
                  <stat.icon
                    size={120}
                    className="text-indigo-600 dark:text-indigo-400"
                  />
                </div>

                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300 shadow-sm">
                    <stat.icon size={24} />
                  </div>
                  <div className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1 tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {stat.number}
                  </div>
                  <div className="text-gray-500 dark:text-gray-400 font-semibold text-xs uppercase tracking-wider">
                    {stat.label}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gray-50 dark:bg-gray-800/50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-base text-indigo-600 dark:text-indigo-400 font-semibold tracking-wide uppercase">
              Why Choose Us
            </h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              All-in-One IELTS Preparation
            </p>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 dark:text-gray-400 mx-auto">
              Comprehensive tools designed to help you improve every aspect of
              your English proficiency.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl shadow-gray-200/50 dark:shadow-none p-8 hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700"
              >
                <div
                  className={`w-14 h-14 ${feature.color} rounded-xl flex items-center justify-center mb-6`}
                >
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-white dark:bg-gray-900 overflow-hidden transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
            <div className="mb-12 lg:mb-0">
              <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl mb-6">
                Your Path to Success
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-10">
                We've simplified the journey to your dream score. Follow our
                proven 3-step process to master the exam.
              </p>

              <div className="space-y-8">
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 font-bold text-xl">
                      1
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      Take a Diagnostic Test
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400">
                      Identify your strengths and weaknesses with our AI-powered
                      assessment tool.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 font-bold text-xl">
                      2
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      Practice & Improve
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400">
                      Work on targeted exercises with instant feedback to boost
                      your skills rapidly.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 font-bold text-xl">
                      3
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      Achieve Your Target
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400">
                      Take full mock exams to build confidence and ensure you're
                      ready for test day.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-indigo-600 rounded-3xl rotate-3 opacity-10 dark:opacity-20"></div>
              <img
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1471&q=80"
                alt="Students studying"
                className="relative rounded-3xl shadow-2xl w-full object-cover h-[500px]"
              />

              {/* Floating Badge */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="absolute bottom-10 left-[-20px] bg-white dark:bg-gray-800 p-4 rounded-xl shadow-xl max-w-xs border border-gray-100 dark:border-gray-700"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex -space-x-2">
                    <img
                      className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-700"
                      src="https://randomuser.me/api/portraits/women/65.jpg"
                      alt=""
                    />
                    <img
                      className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-700"
                      src="https://randomuser.me/api/portraits/men/32.jpg"
                      alt=""
                    />
                    <img
                      className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-700"
                      src="https://randomuser.me/api/portraits/women/12.jpg"
                      alt=""
                    />
                  </div>
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-200">
                    10k+ Students
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Joined in the last month to improve their IELTS score.
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-indigo-900 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-indigo-500 rounded-full mix-blend-overlay filter blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-64 h-64 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold sm:text-4xl mb-4">
              Loved by Students Worldwide
            </h2>
            <p className="text-indigo-200 max-w-2xl mx-auto text-lg">
              Join thousands of successful students who have achieved their
              migration and study abroad dreams.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white/10 backdrop-blur-md border border-white/10 p-8 rounded-2xl hover:bg-white/15 transition-colors"
              >
                <div className="flex items-center gap-1 text-yellow-400 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" />
                  ))}
                </div>
                <p className="text-lg text-gray-100 italic mb-6">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full border-2 border-indigo-400"
                  />
                  <div>
                    <div className="font-bold text-white">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-indigo-300">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Study Blog Section */}
      <section className="bg-gray-50 dark:bg-gray-800/50 pb-24 transition-colors duration-300">
        {/* Header */}
        <div className="bg-indigo-900 dark:bg-gray-950 text-white py-16 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-extrabold sm:text-4xl mb-4">
              Latest from our Study Blog
            </h2>
            <p className="text-xl text-indigo-200 max-w-2xl mx-auto">
              Expert tips, exam strategies, and success stories to help you
              prepare smarter.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
          {/* Search and Filter */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-12 transition-colors duration-300">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              {/* Categories */}
              <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto scrollbar-hide">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => handleCategoryClick(category)}
                    className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* Search */}
              <form onSubmit={handleSearch} className="relative w-full md:w-72">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-colors duration-300"
                />
              </form>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {loading ? (
              <div className="col-span-3 flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600"></div>
              </div>
            ) : blogPosts.length > 0 ? (
              blogPosts.map((post, index) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-full border border-gray-100 dark:border-gray-700 group"
                >
                  <div className="h-48 overflow-hidden relative">
                    <img
                      src={getImageUrl(post.image)}
                      alt={post.title}
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-indigo-600 dark:text-indigo-400 shadow-sm">
                        {post.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {formatDate(post.published_at || post.created_at)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {post.read_time || "5 min read"}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      <Link to={`/blogs/${post.id}`}>{post.title}</Link>
                    </h3>

                    <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3 text-sm flex-1">
                      {post.excerpt}
                    </p>

                    <div className="pt-4 border-t border-gray-50 dark:border-gray-700 flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                          {post.author ? post.author.charAt(0) : "A"}
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {post.author || "Admin"}
                        </span>
                      </div>
                      <Link
                        to={`/blogs/${post.id}`}
                        className="text-indigo-600 dark:text-indigo-400 font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all"
                      >
                        Read More <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))
            ) : (
              <div className="col-span-3 text-center text-gray-500 dark:text-gray-400 py-12">
                <p className="text-lg">
                  No blog posts available at the moment.
                </p>
              </div>
            )}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/blogs"
              className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-full text-white bg-indigo-600 hover:bg-indigo-700 md:text-lg transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              View All Articles <ArrowRight className="ml-2" size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-gradient-to-b from-indigo-50 to-white dark:from-slate-900 dark:to-slate-950 transition-colors duration-300">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Everything you need to know about our platform and IELTS
              preparation.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <FaqItem
                key={index}
                question={faq.question}
                answer={faq.answer}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section - New Addition */}
      <section className="py-24 bg-white dark:bg-gray-900 transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-br from-red-600 via-rose-600 to-red-700 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden shadow-2xl"
          >
            {/* Background decorative elements */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white rounded-full opacity-10 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-rose-400 rounded-full opacity-10 blur-3xl"></div>

            <div className="relative z-10">
              <div className="mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm mb-4">
                  <Mail className="text-white" size={32} />
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
                  Stay Ahead of the Curve
                </h2>
                <p className="text-red-100 text-lg max-w-2xl mx-auto">
                  Join 20,000+ students receiving weekly IELTS tips, practice
                  materials, and exclusive study resources.
                </p>
              </div>

              <form className="max-w-md mx-auto">
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    placeholder="Enter your email address"
                    required
                    className="flex-1 px-6 py-4 rounded-full bg-white/95 backdrop-blur-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-white/50 text-base font-medium shadow-lg min-w-0"
                    aria-label="Email for newsletter subscription"
                  />
                  <button
                    type="submit"
                    className="px-8 py-4 bg-gray-900 hover:bg-black text-white rounded-full font-bold text-base transition-all shadow-lg hover:shadow-xl transform hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50 whitespace-nowrap min-h-[56px]"
                  >
                    Subscribe Free
                  </button>
                </div>
                <p className="mt-4 text-sm text-red-100/80">
                  ✓ Free forever • ✓ Unsubscribe anytime • ✓ No spam, guaranteed
                </p>
              </form>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800/50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700 rounded-3xl p-8 md:p-16 text-center md:text-left relative overflow-hidden shadow-2xl"
          >
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-indigo-400 rounded-full opacity-30 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-purple-500 rounded-full opacity-30 blur-3xl"></div>

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-semibold mb-6">
                  <Award size={18} />
                  <span>Trusted by 20,000+ students</span>
                </div>
                <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
                  Ready to Achieve Your Dream Band Score?
                </h2>
                <p className="text-indigo-100 text-lg mb-6">
                  Start your journey today with our 7-day free trial. Access all
                  features, no credit card required.
                </p>
                <div className="flex flex-wrap gap-4 text-sm text-indigo-100">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={18} className="text-green-300" />
                    <span>Full access to all tests</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={18} className="text-green-300" />
                    <span>AI-powered feedback</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={18} className="text-green-300" />
                    <span>Cancel anytime</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-4 flex-shrink-0">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-indigo-600 rounded-full font-bold text-lg hover:bg-indigo-50 transition-all shadow-2xl hover:shadow-3xl transform hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50 min-w-[240px] min-h-[56px]"
                >
                  Get Started Free <ArrowRight size={20} />
                </Link>
                <Link
                  to="/pricing"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent border-2 border-white/40 text-white rounded-full font-bold text-lg hover:bg-white/10 hover:border-white/60 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50 min-w-[240px] min-h-[56px]"
                >
                  View Pricing
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
