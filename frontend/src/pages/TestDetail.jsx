import { useState, useEffect } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import {
  Clock,
  BookOpen,
  BarChart,
  Play,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Headphones,
  FileText,
  PenTool,
  Mic,
} from "lucide-react";
import api from "../api/axios";

const TestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isDarkMode } = useTheme();
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);

  const [selectedModule, setSelectedModule] = useState("full");

  useEffect(() => {
    const fetchTest = async () => {
      try {
        const response = await api.get(`/student/tests/${id}`);
        setTest(response.data);
        
        // Check URL query parameter for module
        const params = new URLSearchParams(location.search);
        const moduleParam = params.get('module');
        
        if (moduleParam && ['listening', 'reading', 'writing', 'speaking'].includes(moduleParam)) {
          // Verify the test has this module
          const hasModule = response.data.sections?.some(s => s.type === moduleParam);
          if (hasModule) {
            setSelectedModule(moduleParam);
            // Update document title to show module
            document.title = `${response.data.title} - ${moduleParam.charAt(0).toUpperCase() + moduleParam.slice(1)} Test | IELTS Platform`;
          }
        } else if (response.data.test_format?.startsWith("partial")) {
          const available =
            response.data.sections && response.data.sections.length > 0
              ? response.data.sections[0].type
              : "reading";
          setSelectedModule(available);
        }
      } catch (error) {
        console.error("Error fetching test:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTest();
  }, [id, location.search]);

  // Reset document title on unmount
  useEffect(() => {
    return () => {
      document.title = 'IELTS Platform';
    };
  }, []);

  const handleStartTest = () => {
    // Use URL params when available, fall back to state
    const params = new URLSearchParams(location.search);
    const urlModule = params.get('module');
    const module = (urlModule && ['listening', 'reading', 'writing', 'speaking', 'full'].includes(urlModule)) ? urlModule : selectedModule;
    navigate(`/tests/${id}/take?module=${module}`);
  };

  const getAvailableModules = () => {
    if (!test || !test.sections) return [];
    const modules = new Set();
    test.sections.forEach((s) => {
      if (s.type) modules.add(s.type);
    });
    return Array.from(modules);
  };

  const getSectionIcon = (type) => {
    switch (type) {
      case "listening":
        return <Headphones size={24} className="text-blue-500" />;
      case "reading":
        return <BookOpen size={24} className="text-green-500" />;
      case "writing":
        return <PenTool size={24} className="text-yellow-500" />;
      case "speaking":
        return <Mic size={24} className="text-purple-500" />;
      default:
        return <FileText size={24} className="text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div
        className={`flex items-center justify-center min-h-screen ${isDarkMode ? "bg-slate-900" : "bg-gray-50"}`}
      >
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!test) {
    return (
      <div
        className={`flex flex-col items-center justify-center min-h-screen ${isDarkMode ? "bg-slate-900" : "bg-gray-50"}`}
      >
        <div
          className={`text-xl mb-4 ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}
        >
          Test not found
        </div>
        <Link
          to="/tests"
          className="text-indigo-600 hover:text-indigo-700 font-medium"
        >
          Return to Tests
        </Link>
      </div>
    );
  }

  const countLeafQuestions = (questions = []) => {
    let total = 0;
    for (const q of questions || []) {
      if (q.children && q.children.length > 0) {
        total += q.children.length;
      } else if (q.type !== "group") {
        total += 1;
      }
    }
    return total;
  };

  const getModuleMeta = (type) => {
    const sections = (test.sections || []).filter((s) => s.type === type);
    const duration = sections.reduce(
      (acc, s) => acc + (Number(s.duration_minutes) || 0),
      0,
    );
    const questions = sections.reduce(
      (acc, s) => acc + countLeafQuestions(s.questions || []),
      0,
    );
    return { duration, questions, parts: sections.length };
  };

  const listening = getModuleMeta("listening");
  const reading = getModuleMeta("reading");
  const writing = getModuleMeta("writing");
  const speaking = getModuleMeta("speaking");

  return (
    <div
      className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 ${isDarkMode ? "bg-slate-900" : "bg-gray-50"}`}
    >
      <div className="max-w-4xl mx-auto">
        <Link
          to="/tests"
          className={`inline-flex items-center mb-6 transition-colors ${isDarkMode ? "text-gray-400 hover:text-red-400" : "text-gray-500 hover:text-red-600"}`}
        >
          <ArrowLeft size={18} className="mr-1" /> Back
        </Link>

        {selectedModule !== "full" && (
          <div className={`mb-4 rounded-xl border px-4 py-3 ${isDarkMode ? 'bg-indigo-900/30 border-indigo-700/50' : 'bg-indigo-50 border-indigo-200'}`}>
            <div className={`text-sm font-semibold ${isDarkMode ? 'text-indigo-300' : 'text-indigo-700'}`}>
              {selectedModule.charAt(0).toUpperCase() + selectedModule.slice(1)} Practice Test Selected
            </div>
            <div className={`text-xs mt-1 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
              This test contains only the {selectedModule} section. Click "Start Test" to begin.
            </div>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl border shadow-sm overflow-hidden ${isDarkMode ? "bg-slate-800 border-slate-700" : "bg-white border-gray-200"}`}
        >
          <div className="p-6 border-b border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
              <span
                className={`px-2 py-1 rounded-full ${isDarkMode ? "bg-slate-700 text-gray-200" : "bg-gray-100 text-gray-700"}`}
              >
                {String(test.type || "").toUpperCase()}
              </span>
              <span
                className={`${isDarkMode ? "text-gray-400" : "text-gray-500"}`}
              >
                {String(test.difficulty_level || "").toUpperCase()}
              </span>
            </div>
            <h1
              className={`mt-3 text-2xl font-extrabold ${isDarkMode ? "text-white" : "text-gray-900"}`}
            >
              {test.title}
            </h1>
            <p
              className={`mt-1 text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
            >
              {test.description ||
                "Complete IELTS simulation with real exam structure."}
            </p>
          </div>

          <div className="p-6">
            <div
              className={`text-xs font-extrabold uppercase tracking-wider ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}
            >
              Test Sections
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setSelectedModule("listening")}
                className={`text-left rounded-2xl border p-5 hover:shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  selectedModule === "listening"
                    ? isDarkMode
                      ? "bg-slate-700/30 border-red-500/50"
                      : "bg-red-50 border-red-200"
                    : isDarkMode
                      ? "bg-slate-800 border-slate-700 hover:border-slate-600"
                      : "bg-white border-gray-200 hover:border-gray-300"
                }`}
                aria-pressed={selectedModule === "listening"}
              >
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center">
                    <Headphones size={22} className="text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div
                      className={`text-lg font-extrabold ${isDarkMode ? "text-white" : "text-gray-900"}`}
                    >
                      Listening
                    </div>
                    <div
                      className={`${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      {listening.duration || 30} min •{" "}
                      {listening.questions || 40} questions
                    </div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedModule("reading")}
                className={`text-left rounded-2xl border p-5 hover:shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  selectedModule === "reading"
                    ? isDarkMode
                      ? "bg-slate-700/30 border-red-500/50"
                      : "bg-red-50 border-red-200"
                    : isDarkMode
                      ? "bg-slate-800 border-slate-700 hover:border-slate-600"
                      : "bg-white border-gray-200 hover:border-gray-300"
                }`}
                aria-pressed={selectedModule === "reading"}
              >
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center">
                    <BookOpen size={22} className="text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <div
                      className={`text-lg font-extrabold ${isDarkMode ? "text-white" : "text-gray-900"}`}
                    >
                      Reading
                    </div>
                    <div
                      className={`${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      {reading.duration || 60} min • {reading.questions || 40}{" "}
                      questions
                    </div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedModule("writing")}
                className={`text-left rounded-2xl border p-5 hover:shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  selectedModule === "writing"
                    ? isDarkMode
                      ? "bg-slate-700/30 border-red-500/50"
                      : "bg-red-50 border-red-200"
                    : isDarkMode
                      ? "bg-slate-800 border-slate-700 hover:border-slate-600"
                      : "bg-white border-gray-200 hover:border-gray-300"
                }`}
                aria-pressed={selectedModule === "writing"}
              >
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-purple-50 flex items-center justify-center">
                    <PenTool size={22} className="text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <div
                      className={`text-lg font-extrabold ${isDarkMode ? "text-white" : "text-gray-900"}`}
                    >
                      Writing
                    </div>
                    <div
                      className={`${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      {writing.duration || 60} min •{" "}
                      {Math.max(1, writing.parts || 2)} tasks
                    </div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedModule("speaking")}
                className={`text-left rounded-2xl border p-5 hover:shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  selectedModule === "speaking"
                    ? isDarkMode
                      ? "bg-slate-700/30 border-red-500/50"
                      : "bg-red-50 border-red-200"
                    : isDarkMode
                      ? "bg-slate-800 border-slate-700 hover:border-slate-600"
                      : "bg-white border-gray-200 hover:border-gray-300"
                }`}
                aria-pressed={selectedModule === "speaking"}
              >
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-amber-50 flex items-center justify-center">
                    <Mic size={22} className="text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <div
                      className={`text-lg font-extrabold ${isDarkMode ? "text-white" : "text-gray-900"}`}
                    >
                      Speaking
                    </div>
                    <div
                      className={`${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      {speaking.duration || 15} min •{" "}
                      {Math.max(1, speaking.parts || 3)} parts
                    </div>
                  </div>
                </div>
              </button>
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={() => setSelectedModule("full")}
                className={`w-full text-left rounded-2xl border p-5 hover:shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  selectedModule === "full"
                    ? isDarkMode
                      ? "bg-slate-700/30 border-red-500/50"
                      : "bg-red-50 border-red-200"
                    : isDarkMode
                      ? "bg-slate-800 border-slate-700 hover:border-slate-600"
                      : "bg-white border-gray-200 hover:border-gray-300"
                }`}
                aria-pressed={selectedModule === "full"}
              >
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-red-50 flex items-center justify-center">
                    <FileText size={22} className="text-red-600" />
                  </div>
                  <div className="flex-1">
                    <div
                      className={`text-lg font-extrabold ${isDarkMode ? "text-white" : "text-gray-900"}`}
                    >
                      Full Mock Test
                    </div>
                    <div
                      className={`${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      Complete IELTS simulation
                    </div>
                  </div>
                  <ArrowRight
                    size={18}
                    className={`${isDarkMode ? "text-gray-400" : "text-gray-400"}`}
                  />
                </div>
              </button>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div
                className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                {selectedModule === "full"
                  ? "All sections will be included."
                  : `Selected: ${selectedModule.charAt(0).toUpperCase() + selectedModule.slice(1)}`}
              </div>
              <button
                type="button"
                onClick={handleStartTest}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-red-600 text-white font-extrabold hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <Play size={18} fill="currentColor" />
                {selectedModule === "full" ? "Start Full Test" : "Start Test"}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TestDetail;
