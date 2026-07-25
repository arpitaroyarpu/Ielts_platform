import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  ArrowLeft,
  Send,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState(null);
  const [resetEmail, setResetEmail] = useState("");

  const validateEmail = (email) => {
    if (!email) return "Email is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return "Please enter a valid email address";
    return "";
  };

  const handleBlur = () => {
    setTouched(true);
    setEmailError(validateEmail(email));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    setTouched(true);
    const error = validateEmail(email);
    setEmailError(error);
    if (error) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post("/auth/forgot-password", { email });
      setSent(true);
      setResetToken(response.data.token);
      setResetEmail(response.data.email);
      toast.success("Reset code sent to your email!");
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Failed to send reset code. Please try again.";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-rose-50 to-slate-50 dark:from-slate-950 dark:via-red-950 dark:to-slate-950 transition-colors duration-300 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-red-500 rounded-full mix-blend-overlay filter blur-3xl opacity-15 animate-blob"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-rose-500 rounded-full mix-blend-overlay filter blur-3xl opacity-15 animate-blob animation-delay-2000"></div>
      </div>

      <div className="max-w-md w-full space-y-8 bg-white/95 dark:bg-slate-800/90 backdrop-blur-lg p-8 rounded-2xl shadow-2xl border border-white/20 dark:border-slate-700/50 relative z-10 transition-colors duration-300">
        {/* Back Button */}
        <Link
          to="/login"
          className="absolute top-8 left-8 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded-lg p-1"
          aria-label="Back to login"
        >
          <ArrowLeft size={24} />
        </Link>

        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-gradient-to-br from-red-600 to-rose-500 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-red-600/30 transition-transform duration-300 hover:scale-110">
            <Mail className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
            {sent ? "Check Your Email" : "Forgot Password?"}
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            {sent
              ? `We sent a reset code to ${resetEmail}`
              : "Enter your email and we'll send you a reset code."}
          </p>
        </div>

        {!sent ? (
          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail
                    className="h-5 w-5 text-gray-400 dark:text-gray-500"
                    aria-hidden="true"
                  />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (touched) setEmailError(validateEmail(e.target.value));
                  }}
                  onBlur={handleBlur}
                  aria-invalid={emailError ? "true" : "false"}
                  className={`block w-full pl-10 pr-10 py-2.5 border rounded-lg focus:ring-2 focus:ring-red-500 transition-all duration-200 sm:text-sm bg-gray-50/50 hover:bg-white dark:bg-slate-700/50 dark:hover:bg-slate-700 dark:text-white dark:placeholder-gray-400 min-h-[44px] ${
                    emailError && touched
                      ? "border-red-500 dark:border-red-500"
                      : "border-gray-300 dark:border-slate-600 focus:border-red-500"
                  }`}
                  placeholder="name@example.com"
                />
                {touched && email && (
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    {emailError ? (
                      <XCircle className="h-5 w-5 text-red-500" />
                    ) : (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    )}
                  </div>
                )}
              </div>
              {emailError && touched && (
                <div className="mt-2 flex items-start" role="alert">
                  <AlertCircle
                    className="h-4 w-4 text-red-500 mt-0.5 mr-1.5 flex-shrink-0"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {emailError}
                  </p>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className={`group relative w-full flex justify-center items-center py-3 px-4 border border-transparent text-sm font-semibold rounded-lg text-white bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-700 hover:to-rose-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 shadow-lg shadow-red-600/30 transition-all duration-200 min-h-[44px] ${
                  isLoading
                    ? "opacity-75 cursor-not-allowed"
                    : "hover:-translate-y-0.5"
                }`}
                aria-busy={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Sending...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Send size={18} />
                    Send Reset Code
                  </span>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6 text-center">
            <div className="mx-auto h-16 w-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Use the code below to reset your password.{" "}
              <Link
                to={`/reset-password?token=${resetToken}&email=${encodeURIComponent(resetEmail)}`}
                className="font-medium text-red-600 hover:text-red-500 dark:text-red-400 underline"
              >
                Click here to reset now
              </Link>
            </p>
            {resetToken && (
              <div className="bg-gray-100 dark:bg-slate-700 rounded-lg p-4">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                  Your reset code:
                </p>
                <p className="text-2xl font-bold tracking-widest text-gray-900 dark:text-white">
                  {resetToken}
                </p>
              </div>
            )}
            <button
              onClick={() => {
                setSent(false);
                setEmail("");
                setTouched(false);
                setResetToken(null);
              }}
              className="text-sm font-medium text-red-600 hover:text-red-500 dark:text-red-400"
            >
              Send another code
            </button>
          </div>
        )}

        {/* Back to Login */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Remember your password?{" "}
            <Link
              to="/login"
              className="font-medium text-red-600 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300 transition-colors duration-200"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
