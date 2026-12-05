/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Shield, User, UserPlus, Globe, Info, MessageSquare, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import supabase from '../utils/SupabaseClient';
import { motion } from 'framer-motion'; // Fixed import statement
import Aurora from '../components/ui/Aurora';
import BlurText from '../components/ui/BlurText';
import ShinyText from '../components/ui/ShinyText';
import ClickSpark from '../components/ui/ClickSpark';
import { Tabs } from '../components/ui/Tabs'; // Added import for Tabs component
import { CardContainer, CardBody, CardItem } from '../components/ui/3DCardEffect';
import { ImageComparison, ImageComparisonImage, ImageComparisonSlider } from '../components/ui/ImageSlider';

// Image imports for feature tabs
import mapsImage from '../images/maps.png';
import communityImage from '../images/community.png';
import dataImage from '../images/data.png';
import analyticsImage from '../images/analytics.png';
import predictionsImage from '../images/predictions.png';
import safePathImage from '../images/safe-path.png';
import dashboardDark from '../images/dashboardDark.png';
import dashboardLight from '../images/dashboardLight.png';

const LandingPage = () => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [guestError, setGuestError] = useState('');

  // Guest access: signs in anonymously (no account needed) as a 'public' user
  const handleGuestAccess = async () => {
    setGuestLoading(true);
    setGuestError('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        const { error } = await supabase.auth.signInAnonymously();
        if (error) throw error;
      }
      navigate('/law-enforcement-dashboard');
    } catch (err) {
      console.error('Guest access error:', err);
      setGuestError(
        err?.message?.toLowerCase().includes('anonymous')
          ? 'Guest access is not enabled. Turn on "Allow anonymous sign-ins" in Supabase.'
          : (err?.message || 'Could not start guest session. Please try again.')
      );
    } finally {
      setGuestLoading(false);
    }
  };

  // Enhanced scroll detection with throttling for smoother transitions
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;
    
    const handleScroll = () => {
      lastScrollY = window.scrollY;
      
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(lastScrollY > 80);
          ticking = false;
        });
        
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAnimationComplete = () => {
    console.log('Heading animation completed!');
  };

  // Refined navbar variants to prevent animation snapping
  const navbarVariants = {
    initial: {
      borderRadius: 0,
      width: "100%",
      maxWidth: "100%",
      margin: "0px",
      padding: "1.2rem 0",
      backgroundColor: "rgba(0, 0, 0, 0.6)",
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25)",
      y: 0,
      left: 0,
      right: 0
    },
    scrolled: {
      borderRadius: 48,
      width: "min(90%, 900px)",
      maxWidth: "100%",
      margin: "1rem auto",
      padding: "0.75rem 0",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25)",
      y: 0
    }
  };

  // Feature tab configurations
  const featureTabs = [
    {
      title: "Maps",
      value: "maps",
      content: (
        <div className="bg-black border border-white/20 p-6 rounded-xl">
            <div className="h-96 overflow-hidden rounded-lg mb-4 shadow-lg">
            <img 
              src={mapsImage} 
              alt="Interactive crime maps" 
              className="w-full h-full object-cover" 
            />
          </div>
          <h3 className="text-xl font-bold mb-2 text-white">Interactive Crime Maps</h3>
          <p className="text-white/70">
            Visualize crime patterns across your city with our interactive mapping tools. 
            Zoom in on neighborhoods, filter by crime types, and see hotspots at a glance.
          </p>
        </div>
      ),
    },
    {
      title: "Community",
      value: "community",
      content: (
        <div className="bg-black border border-white/20 p-6 rounded-xl">
          <div className="h-96 overflow-hidden rounded-lg mb-4 shadow-lg">
            <img 
              src={communityImage} 
              alt="Community engagement" 
              className="w-full h-full object-cover" 
            />
          </div>
          <h3 className="text-xl font-bold mb-2 text-white">Community Engagement</h3>
          <p className="text-white/70">
            Connect with local neighborhoods and build stronger community bonds.
            Report incidents, share safety tips, and collaborate on neighborhood watch programs.
          </p>
        </div>
      ),
    },
    {
      title: "Data",
      value: "data",
      content: (
        <div className="bg-black border border-white/20 p-6 rounded-xl">
          <div className="h-96 overflow-hidden rounded-lg mb-4 shadow-lg">
            <img 
              src={dataImage} 
              alt="Comprehensive data" 
              className="w-full h-full object-cover" 
            />
          </div>
          <h3 className="text-xl font-bold mb-2 text-white">Comprehensive Data</h3>
          <p className="text-white/70">
            Access historical and real-time crime data with easy-to-understand visualizations.
            Filter by time periods, crime types, and locations for detailed insights.
          </p>
        </div>
      ),
    },
    {
      title: "Analytics",
      value: "analytics",
      content: (
        <div className="bg-black border border-white/20 p-6 rounded-xl">
          <div className="h-96 overflow-hidden rounded-lg mb-4 shadow-lg">
            <img 
              src={analyticsImage} 
              alt="Advanced analytics" 
              className="w-full h-full object-cover" 
            />
          </div>
          <h3 className="text-xl font-bold mb-2 text-white">Advanced Analytics</h3>
          <p className="text-white/70">
            Leverage powerful analytics tools to identify trends and correlations in crime data.
            Generate custom reports and export insights for community planning.
          </p>
        </div>
      ),
    },
    {
      title: "Predictions",
      value: "predictions",
      content: (
        <div className="bg-black border border-white/20 p-6 rounded-xl">
          <div className="h-96 overflow-hidden rounded-lg mb-4 shadow-lg">
            <img 
              src={predictionsImage} 
              alt="Crime predictions" 
              className="w-full h-full object-cover" 
            />
          </div>
          <h3 className="text-xl font-bold mb-2 text-white">Crime Predictions</h3>
          <p className="text-white/70">
            Utilize machine learning algorithms to forecast potential crime hotspots.
            Plan resource allocation and preventive measures based on predictive models.
          </p>
        </div>
      ),
    },
    {
      title: "Safe Path",
      value: "safepath",
      content: (
        <div className="bg-black border border-white/20 p-6 rounded-xl">
          <div className="h-96 overflow-hidden rounded-lg mb-4 shadow-lg">
            <img 
              src={safePathImage} 
              alt="Safe routing" 
              className="w-full h-full object-cover" 
            />
          </div>
          <h3 className="text-xl font-bold mb-2 text-white">Safe Path Navigation</h3>
          <p className="text-white/70">
            Find the safest routes between locations based on real-time crime data.
            Perfect for late-night commuters, tourists, and anyone prioritizing personal safety.
          </p>
        </div>
      ),
    },
  ];

  return (
    <ClickSpark
    sparkColor='#fff'
    sparkSize={10}
    sparkRadius={15}
    sparkCount={8}
    duration={400}
    >
    <div className="min-h-screen relative overflow-hidden text-white">
      {/* Aurora Background */}
      <div className="fixed inset-0 z-0">
        <Aurora 
          colorStops={["#4A00E0", "#8E2DE2", "#ff1b6b"]} 
          amplitude={1.5} 
          blend={0.7} 
        />
      </div>
      
      {/* Fixed Navbar that transforms */}
      <motion.div 
        className="fixed top-0 w-full z-50"
        initial={false}
      >
        <motion.nav 
          className="backdrop-blur-md border border-white/10"
          initial="initial"
          animate={scrolled ? "scrolled" : "initial"}
          variants={navbarVariants}
          transition={{ 
            type: "spring",
            stiffness: 140,
            damping: 25,
            mass: 0.7,
            duration: 0.2
          }}
        >
          <div className="flex justify-between items-center h-full px-10 mx-auto">
            <div className="flex items-center space-x-2">
              <motion.div
                animate={{
                  scale: scrolled ? 0.9 : 1
                }}
                transition={{ duration: 0.3 }}
              >
                <Shield className="h-8 w-8 text-pink-500" />
              </motion.div>
              <span className="text-xl font-bold text-white">CrimeVision</span>
            </div>
            <div className="flex space-x-6 md:space-x-8">
              <a href="#about" className="hover:text-gray-300 transition duration-200 relative group py-2">
                <span>About</span>
                <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-pink-400 group-hover:w-full transition-all duration-300"></span>
              </a>
              <a href="#features" className="hover:text-gray-300 transition duration-200 relative group py-2">
                <span>Features</span>
                <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-pink-400 group-hover:w-full transition-all duration-300"></span>
              </a>
              <a href="#contact" className="hover:text-gray-300 transition duration-200 relative group py-2">
                <span>Contact</span>
                <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-pink-400 group-hover:w-full transition-all duration-300"></span>
              </a>
            </div>
          </div>
        </motion.nav>
      </motion.div>
      
      {/* Content Container with padding for fixed navbar */}
      <div className="relative z-10 pt-20">
        {/* Hero Section - Enhanced with glass UI and split layout */}
        <div className="container mx-auto px-8 pb-0 flex h-[calc(100vh-80px)] max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between w-full">
            {/* Left side with text and buttons */}
            <div className="w-full md:w-1/2 text-left md:pr-8 ml-4">
              <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight text-white flex flex-wrap">
                <BlurText
                  text="Visualize"
                  delay={200}
                  animateBy="words"
                  direction="top"
                  threshold={0.1}
                  rootMargin='0px'
                  className="text-4xl md:text-5xl font-bold text-purple-400 mr-3"
                  stepDuration={0.35}
                />
                <BlurText
                  text="and"
                  delay={200}
                  animateBy="words"
                  direction="top"
                  threshold={0.1}
                  rootMargin='0px'
                  className="text-4xl md:text-5xl font-bold mr-3"
                  stepDuration={0.35}
                />
                <BlurText
                  text="Predict"
                  delay={100}
                  animateBy="letters"
                  direction="top"
                  threshold={0.15}
                  rootMargin='0px'
                  className="text-4xl md:text-5xl font-bold text-purple-400 mr-3"
                  stepDuration={0.35}
                />
                <BlurText
                  text="Crime Trends"
                  delay={200}
                  animateBy="words"
                  direction="top"
                  threshold={0.1}
                  rootMargin='0px'
                  onAnimationComplete={handleAnimationComplete}
                  className="text-4xl md:text-5xl font-bold"
                  stepDuration={0.35}
                />
              </h1>
              <p className="text-lg mb-8 text-white/80 max-w-xl">
                Empower your community with data-driven insights. Access, analyze, and visualize crime statistics to make informed decisions.
              </p>
              <div className="flex flex-wrap gap-4">
                <button onClick={() => navigate('/login')} className="flex items-center backdrop-blur-md bg-white/10 hover:bg-white/20 border border-white/20 transition-all px-6 py-3 rounded-lg text-white font-medium shadow-lg">
                  <User className="mr-2 h-5 w-5" />
                  <ShinyText text="Log In" speed={2} />
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                </button>
                <button onClick={() => navigate('/register')} className="flex items-center backdrop-blur-md bg-white/5 hover:bg-white/15 transition px-6 py-3 rounded-lg text-white font-medium border border-white/10">
                  <UserPlus className="mr-2 h-5 w-5" />
                  <ShinyText text="Sign Up" speed={2} />
                </button>
                <button
                  onClick={handleGuestAccess}
                  disabled={guestLoading}
                  className="flex items-center backdrop-blur-md bg-transparent border border-white/10 hover:border-pink-400/30 hover:bg-white/5 transition px-6 py-3 rounded-lg text-white font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <Globe className="mr-2 h-5 w-5" />
                  {guestLoading ? 'Starting...' : 'Guest Access'}
                </button>
              </div>
              {guestError && (
                <p className="mt-4 text-sm text-red-400 max-w-xl">{guestError}</p>
              )}
            </div>
            
            {/* Right side with 3D Card Effect and Dashboard Image */}
            <div className="w-full md:w-1/2 mt-10 md:mt-0 flex justify-center items-center">
              <CardContainer containerClassName="py-0">
                <CardBody className="relative h-[600px] w-full max-w-[800px] rounded-2xl backdrop-blur-md bg-white/5 border border-white/10 shadow-x2l">
                  <CardItem translateZ={50} className="w-full h-full flex flex-col p-4">
                    <div className="relative w-full h-[400px] rounded-xl overflow-hidden border border-white/10 mb-3">
                      <img 
                        src={dashboardDark} 
                        alt="Dashboard Dark Mode" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 flex flex-col">
                      <h3 className="text-xl font-bold text-white mb-2">Advanced Crime Analytics Dashboard</h3>
                      <p className="text-white/70 text-sm">
                        Comprehensive visualization tools with real-time data processing. Monitor trends, 
                        identify patterns, and make data-driven decisions with our powerful dashboard.
                      </p>
                    </div>
                  </CardItem>
                  <CardItem translateZ={120} translateY={-20} className="absolute top-5 right-5">
                    <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/10 shadow-xl">
                      <p className="text-xs font-medium text-white">Dashboard Preview</p>
                    </div>
                  </CardItem>
                  <CardItem translateZ={80} translateX={20} className="absolute bottom-4 right-4">
                    <div className="bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 px-4 py-2 rounded-lg flex items-center cursor-pointer">
                      <a className="text-xs font-medium text-white" href ="#moreFeatures">See Features</a>
                      <ArrowRight className="h-3 w-3 ml-2" />
                    </div>
                  </CardItem>
                </CardBody>
              </CardContainer>
            </div>
          </div>
        </div>

        {/* Features Section - with glassy cards */}
        <div id="features" className="py-16 backdrop-blur-sm bg-black/20">
          <div className="container mx-auto px-8 max-w-6xl">
            <h2 className="text-3xl font-bold mb-4 text-center text-white">Platform Features</h2>
            <p className="text-center text-white/70 mb-12 max-w-2xl mx-auto">Our comprehensive suite of tools empowers law enforcement and communities to collaborate effectively.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="backdrop-blur-md bg-white/10 border border-white/20 p-6 rounded-xl hover:border-pink-500/30 transition-all duration-300 transform hover:-translate-y-1 group">
                <div className="bg-gradient-to-br from-pink-500 to-purple-600 p-3 rounded-lg inline-block mb-4 group-hover:shadow-lg group-hover:shadow-pink-500/20 transition-all duration-300">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-white">Law Enforcement Access</h3>
                <p className="text-white/70">Enhanced toolset for officers with real-time data updates and predictive analytics.</p>
              </div>
              
              <div className="backdrop-blur-md bg-white/10 border border-white/20 p-6 rounded-xl hover:border-pink-500/30 transition-all duration-300 transform hover:-translate-y-1 group">
                <div className="bg-gradient-to-br from-pink-500 to-purple-600 p-3 rounded-lg inline-block mb-4 group-hover:shadow-lg group-hover:shadow-pink-500/20 transition-all duration-300">
                  <Globe className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-white">Public Dashboard</h3>
                <p className="text-white/70">Transparent crime statistics and trends accessible to community members.</p>
              </div>
              <div className="backdrop-blur-md bg-white/10 border border-white/20 p-6 rounded-xl hover:border-pink-500/30 transition-all duration-300 transform hover:-translate-y-1 group">
                <div className="bg-gradient-to-br from-pink-500 to-purple-600 p-3 rounded-lg inline-block mb-4 group-hover:shadow-lg group-hover:shadow-pink-500/20 transition-all duration-300">
                  <Info className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-white">Interactive Visualizations</h3>
                <p className="text-white/70">Customizable maps and charts to explore crime patterns in your neighborhood.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Extended Features Section with Tabs */}
        <div id="moreFeatures" className="py-24 backdrop-blur-sm bg-black/20">
          <div className="container mx-auto px-8 max-w-6xl">
            <h2 className="text-3xl font-bold mb-4 text-center text-white">Explore More Features</h2>
            <p className="text-center text-white/70 mb-12 max-w-2xl mx-auto">Dive deeper into our platform's capabilities with these additional features.</p>
            <div className="max-w-4xl mx-auto">
              <Tabs tabs={featureTabs} />
            </div>
          </div>
        </div>
        
        {/* Section divider */}
        <div className="relative py-10">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="bg-black/30 backdrop-blur-md px-6 py-3 rounded-full border border-white/10 text-white/60 text-xs uppercase tracking-widest font-medium">
              About Us
            </span>
          </div>
        </div>

        {/* About Section - Redesigned */}
        <div id="about" className="py-16">
          <div className="container mx-auto px-8 max-w-5xl">
            <div className="backdrop-blur-md bg-black/40 border border-white/10 rounded-2xl p-8 shadow-xl">
              <div className="text-center mb-8">
                <div className="inline-block bg-gradient-to-br from-pink-500 to-purple-600 p-3 rounded-xl mb-4">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-pink-300 to-purple-300">About CrimeVision</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-white">Our Mission</h3>
                  <p className="text-white/80">
                    CrimeVision provides a comprehensive platform for visualizing and analyzing crime statistics. 
                    Our mission is to promote transparency and empower communities with reliable data, 
                    helping law enforcement agencies and citizens alike to understand crime trends and make data-driven decisions.
                  </p>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-white">Our Approach</h3>
                  <p className="text-white/80">
                    With separate interfaces for law enforcement professionals and the general public, 
                    we ensure that everyone has access to the information they need while maintaining 
                    appropriate security and privacy measures.
                  </p>
                </div>
              </div>
              
              <div className="mt-10 flex justify-center">
                <div className="inline-flex items-center bg-white/5 hover:bg-white/10 transition border border-white/10 px-6 py-3 rounded-lg cursor-pointer">
                  <Info className="h-5 w-5 mr-2 text-pink-400" />
                  <span>Learn more about our team</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div id="contact" className="backdrop-blur-sm bg-black/20 py-16">
          <div className="container mx-auto px-8 max-w-6xl">
            <h2 className="text-3xl font-bold mb-8 text-center">Contact Us</h2>
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-1 backdrop-blur-md bg-white/5 border border-white/20 p-6 rounded-xl">
                <h3 className="text-xl font-bold mb-4">Send Us a Message</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Name</label>
                    <input type="text" className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-2 focus:outline-none focus:border-pink-500/30 text-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input type="email" className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-2 focus:outline-none focus:border-pink-500/30 text-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Message</label>
                    <textarea className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-2 focus:outline-none focus:border-pink-500/30 text-white h-32"></textarea>
                  </div>
                  <button className="backdrop-blur-md bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 transition px-6 py-3 rounded-lg text-white font-medium w-full">
                    Send Message
                  </button>
                </div>
              </div>
              <div className="flex-1 backdrop-blur-md bg-white/5 border border-white/20 p-6 rounded-xl">
                <h3 className="text-xl font-bold mb-4">Get in Touch</h3>
                <div className="space-y-6">
                  <div>
                    <p className="text-sm text-white/50 mb-1">Email</p>
                    <p className="text-pink-300">support@crimevision.example</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/50 mb-1">Phone</p>
                    <p>(555) 123-4567</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/50 mb-1">Office Hours</p>
                    <p>Monday - Friday: 9:00 AM - 5:00 PM</p>
                  </div>
                  <div className="pt-6 border-t border-white/10">
                    <h4 className="font-medium mb-3">Follow Us</h4>
                    <div className="flex space-x-4">
                      <div className="bg-white/5 border border-white/20 p-2 rounded-full hover:border-pink-300/50 cursor-pointer">
                        <MessageSquare className="h-5 w-5" />
                      </div>
                      <div className="bg-white/5 border border-white/20 p-2 rounded-full hover:border-pink-300/50 cursor-pointer">
                        <Globe className="h-5 w-5" />
                      </div>
                      <div className="bg-white/5 border border-white/20 p-2 rounded-full hover:border-pink-300/50 cursor-pointer">
                        <Info className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="backdrop-blur-md bg-black/30 border-t border-white/10 py-8">
          <div className="container mx-auto px-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="flex items-center space-x-2 mb-4 md:mb-0">
                <Shield className="h-6 w-6 text-pink-500" />
                <span className="text-lg font-bold text-white">CrimeVision</span>
              </div>
              <div className="flex flex-wrap justify-center gap-6">
                <a href="#about" className="text-white/50 hover:text-pink-400 transition">About</a>
                <a href="#features" className="text-white/50 hover:text-pink-400 transition">Features</a>
                <a href="#contact" className="text-white/50 hover:text-pink-400 transition">Contact</a>
                <a href="#" className="text-white/50 hover:text-pink-400 transition">Privacy Policy</a>
                <a href="#" className="text-white/50 hover:text-pink-400 transition">Terms of Service</a>
              </div>
            </div>
            <div className="text-center mt-8 text-white/40 text-sm">
              © {new Date().getFullYear()} CrimeVision. All rights reserved.
            </div>
          </div>
        </footer>
      </div>
    </div>
    </ClickSpark>
  );
}

export default LandingPage;