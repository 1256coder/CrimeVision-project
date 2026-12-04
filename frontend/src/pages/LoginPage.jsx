import React, { useState, useEffect } from "react";
import {
  Shield,
  ChevronLeft,
  ArrowRight,
  Eye,
  EyeOff,
  AlertTriangle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import SpotlightCard from "../components/ui/SpotLightCard";
import BlurText from "../components/ui/BlurText";
import Aurora from "../components/ui/Aurora";
import { Spotlight } from "../components/ui/SpotlightNew";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false); // New state to track login in progress
  const navigate = useNavigate();
  const { login, isAuthenticated, logout, user } = useAuth();

  // Check if user is already logged in when component mounts
  useEffect(() => {
    if (isAuthenticated && !isLoggingIn) {
      console.log("User already authenticated:", user?.email);
    }
  }, [isAuthenticated, user, isLoggingIn]);

  const handleAnimationComplete = () => {
    console.log("Login heading animation completed!");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Don't proceed if already authenticated (but not in login process)
    if (isAuthenticated && !isLoggingIn) {
      setError("You are already logged in.");
      return;
    }
    
    setIsSubmitting(true);
    setIsLoggingIn(true); // Mark that we are in the login process
    setError("");

    // Basic validation
    if (!formData.email || !formData.password) {
      setError("Please enter both email and password.");
      setIsSubmitting(false);
      setIsLoggingIn(false);
      return;
    }

    try {
      // Use the login function from AuthContext
      await login(formData.email, formData.password);
      
      // Redirect to dashboard immediately after successful login
      navigate("/law-enforcement-dashboard");
    } catch (error) {
      console.error("Login error:", error);
      setError(error.message || "Login failed, please try again.");
      setIsLoggingIn(false); // Reset login in progress on error
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setError("");
    } catch (error) {
      console.error("Logout error:", error);
      setError("Failed to log out. Please try again.");
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden text-white bg-[--dark-bg-primary]">
      {/* Dark background base */}
      <div className="fixed inset-0 bg-[--dark-bg-primary] z-0"></div>

      {/* Aurora Background with darker colors */}
      <div className="fixed inset-0 z-0 opacity-100">
        <Aurora
          colorStops={["#2B0063", "#450097", "#8B0032"]}
          amplitude={1.5}
          blend={0.7}
        />
      </div>

      {/* Spotlight effect */}
      <Spotlight
        gradientFirst="radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(315, 80%, 50%, .08) 0, hsla(315, 85%, 45%, .03) 50%, hsla(315, 90%, 40%, 0) 80%)"
        gradientSecond="radial-gradient(50% 50% at 50% 50%, hsla(340, 100%, 65%, .06) 0, hsla(340, 100%, 55%, .02) 80%, transparent 100%)"
        gradientThird="radial-gradient(50% 50% at 50% 50%, hsla(0, 100%, 60%, .04) 0, hsla(0, 100%, 60%, .01) 80%, transparent 100%)"
        translateY={-300}
        duration={8}
      />

      {/* Dark overlay */}
      <div className="fixed inset-0 bg-black/40 z-0"></div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <header className="py-4 px-6 flex items-center backdrop-blur-md bg-black/30 border-b border-white/10">
          <a
            href="/"
            className="flex items-center text-gray-400 hover:text-red-500 transition duration-300"
          >
            <ChevronLeft className="h-5 w-5 mr-1" />
            <span>Back to Home</span>
          </a>
        </header>

        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-md w-full space-y-8">
            <div className="text-center">
              <div className="flex justify-center">
                <Shield className="h-14 w-14 text-red-600 transform transition-all duration-500 hover:scale-110" />
              </div>
              <div className="mt-4 flex ml-3 justify-center">
                <BlurText
                  text="Sign in to CrimeVision"
                  delay={200}
                  animateBy="words"
                  direction="top"
                  threshold={0.1}
                  rootMargin="0px"
                  className="text-3xl md:text-4xl font-bold"
                  stepDuration={0.35}
                  onAnimationComplete={handleAnimationComplete}
                />
              </div>
              <p className="mt-2 text-gray-400">
                Access crime statistics and visualization tools
              </p>
            </div>

            {error && (
              <div className="bg-red-900/30 backdrop-blur-md border border-red-800 text-red-300 px-4 py-3 rounded-lg flex items-start">
                <AlertTriangle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <SpotlightCard
              className="overflow-hidden"
              spotlightColor="rgba(221, 62, 229, 0.16)"
            >
              {isAuthenticated && !isLoggingIn ? (
                <div className="bg-[--dark-bg-secondary] p-8 rounded-lg shadow-lg backdrop-blur-md bg-opacity-70 border border-[--dark-border]">
                  <div className="text-center mb-6">
                    <Shield className="h-12 w-12 mx-auto text-[--primary-color]" />
                    <h2 className="text-2xl font-bold mt-4">Already Logged In</h2>
                    <p className="mt-2 text-gray-300">You are currently logged in as {user?.email}</p>
                  </div>
                  
                  <div className="space-y-4">
                    <button
                      onClick={handleLogout}
                      className="w-full py-2 px-4 bg-red-600 hover:bg-red-700 rounded-md transition duration-200 font-medium"
                    >
                      Log Out
                    </button>
                    
                    <button
                      onClick={() => navigate('/law-enforcement-dashboard')}
                      className="w-full py-2 px-4 bg-[--primary-color] hover:bg-[--primary-color-dark] rounded-md transition duration-200 font-medium"
                    >
                      Go to Dashboard
                    </button>
                  </div>
                </div>
              ) : (
                <form className="space-y-6 p-6" onSubmit={handleSubmit}>
                  <div className="space-y-4 shadow-sm">
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium mb-1 text-gray-300"
                      >
                        Email address
                      </label>
                      <div className="relative">
                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          className="w-full bg-black/30 backdrop-blur-md border border-gray-700/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition duration-300"
                          placeholder="Enter your email"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="password"
                        className="block text-sm font-medium mb-1"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          required
                          value={formData.password}
                          onChange={handleChange}
                          className="w-full bg-black/30 backdrop-blur-md border border-gray-800 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-700 focus:border-transparent transition duration-300"
                          placeholder="Enter your password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-red-700 transition-colors duration-300"
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-end">
                    <a
                      href="/forgot-password"
                      className="text-sm text-red-700 hover:text-red-600 transition-colors duration-300"
                    >
                      Forgot your password?
                    </a>
                  </div>
                  <div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`relative inline-flex w-full h-12 overflow-hidden rounded-full p-[1px] focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-slate-950 ${
                        isSubmitting ? "opacity-70 cursor-not-allowed" : ""
                      }`}
                    >
                      <span className="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#9C2BAA_0%,#B82B92_10%,#D42A7A_20%,#E62D7D_30%,#C83B8C_40%,#AC34A8_50%,#8E2DE2_60%,#7A39C6_70%,#6147AA_80%,#5524C4_90%,#9C2BAA_100%)]" />
                      <span className="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-full bg-slate-950 px-3 py-1 text-sm font-medium text-white backdrop-blur-3xl">
                        {isSubmitting ? (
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
                            Processing...
                          </span>
                        ) : (
                          <span className="flex items-center">
                            Sign in
                            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
                          </span>
                        )}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </SpotlightCard>

            <div className="text-center backdrop-blur-md bg-white/5 border border-white/10 rounded-lg p-4">
              <p className="text-sm text-gray-500">
                Don't have an account?{" "}
                <a
                  href="/register"
                  className="font-medium text-red-500 hover:text-red-400 transition-colors duration-300"
                >
                  Sign up
                </a>
              </p>
            </div>
          </div>
        </div>

        <footer className="py-4 px-6 backdrop-blur-md bg-black/30 border-t border-white/10 mt-auto">
          <div className="text-center text-sm text-gray-600">
            © {new Date().getFullYear()} CrimeVision. All rights reserved.
          </div>
        </footer>
      </div>
    </div>
  );
};

export default LoginPage;
