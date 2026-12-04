import React, { useState, useEffect } from 'react';
import { Shield, ChevronLeft, ArrowRight, Eye, EyeOff, Check, X } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import supabase from '../utils/SupabaseClient.js';
import { useAuth } from '../context/AuthContext';

const RegistrationPage = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    location: '',
    contactNumber: '',
    agreeToTerms: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const navigate = useNavigate();
  const { isAuthenticated, logout, user } = useAuth();

  // Check if user is already logged in when component mounts
  useEffect(() => {
    if (isAuthenticated) {
      console.log("User already authenticated:", user?.email);
    }
  }, [isAuthenticated, user]);

  // Password validation criteria
  const passwordCriteria = {
    minLength: formData.password.length >= 8,
    hasUppercase: /[A-Z]/.test(formData.password),
    hasLowercase: /[a-z]/.test(formData.password),
    hasNumber: /[0-9]/.test(formData.password),
    hasSpecial: /[^A-Za-z0-9]/.test(formData.password)
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format';
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!Object.values(passwordCriteria).every(Boolean)) {
      newErrors.password = 'Password does not meet all requirements';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the Terms of Service';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Don't proceed if already authenticated
    if (isAuthenticated) {
      setErrors({ general: "You are already logged in. Please log out first to create a new account." });
      return;
    }
    
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }
    setIsSubmitting(true);

    try {
      console.log("Attempting to sign up with Supabase...");
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        console.error("Supabase signup error:", error);
        setErrors({ email: error.message });
        setIsSubmitting(false);
      } else {
        console.log("Registration successful:", data);
        
        // Insert the user role after successful registration
        const { error: roleError } = await supabase
          .from('user_roles')
          .insert([
            { 
              user_id: data.user.id, 
              role: 'public' 
            }
          ]);
        
        if (roleError) {
          console.error("Error adding user role:", roleError);
          // Even if role assignment fails, we allow the registration to complete
          // You might want to add additional error handling here
        } else {
          console.log("User role added successfully");
        }
        
        setRegistrationSuccess(true);
        alert('Registration successful! Please check your email to verify your account.');
      }
    } catch (err) {
      console.error("Unexpected error during registration:", err);
      setErrors({ general: `Registration failed: ${err.message || 'Please try again.'}` });
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setErrors({});
    } catch (error) {
      console.error("Logout error:", error);
      setErrors({ general: "Failed to log out. Please try again." });
    }
  };

  // Add an effect to handle redirect after successful registration
  useEffect(() => {
    if (registrationSuccess) {
      const timer = setTimeout(() => {
        console.log("Redirecting to login page...");
        window.location.href = '/login';
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [registrationSuccess]);

  return (
    <div className="min-h-screen relative overflow-hidden text-white bg-[--dark-bg-primary]">
      <header className="py-4 px-6 flex items-center">
        <a href="/" className="flex items-center text-gray-400 hover:text-red-500 transition duration-300">
          <ChevronLeft className="h-5 w-5 mr-1" />
          <span>Back to Home</span>
        </a>
      </header>
      <div className="relative z-10 min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="text-center">
            <div className="flex justify-center">
              <Shield className="h-14 w-14 text-red-600 transform transition-all duration-500 hover:scale-110" />
            </div>
            <h2 className="mt-4 text-3xl font-bold text-white">Create your account</h2>
            <p className="mt-2 text-gray-400">
              Join CrimeVision to access crime statistics and visualizations
            </p>
          </div>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          {isAuthenticated ? (
            <div className="bg-[--dark-bg-secondary] p-8 rounded-lg shadow-lg backdrop-blur-md bg-opacity-70 border border-[--dark-border]">
              <div className="text-center mb-6">
                <Shield className="h-12 w-12 mx-auto text-[--primary-color]" />
                <h2 className="text-2xl font-bold mt-4">Already Logged In</h2>
                <p className="mt-2 text-gray-300">
                  You are currently logged in as {user?.email}. You need to log out before creating a new account.
                </p>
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
            <div className="bg-[--dark-bg-secondary] py-8 px-6 shadow-lg rounded-lg sm:px-10 backdrop-blur-md bg-opacity-70 border border-[--dark-border]">
              {registrationSuccess && (
                <div className="bg-green-900/30 border border-green-800 text-green-300 px-4 py-3 rounded-lg flex items-start">
                  <Check className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                  <span>Registration successful! Redirecting to login page...</span>
                </div>
              )}
              <form className="mt-8 space-y-6 bg-[#393E46]/70 p-6 rounded-xl border border-gray-700/30 shadow-xl" onSubmit={handleSubmit}>
                <div className="space-y-4 shadow-sm">
                  <div>
                    <label htmlFor="fullName" className="block text-sm font-medium mb-1 text-gray-300">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={handleChange}
                      className={`w-full bg-[#222831]/80 border ${errors.fullName ? 'border-red-500' : 'border-gray-700/50'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition duration-300`}
                      placeholder="Enter your full name"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-sm text-red-400">{errors.fullName}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-1 text-gray-300">
                      Email address <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full bg-[#222831]/80 border ${errors.email ? 'border-red-500' : 'border-gray-700/50'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition duration-300`}
                      placeholder="Enter your email"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-400">{errors.email}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium mb-1 text-gray-300">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={formData.password}
                        onChange={handleChange}
                        className={`w-full bg-[#222831]/80 border ${errors.password ? 'border-red-500' : 'border-gray-700/50'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition duration-300`}
                        placeholder="Create a password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-red-500 transition-colors duration-300"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-sm text-red-400">{errors.password}</p>
                    )}
                    <div className="mt-2 space-y-1">
                      <div className="text-xs text-gray-500">Password requirements:</div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className={`text-xs flex items-center ${passwordCriteria.minLength ? 'text-green-500' : 'text-gray-500'}`}>
                          {passwordCriteria.minLength ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
                          At least 8 characters
                        </div>
                        <div className={`text-xs flex items-center ${passwordCriteria.hasUppercase ? 'text-green-500' : 'text-gray-500'}`}>
                          {passwordCriteria.hasUppercase ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
                          Uppercase letter
                        </div>
                        <div className={`text-xs flex items-center ${passwordCriteria.hasLowercase ? 'text-green-500' : 'text-gray-500'}`}>
                          {passwordCriteria.hasLowercase ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
                          Lowercase letter
                        </div>
                        <div className={`text-xs flex items-center ${passwordCriteria.hasNumber ? 'text-green-500' : 'text-gray-500'}`}>
                          {passwordCriteria.hasNumber ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
                          Number
                        </div>
                        <div className={`text-xs flex items-center ${passwordCriteria.hasSpecial ? 'text-green-500' : 'text-gray-500'}`}>
                          {passwordCriteria.hasSpecial ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
                          Special character
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium mb-1 text-gray-300">
                      Confirm Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className={`w-full bg-[#222831]/80 border ${errors.confirmPassword ? 'border-red-500' : 'border-gray-700/50'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition duration-300`}
                        placeholder="Confirm your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-red-500 transition-colors duration-300"
                      >
                        {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-400">{errors.confirmPassword}</p>
                    )}
                  </div>
                  <div className="pt-4 border-t border-gray-800 mt-6">
                    <h3 className="text-sm font-medium text-gray-300">Optional Information</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      This information helps us provide more relevant crime statistics for your area.
                    </p>
                  </div>
                  <div>
                    <label htmlFor="location" className="block text-sm font-medium mb-1 text-gray-300">
                      City/Location
                    </label>
                    <input
                      id="location"
                      name="location"
                      type="text"
                      value={formData.location}
                      onChange={handleChange}
                      className="w-full bg-[#222831]/80 border border-gray-700/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition duration-300"
                      placeholder="Enter your city"
                    />
                  </div>
                  <div>
                    <label htmlFor="contactNumber" className="block text-sm font-medium mb-1 text-gray-300">
                      Contact Number
                    </label>
                    <input
                      id="contactNumber"
                      name="contactNumber"
                      type="tel"
                      value={formData.contactNumber}
                      onChange={handleChange}
                      className="w-full bg-[#222831]/80 border border-gray-700/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition duration-300"
                      placeholder="Enter your phone number"
                    />
                  </div>
                  <div className="mt-4">
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input
                          id="agreeToTerms"
                          name="agreeToTerms"
                          type="checkbox"
                          checked={formData.agreeToTerms}
                          onChange={handleChange}
                          className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded transition"
                        />
                      </div>
                      <div className="ml-3 text-sm">
                        <label htmlFor="agreeToTerms" className="font-medium text-gray-300">
                          I agree to the <a href="/terms" className="text-red-600 hover:text-red-500 transition-colors duration-300">Terms of Service</a> and <a href="/privacy" className="text-red-600 hover:text-red-500 transition-colors duration-300">Privacy Policy</a>
                        </label>
                        {errors.agreeToTerms && (
                          <p className="mt-1 text-sm text-red-400">{errors.agreeToTerms}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <button
                    type="submit"
                    disabled={isSubmitting || registrationSuccess}
                    className={`group relative w-full flex justify-center py-3 px-4 rounded-lg text-white font-medium ${
                      isSubmitting || registrationSuccess
                        ? 'bg-red-900/70 cursor-not-allowed'
                        : 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 transition-all duration-300 shadow-md'
                    } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-700 transition`}
                  >
                    <span className="flex items-center">
                      {isSubmitting ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Processing...
                        </>
                      ) : registrationSuccess ? (
                        <>
                          <Check className="mr-2 h-5 w-5" />
                          Registration Complete
                        </>
                      ) : (
                        <>
                          Create Account
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
                        </>
                      )}
                    </span>
                  </button>
                </div>
              </form>
              <div className="text-center">
                <p className="text-sm text-gray-500">
                  Already have an account?{' '}
                  <a href="/login" className="font-medium text-red-600 hover:text-red-500 transition-colors duration-300">
                    Sign in
                  </a>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      <footer className="py-4 px-6">
        <div className="text-center text-sm text-gray-600">
          © {new Date().getFullYear()} CrimeVision. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default RegistrationPage;