import { useState, useContext, useEffect } from "react";
import AuthContext from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  LogIn,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    label: "",
    color: "",
  });
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [touched, setTouched] = useState({
    email: false,
    password: false,
  });

  // Load remembered email on mount
  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setFormData((prev) => ({ ...prev, email: rememberedEmail }));
      setRememberMe(true);
    }
  }, []);

  // Email validation
  const validateEmail = (email) => {
    if (!email) {
      return "Email is required";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Please enter a valid email address (e.g., user@example.com)";
    }
    return "";
  };

  // Password strength calculator
  const calculatePasswordStrength = (password) => {
    if (!password) {
      return { score: 0, label: "", color: "" };
    }

    let score = 0;
    const checks = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      numbers: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };

    // Calculate score
    if (checks.length) score += 20;
    if (checks.lowercase) score += 20;
    if (checks.uppercase) score += 20;
    if (checks.numbers) score += 20;
    if (checks.special) score += 20;

    // Determine label and color
    let label = "";
    let color = "";
    if (score <= 20) {
      label = "Very Weak";
      color = "bg-red-500";
    } else if (score <= 40) {
      label = "Weak";
      color = "bg-orange-500";
    } else if (score <= 60) {
      label = "Fair";
      color = "bg-yellow-500";
    } else if (score <= 80) {
      label = "Good";
      color = "bg-blue-500";
    } else {
      label = "Strong";
      color = "bg-green-500";
    }

    return { score, label, color };
  };

  // Password validation
  const validatePassword = (password) => {
    if (!password) {
      return "Password is required";
    }
    if (password.length < 6) {
      return "Password must be at least 6 characters long";
    }
    return "";
  };

  // Handle input change with validation
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Real-time validation
    if (touched[name]) {
      if (name === "email") {
        setEmailError(validateEmail(value));
      } else if (name === "password") {
        setPasswordError(validatePassword(value));
        setPasswordStrength(calculatePasswordStrength(value));
      }
    }

    // Update password strength as user types
    if (name === "password") {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  // Handle input blur
  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));

    if (name === "email") {
      setEmailError(validateEmail(value));
    } else if (name === "password") {
      setPasswordError(validatePassword(value));
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent double submissions
    if (isLoading) return;

    // Mark all fields as touched
    setTouched({ email: true, password: true });

    // Validate all fields
    const emailValidationError = validateEmail(formData.email);
    const passwordValidationError = validatePassword(formData.password);

    setEmailError(emailValidationError);
    setPasswordError(passwordValidationError);

    // Stop if there are validation errors
    if (emailValidationError || passwordValidationError) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    const loadingToast = toast.loading("Signing in...");
    setIsLoading(true);

    try {
      const submitEmail = formData.email.trim();
      const submitPassword = formData.password;

      const response = await login(submitEmail, submitPassword);

      // Handle remember me
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", submitEmail);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      toast.success("Welcome back!", { id: loadingToast });

      // Navigate based on role
      let targetPath = "/dashboard";
      const role = String(response.user.role || "").toLowerCase();
      if (role === "admin") {
        targetPath = "/admin/dashboard";
      } else if (role === "instructor") {
        targetPath = "/instructor/dashboard";
      }
      navigate(targetPath, { replace: true });
    } catch (err) {
      const errorMessage =
        err.response?.data?.error || err.message || "Invalid email or password";
      toast.error(errorMessage, { id: loadingToast });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-rose-50 to-slate-50 dark:from-slate-950 dark:via-red-950 dark:to-slate-950 transition-colors duration-300 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-red-500 rounded-full mix-blend-overlay filter blur-3xl opacity-15 animate-blob"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-rose-500 rounded-full mix-blend-overlay filter blur-3xl opacity-15 animate-blob animation-delay-2000"></div>
        <div className="absolute top-[40%] left-[20%] w-72 h-72 bg-red-400 rounded-full mix-blend-overlay filter blur-3xl opacity-15 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-md w-full space-y-8 bg-white/95 dark:bg-slate-800/90 backdrop-blur-lg p-8 rounded-2xl shadow-2xl border border-white/20 dark:border-slate-700/50 relative z-10 transition-colors duration-300">
        {/* Back Button */}
        <Link
          to="/"
          className="absolute top-8 left-8 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded-lg p-1"
          aria-label="Back to home"
        >
          <ArrowLeft size={24} />
        </Link>

        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-gradient-to-br from-red-600 to-rose-500 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-red-600/30 transition-transform duration-300 hover:scale-110">
            <LogIn className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
            Welcome Back
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Sign in to access your IELTS dashboard
          </p>
        </div>

        {/* Login Form */}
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
                value={formData.email}
                onChange={handleInputChange}
                onBlur={handleBlur}
                aria-invalid={emailError ? "true" : "false"}
                aria-describedby={emailError ? "email-error" : undefined}
                className={`block w-full pl-10 pr-10 py-2.5 border rounded-lg focus:ring-2 focus:ring-red-500 transition-all duration-200 sm:text-sm bg-gray-50/50 hover:bg-white dark:bg-slate-700/50 dark:hover:bg-slate-700 dark:text-white dark:placeholder-gray-400 min-h-[44px] ${
                  emailError && touched.email
                    ? "border-red-500 dark:border-red-500 focus:border-red-500"
                    : "border-gray-300 dark:border-slate-600 focus:border-red-500"
                }`}
                placeholder="name@example.com"
              />
              {/* Email validation icon */}
              {touched.email && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  {emailError ? (
                    <XCircle
                      className="h-5 w-5 text-red-500"
                      aria-hidden="true"
                    />
                  ) : formData.email ? (
                    <CheckCircle2
                      className="h-5 w-5 text-green-500"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
              )}
            </div>
            {/* Email error message */}
            {emailError && touched.email && (
              <div
                id="email-error"
                className="mt-2 flex items-start"
                role="alert"
              >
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

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-sm font-medium text-red-600 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300 transition-colors duration-200 focus:outline-none focus:underline"
                tabIndex={0}
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock
                  className="h-5 w-5 text-gray-400 dark:text-gray-500"
                  aria-hidden="true"
                />
              </div>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleInputChange}
                onBlur={handleBlur}
                aria-invalid={passwordError ? "true" : "false"}
                aria-describedby={
                  passwordError ? "password-error" : "password-strength"
                }
                className={`block w-full pl-10 pr-10 py-2.5 border rounded-lg focus:ring-2 focus:ring-red-500 transition-all duration-200 sm:text-sm bg-gray-50/50 hover:bg-white dark:bg-slate-700/50 dark:hover:bg-slate-700 dark:text-white dark:placeholder-gray-400 min-h-[44px] ${
                  passwordError && touched.password
                    ? "border-red-500 dark:border-red-500 focus:border-red-500"
                    : "border-gray-300 dark:border-slate-600 focus:border-red-500"
                }`}
                placeholder="Enter your password"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 cursor-pointer transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                tabIndex={0}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* Password Strength Indicator */}
            {formData.password && (
              <div id="password-strength" className="mt-2" aria-live="polite">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    Password strength:
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      passwordStrength.score <= 40
                        ? "text-red-600 dark:text-red-400"
                        : passwordStrength.score <= 60
                          ? "text-yellow-600 dark:text-yellow-400"
                          : "text-green-600 dark:text-green-400"
                    }`}
                  >
                    {passwordStrength.label}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${passwordStrength.color} transition-all duration-300 ease-out rounded-full`}
                    style={{ width: `${passwordStrength.score}%` }}
                    role="progressbar"
                    aria-valuenow={passwordStrength.score}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  ></div>
                </div>
              </div>
            )}

            {/* Password error message */}
            {passwordError && touched.password && (
              <div
                id="password-error"
                className="mt-2 flex items-start"
                role="alert"
              >
                <AlertCircle
                  className="h-4 w-4 text-red-500 mt-0.5 mr-1.5 flex-shrink-0"
                  aria-hidden="true"
                />
                <p className="text-sm text-red-600 dark:text-red-400">
                  {passwordError}
                </p>
              </div>
            )}
          </div>

          {/* Remember Me */}
          <div className="flex items-center">
            <input
              id="remember-me"
              name="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 dark:border-slate-600 rounded transition-colors duration-200 cursor-pointer"
              aria-describedby="remember-me-description"
            />
            <label
              htmlFor="remember-me"
              className="ml-2 block text-sm text-gray-700 dark:text-gray-300 cursor-pointer select-none"
            >
              Remember me
            </label>
          </div>
          <span id="remember-me-description" className="sr-only">
            Check this to save your email for future logins
          </span>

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
              aria-label={
                isLoading
                  ? "Signing in, please wait"
                  : "Sign in to your account"
              }
            >
              {isLoading ? (
                <span className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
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
                  Signing in...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </div>
        </form>

        {/* Sign Up Link */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-medium text-red-600 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300 transition-colors duration-200 focus:outline-none focus:underline"
            >
              Sign up here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
