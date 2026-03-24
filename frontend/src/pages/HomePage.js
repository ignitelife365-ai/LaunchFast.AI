import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Rocket, Zap, Sparkles, ArrowRight, Check, Star, Users, Briefcase, GraduationCap, Palette, Brain, BookOpen, Volume2, VolumeX, Play, Pause, User, Building2, Dumbbell, BookOpenCheck, Wallet, Video, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HomePage() {
  const { user } = useAuth();
  const [isAnnual, setIsAnnual] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [userType, setUserType] = useState(null); // null, 'individual', or 'business'
  const videoRef = useRef(null);

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(!isMuted);
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  // Individual use cases
  const individualUseCases = [
    {
      icon: <Dumbbell className="w-8 h-8" />,
      title: 'Fitness Coach',
      description: 'Your personal AI trainer for workouts, nutrition, and fitness goals',
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: <BookOpenCheck className="w-8 h-8" />,
      title: 'Study Assistant',
      description: 'Research help, essay writing, exam prep, and learning companion',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: <Wallet className="w-8 h-8" />,
      title: 'Finance Manager',
      description: 'Budget tracking, investment insights, and financial planning',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: <Video className="w-8 h-8" />,
      title: 'Content Creator',
      description: 'Ideas, scripts, scheduling, and growth strategies for creators',
      color: 'from-pink-500 to-purple-500'
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: 'Productivity',
      description: 'Reminders, task management, and personal organization',
      color: 'from-violet-500 to-indigo-500'
    },
    {
      icon: <Brain className="w-8 h-8" />,
      title: 'Life Assistant',
      description: 'Your Jarvis for everything - questions, planning, and daily help',
      color: 'from-amber-500 to-orange-500'
    }
  ];

  // Business use cases
  const businessUseCases = [
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Customer Service',
      description: '24/7 AI agents that handle support, bookings, and inquiries',
      color: 'from-blue-500 to-indigo-500'
    },
    {
      icon: <Rocket className="w-8 h-8" />,
      title: 'Sales Automation',
      description: 'Lead qualification, follow-ups, and pipeline management',
      color: 'from-green-500 to-teal-500'
    },
    {
      icon: <Palette className="w-8 h-8" />,
      title: 'Marketing AI',
      description: 'Ad creation, campaign management, and content generation',
      color: 'from-pink-500 to-rose-500'
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'Design Studio',
      description: 'AI-powered graphics, branding, and marketing materials',
      color: 'from-purple-500 to-violet-500'
    },
    {
      icon: <Briefcase className="w-8 h-8" />,
      title: 'Operations',
      description: 'Workflow automation, reporting, and team productivity',
      color: 'from-amber-500 to-orange-500'
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Enterprise Solutions',
      description: 'Custom AI deployments for large-scale business needs',
      color: 'from-slate-600 to-slate-800'
    }
  ];

  const features = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'AI Landing Pages',
      description: 'Generate professional landing pages in seconds with AI-powered copywriting'
    },
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: 'Custom AI Agents',
      description: 'Request tailored AI agents for finance, content, support, and more'
    },
    {
      icon: <Rocket className="w-6 h-6" />,
      title: 'Instant Deployment',
      description: 'Launch your business online in minutes, start accepting payments immediately'
    }
  ];

  // Pricing with both monthly and annual options (20% off for annual)
  const pricing = {
    individuals: [
      {
        name: 'Personal',
        monthlyPrice: 9,
        annualPrice: 86,  // 20% off = $9 * 12 * 0.8 = $86.40 rounded
        period: '/month',
        description: 'Perfect for personal productivity',
        icon: <Users className="w-5 h-5" />,
        features: [
          '1 Personal AI Assistant',
          '1 Landing Page',
          'Personal Productivity Tools',
          'Learning & Research Helper',
          'Email Support',
          'Community Access'
        ],
        cta: 'Start Free Trial',
        popular: false,
        badge: 'Best for Students',
        color: 'emerald'
      },
      {
        name: 'Creator',
        monthlyPrice: 29,
        annualPrice: 278,  // 20% off = $29 * 12 * 0.8 = $278.40 rounded
        period: '/month',
        description: 'For content creators & freelancers',
        icon: <Palette className="w-5 h-5" />,
        features: [
          '3 AI Assistants',
          '3 Landing Pages',
          'Content Creation Suite',
          'Social Media Assistant',
          'Writing & Research Tools',
          'Priority Email Support',
          'Custom Branding'
        ],
        cta: 'Start Free Trial',
        popular: true,
        badge: 'Most Popular',
        color: 'violet'
      }
    ],
    business: [
      {
        name: 'Starter',
        monthlyPrice: 49,
        annualPrice: 470,  // 20% off = $49 * 12 * 0.8 = $470.40
        period: '/month',
        description: 'Small teams getting started',
        icon: <Briefcase className="w-5 h-5" />,
        features: [
          '1 Custom AI Agent',
          '3 Landing Pages',
          'Basic Analytics',
          'Email Support',
          'Community Access'
        ],
        cta: 'Start Free Trial',
        popular: false,
        savings: null
      },
      {
        name: 'Professional',
        monthlyPrice: 299,
        annualPrice: 2870,  // 20% off = $299 * 12 * 0.8 = $2,870.40
        period: '/month',
        description: 'Growing businesses',
        icon: <Briefcase className="w-5 h-5" />,
        features: [
          '3 Custom AI Agents',
          '10 Landing Pages',
          'Advanced Analytics',
          'Priority Support',
          'Custom Branding'
        ],
        cta: 'Start Free Trial',
        popular: false,
        savings: 'Save $15k vs consulting'
      },
      {
        name: 'Business',
        monthlyPrice: 999,
        annualPrice: 9590,  // 20% off = $999 * 12 * 0.8 = $9,590.40
        period: '/month',
        description: 'Scaling companies',
        icon: <Briefcase className="w-5 h-5" />,
        features: [
          '10 Custom AI Agents',
          'Unlimited Pages',
          'API Access',
          'Team Collaboration (5 seats)',
          'White-label Options'
        ],
        cta: 'Start Free Trial',
        popular: true,
        savings: 'Save $50k vs consulting'
      },
      {
        name: 'Growth',
        monthlyPrice: 2499,
        annualPrice: 23990,  // 20% off = $2,499 * 12 * 0.8 = $23,990.40
        period: '/month',
        description: 'Large organizations',
        icon: <Briefcase className="w-5 h-5" />,
        features: [
          '25 Custom AI Agents',
          'Multi-Agent Orchestration',
          'Dedicated Manager',
          '99.5% SLA',
          'Advanced Security'
        ],
        cta: 'Start Free Trial',
        popular: false,
        savings: 'Save $250k vs consulting'
      },
      {
        name: 'Enterprise',
        monthlyPrice: 7999,
        annualPrice: 76790,  // 20% off = $7,999 * 12 * 0.8 = $76,790.40
        period: '/month',
        description: 'Global enterprises',
        icon: <Briefcase className="w-5 h-5" />,
        features: [
          'Unlimited AI Agents',
          'Full Platform API',
          'Unlimited Seats',
          'SOC2 Compliance',
          '99.9% SLA'
        ],
        cta: 'Contact Sales',
        popular: false,
        savings: 'Save $500k+ vs consulting'
      },
      {
        name: 'Enterprise Plus',
        monthlyPrice: 0,
        annualPrice: 0,
        period: '',
        description: 'Strategic partnerships',
        icon: <Briefcase className="w-5 h-5" />,
        features: [
          'Everything in Enterprise',
          'Custom Pricing',
          'Royalty Options',
          'Revenue Share',
          'Strategic Partnership'
        ],
        cta: 'Contact Sales',
        popular: false,
        savings: 'Flexible pricing models'
      }
    ]
  };

  const getPrice = (plan) => {
    if (plan.monthlyPrice === 0) return 'Custom';
    const price = isAnnual ? Math.round(plan.annualPrice / 12) : plan.monthlyPrice;
    return `$${price}`;
  };

  const getAnnualSavings = (plan) => {
    if (plan.monthlyPrice === 0) return null;
    const monthlyCost = plan.monthlyPrice * 12;
    const savings = monthlyCost - plan.annualPrice;
    const percent = Math.round((savings / monthlyCost) * 100);
    return percent > 0 ? `Save ${percent}%` : null;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-slate-100 backdrop-blur-xl bg-white/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="text-2xl font-heading font-bold text-primary">
              LaunchFast AI
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link to="/creators" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors">
                For Creators
              </Link>
              <Link to="/deploy" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors">
                Deploy
              </Link>
              <Link to="/#pricing" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors">
                Pricing
              </Link>
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <Link to="/dashboard">
                  <Button data-testid="dashboard-button" className="rounded-full px-6">
                    Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/login">
                    <Button data-testid="login-button" variant="ghost" className="rounded-full">
                      Login
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button data-testid="signup-button" className="rounded-full px-6 bg-primary text-primary-foreground hover:bg-primary-hover shadow-lg shadow-primary/20 transition-all active:scale-95">
                      Start Free Trial
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Video Section - First thing visitors see */}
      <section className="relative bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
        {/* Video Hero */}
        <div className="relative">
          <video 
            ref={videoRef}
            data-testid="hero-video"
            className="w-full h-[60vh] md:h-[70vh] object-cover opacity-90"
            autoPlay 
            muted 
            loop 
            playsInline
            poster="/video_poster.jpg"
            onCanPlay={(e) => e.target.play()}
          >
            <source src="/final_ad_dramatic.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          
          {/* Video Controls */}
          <div className="absolute top-4 right-4 flex items-center gap-2 z-30">
            <button 
              onClick={togglePlay}
              className="p-3 rounded-full bg-black/50 hover:bg-black/70 text-white transition-all backdrop-blur-sm"
              data-testid="video-play-toggle"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
            <button 
              onClick={toggleMute}
              className="p-3 rounded-full bg-black/50 hover:bg-black/70 text-white transition-all backdrop-blur-sm"
              data-testid="video-sound-toggle"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>
          
          {/* Overlay with CTA */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent flex items-end">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 md:pb-20 w-full">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="text-center md:text-left"
              >
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold tracking-tight leading-[1.1] text-white mb-4">
                  Your AI Assistant
                  <span className="block bg-gradient-to-r from-emerald-400 to-violet-400 bg-clip-text text-transparent">
                    That Never Sleeps
                  </span>
                </h1>
                <p className="text-lg md:text-xl text-slate-300 mb-8 max-w-2xl">
                  24/7 customer service. Instant responses. Real conversations. 
                  Your customers will never know the difference.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                  <Link to="/register">
                    <Button data-testid="hero-cta-button" size="lg" className="rounded-full px-10 py-7 text-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:from-emerald-600 hover:to-emerald-700 shadow-2xl shadow-emerald-500/30 transition-all active:scale-95 font-bold">
                      Start Free Today
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </Link>
                  <Link to="/simulator">
                    <Button data-testid="hero-demo-button" size="lg" variant="outline" className="rounded-full px-10 py-7 text-lg border-white/30 text-white hover:bg-white/10 transition-all active:scale-95 font-medium backdrop-blur-sm">
                      Try Live Demo
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
        
        {/* Trust badges under video */}
        <div className="bg-slate-900 py-6 border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-center gap-8 text-slate-400 text-sm">
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 text-emerald-500" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 text-emerald-500" />
                <span>Setup in 2 minutes</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 text-emerald-500" />
                <span>Cancel anytime</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <span>4.9/5 from 2,000+ users</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* User Type Selector - Individual or Business */}
      <section className="py-12 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-primary mb-3">
              How will you use LaunchFast AI?
            </h2>
            <p className="text-slate-600">Select to see features tailored for you</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-2xl mx-auto">
            <button
              onClick={() => setUserType('individual')}
              data-testid="select-individual"
              className={`flex-1 p-6 rounded-2xl border-2 transition-all ${
                userType === 'individual'
                  ? 'border-violet-500 bg-violet-50 shadow-lg shadow-violet-500/20'
                  : 'border-slate-200 bg-white hover:border-violet-300 hover:shadow-md'
              }`}
            >
              <div className={`w-14 h-14 rounded-xl mx-auto mb-4 flex items-center justify-center ${
                userType === 'individual' ? 'bg-violet-500 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                <User className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-lg text-primary mb-1">Individual</h3>
              <p className="text-sm text-slate-500">Personal AI assistant for productivity, fitness, finance, learning & more</p>
            </button>
            
            <button
              onClick={() => setUserType('business')}
              data-testid="select-business"
              className={`flex-1 p-6 rounded-2xl border-2 transition-all ${
                userType === 'business'
                  ? 'border-emerald-500 bg-emerald-50 shadow-lg shadow-emerald-500/20'
                  : 'border-slate-200 bg-white hover:border-emerald-300 hover:shadow-md'
              }`}
            >
              <div className={`w-14 h-14 rounded-xl mx-auto mb-4 flex items-center justify-center ${
                userType === 'business' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                <Building2 className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-lg text-primary mb-1">Business</h3>
              <p className="text-sm text-slate-500">AI agents for customer service, sales, marketing & operations</p>
            </button>
          </div>
        </div>
      </section>

      {/* Dynamic Content Based on User Type */}
      <AnimatePresence mode="wait">
        {userType === 'individual' && (
          <motion.section
            key="individual"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="py-16 bg-gradient-to-b from-violet-50 to-white"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-100 text-violet-700 font-medium text-sm mb-4">
                  <User className="w-4 h-4" />
                  For Individuals & Creators
                </div>
                <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-4">
                  Your Personal Jarvis
                </h2>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                  An AI assistant that knows you, helps you, and grows with you. Available on web, mobile, and desktop.
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {individualUseCases.map((useCase, index) => (
                  <motion.div
                    key={useCase.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-lg hover:border-violet-200 transition-all group"
                  >
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${useCase.color} text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      {useCase.icon}
                    </div>
                    <h3 className="font-bold text-lg text-primary mb-2">{useCase.title}</h3>
                    <p className="text-slate-600 text-sm">{useCase.description}</p>
                  </motion.div>
                ))}
              </div>
              
              <div className="text-center mt-10">
                <Link to="/register">
                  <Button size="lg" className="rounded-full px-8 py-6 text-lg bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:opacity-90 shadow-lg shadow-violet-500/25" data-testid="individual-cta">
                    Get Your Personal AI
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <p className="text-sm text-slate-500 mt-3">Free trial • No credit card required</p>
              </div>
            </div>
          </motion.section>
        )}

        {userType === 'business' && (
          <motion.section
            key="business"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="py-16 bg-gradient-to-b from-emerald-50 to-white"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 text-emerald-700 font-medium text-sm mb-4">
                  <Building2 className="w-4 h-4" />
                  For Businesses
                </div>
                <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-4">
                  AI-Powered Business Growth
                </h2>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                  Deploy intelligent agents that work 24/7 to serve customers, close deals, and scale your operations.
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {businessUseCases.map((useCase, index) => (
                  <motion.div
                    key={useCase.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-lg hover:border-emerald-200 transition-all group"
                  >
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${useCase.color} text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      {useCase.icon}
                    </div>
                    <h3 className="font-bold text-lg text-primary mb-2">{useCase.title}</h3>
                    <p className="text-slate-600 text-sm">{useCase.description}</p>
                  </motion.div>
                ))}
              </div>
              
              <div className="text-center mt-10">
                <Link to="/enterprise">
                  <Button size="lg" className="rounded-full px-8 py-6 text-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:opacity-90 shadow-lg shadow-emerald-500/25" data-testid="business-cta">
                    Talk to Sales
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <p className="text-sm text-slate-500 mt-3">Custom pricing • Enterprise support • SLA included</p>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Value Proposition Section */}
      <section className="py-16 md:py-24 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent font-medium text-sm mb-6">
                <Star className="w-4 h-4" />
                Save 90%+ vs Traditional AI Consulting
              </div>
              <h2 className="text-3xl md:text-5xl font-heading font-bold tracking-tight leading-[1.1] text-primary mb-6">
                Why Pay Enterprise Prices
                <span className="block bg-gradient-to-r from-accent to-accent-purple bg-clip-text text-transparent">
                  For Simple AI Solutions?
                </span>
              </h2>
              <p className="text-lg leading-relaxed text-slate-600 mb-8 max-w-xl">
                Enterprise AI agencies charge tens of thousands monthly. We deliver the same results for a fraction of the cost. Same AI. Same quality. Save thousands every month.
              </p>
              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-primary">AI that sounds human</p>
                    <p className="text-sm text-slate-500">Your customers won't know the difference</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-primary">Works 24/7/365</p>
                    <p className="text-sm text-slate-500">Never takes breaks, never calls in sick</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-primary">Ready in minutes, not months</p>
                    <p className="text-sm text-slate-500">No developers, no consultants, no headaches</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/simulator">
                  <Button data-testid="hero-simulator-button" size="lg" className="rounded-full px-8 py-6 text-lg bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90 shadow-lg shadow-accent/25 transition-all active:scale-95 font-bold">
                    Try Interactive Demo
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/ads">
                  <Button data-testid="roi-calc-button" size="lg" variant="outline" className="rounded-full px-8 py-6 text-lg border-slate-200 hover:bg-slate-50 transition-all active:scale-95 font-medium">
                    AI Ad Generator
                  </Button>
                </Link>
              </div>
              
              <div className="mt-6 flex items-center gap-6 text-sm text-slate-600">
                <Link to="/case-studies" className="hover:text-accent transition-colors">
                  View Success Stories
                </Link>
                <Link to="/partners" className="hover:text-accent transition-colors">
                  Partner Program
                </Link>
              </div>
            </motion.div>

            {/* Value comparison */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="bg-slate-50 rounded-2xl p-8 border border-slate-200">
                <h3 className="text-xl font-bold text-primary mb-6">Traditional AI Agency vs LaunchFast AI</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-slate-200">
                    <span className="text-slate-600">Monthly Cost</span>
                    <div className="flex items-center gap-4">
                      <span className="text-red-500 line-through">$10,000+</span>
                      <span className="text-emerald-600 font-bold text-lg">Up to 99% less</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-slate-200">
                    <span className="text-slate-600">Setup Time</span>
                    <div className="flex items-center gap-4">
                      <span className="text-red-500 line-through">3-6 months</span>
                      <span className="text-emerald-600 font-bold">Minutes</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-slate-200">
                    <span className="text-slate-600">Technical Skills</span>
                    <div className="flex items-center gap-4">
                      <span className="text-red-500 line-through">Required</span>
                      <span className="text-emerald-600 font-bold">None</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-slate-200">
                    <span className="text-slate-600">Long-term Contract</span>
                    <div className="flex items-center gap-4">
                      <span className="text-red-500 line-through">12 months</span>
                      <span className="text-emerald-600 font-bold">Cancel anytime</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-slate-600">24/7 Availability</span>
                    <div className="flex items-center gap-4">
                      <span className="text-red-500 line-through">Extra cost</span>
                      <span className="text-emerald-600 font-bold">Included</span>
                    </div>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                  <p className="text-emerald-800 font-semibold text-center">
                    Save <span className="text-2xl">thousands</span> every year
                  </p>
                </div>
              </div>
              {/* Floating elements */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-lg p-4 z-20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <Check className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-primary text-sm">AI Ready</p>
                    <p className="text-xs text-slate-500">Deploy in minutes</p>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg p-4 z-20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-violet-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-primary text-sm">10x Faster</p>
                    <p className="text-xs text-slate-500">Than manual work</p>
                  </div>
                </div>
              </div>
              {/* Background gradient */}
              <div className="absolute inset-0 bg-gradient-to-r from-violet-200 to-pink-200 rounded-3xl -rotate-3 scale-105 -z-10 opacity-50"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Individual Use Cases Section */}
      <section className="py-16 bg-gradient-to-b from-white to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-heading font-semibold tracking-tight text-primary mb-4">
              AI Assistants for Everyone
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Not just for businesses - perfect for individuals who want to supercharge their productivity
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {individualUseCases.map((useCase, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white border border-slate-100 rounded-xl p-6 hover:shadow-md transition-all duration-300 text-center"
              >
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent mx-auto mb-4">
                  {useCase.icon}
                </div>
                <h3 className="text-lg font-semibold text-primary mb-2">{useCase.title}</h3>
                <p className="text-sm text-slate-600">{useCase.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-heading font-semibold tracking-tight text-primary mb-4">
              Everything You Need to Launch
            </h2>
            <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
              Build, customize, and deploy your AI assistants in one platform
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white border border-slate-100 shadow-card rounded-2xl p-8 hover:shadow-md transition-all duration-300"
                data-testid={`feature-card-${index}`}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-accent to-accent-purple flex items-center justify-center text-white mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-heading font-semibold text-primary mb-3">
                  {feature.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Visual Showcase Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-heading font-semibold text-primary mb-4">
              See It In Action
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Real examples of what you can create with LaunchFast AI
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* AI Chat Interface */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="group"
            >
              <div className="relative overflow-hidden rounded-2xl shadow-lg">
                <img 
                  src="https://static.prod-images.emergentagent.com/jobs/50f38844-8524-433b-96f3-2cf03c386e41/images/cdfa1163dc656a480f76d475d6bad870016774b1c6c08aec08691c6471486832.png" 
                  alt="AI Chat Interface" 
                  className="w-full h-80 object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-xl font-bold text-white mb-2">AI Chat Assistant</h3>
                  <p className="text-white/80 text-sm">Human-like conversations that help your customers 24/7</p>
                </div>
              </div>
            </motion.div>

            {/* Ad Creative Examples */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
              className="group"
            >
              <div className="relative overflow-hidden rounded-2xl shadow-lg">
                <img 
                  src="https://static.prod-images.emergentagent.com/jobs/50f38844-8524-433b-96f3-2cf03c386e41/images/e88db706111de451e0082773e9c229b3364e2da2e612523f5e6cf10b39531d2c.png" 
                  alt="AI Generated Ad Creatives" 
                  className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-xl font-bold text-white mb-2">AI Ad Generator</h3>
                  <p className="text-white/80 text-sm">Create stunning ad campaigns for any platform instantly</p>
                </div>
              </div>
              <Link to="/ads" className="mt-4 inline-flex items-center text-accent hover:underline text-sm font-medium">
                Try Ad Generator <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </motion.div>

            {/* Content Creator Workspace */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              className="group"
            >
              <div className="relative overflow-hidden rounded-2xl shadow-lg">
                <img 
                  src="https://static.prod-images.emergentagent.com/jobs/50f38844-8524-433b-96f3-2cf03c386e41/images/54541065896bb1f75f8c349a69570e6971273585e7522cd4832773f708d467c4.png" 
                  alt="Content Creator Workspace" 
                  className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-xl font-bold text-white mb-2">Creator Studio</h3>
                  <p className="text-white/80 text-sm">Tools for YouTube, TikTok, and Instagram creators</p>
                </div>
              </div>
              <Link to="/creators" className="mt-4 inline-flex items-center text-accent hover:underline text-sm font-medium">
                Explore Creator Tools <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </motion.div>
          </div>

          {/* Video Demo Section */}
          <div className="mt-16">
            <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-3xl p-8 md:p-12">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <h3 className="text-3xl font-heading font-bold text-white mb-4">
                    Watch How It Works
                  </h3>
                  <p className="text-white/80 mb-6">
                    See how businesses are using LaunchFast AI to automate their workflows, 
                    generate content, and scale their operations.
                  </p>
                  <Link to="/simulator">
                    <Button size="lg" className="rounded-full bg-white text-violet-600 hover:bg-violet-50 font-semibold">
                      Try Live Demo
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </div>
                <div className="relative">
                  <div className="aspect-video bg-black/20 rounded-xl flex items-center justify-center cursor-pointer hover:bg-black/30 transition-colors">
                    <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center">
                      <div className="w-0 h-0 border-l-[20px] border-l-violet-600 border-y-[12px] border-y-transparent ml-1"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section - Individuals */}
      <section className="py-24" id="pricing">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Billing Toggle */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-heading font-semibold tracking-tight text-primary mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-8">
              Start free, scale as you grow. No hidden fees.
            </p>
            
            {/* Annual/Monthly Toggle */}
            <div className="flex items-center justify-center gap-4" data-testid="billing-toggle">
              <span className={`text-sm font-medium ${!isAnnual ? 'text-primary' : 'text-slate-500'}`}>
                Monthly
              </span>
              <Switch
                checked={isAnnual}
                onCheckedChange={setIsAnnual}
                className="data-[state=checked]:bg-accent"
              />
              <span className={`text-sm font-medium ${isAnnual ? 'text-primary' : 'text-slate-500'}`}>
                Annual
              </span>
              {isAnnual && (
                <span className="ml-2 px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">
                  Save 20%
                </span>
              )}
            </div>
          </div>

          {/* Individual Plans */}
          <div className="mb-20">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 text-emerald-700 font-medium text-sm mb-4">
                <Users className="w-4 h-4" />
                For Individuals & Creators
              </div>
              <h3 className="text-2xl font-heading font-semibold text-primary">
                Personal AI Assistants
              </h3>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
              {pricing.individuals.map((plan, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className={`relative bg-white border rounded-2xl p-8 transition-all duration-300 ${
                    plan.popular
                      ? 'border-violet-400 shadow-lg shadow-violet-100 scale-105'
                      : 'border-slate-100 shadow-card hover:shadow-md'
                  }`}
                  data-testid={`individual-pricing-card-${index}`}
                >
                  {plan.badge && (
                    <div className={`absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 text-white text-sm font-bold rounded-full ${
                      plan.popular ? 'bg-gradient-to-r from-violet-500 to-purple-600' : 'bg-emerald-500'
                    }`}>
                      {plan.badge}
                    </div>
                  )}
                  
                  <div className="mb-6">
                    <h3 className="text-xl font-heading font-semibold text-primary mb-1">
                      {plan.name}
                    </h3>
                    <p className="text-sm text-slate-500">{plan.description}</p>
                  </div>
                  
                  <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-5xl font-heading font-bold text-primary">
                        {getPrice(plan)}
                      </span>
                      <span className="text-slate-500">/month</span>
                    </div>
                    {isAnnual && getAnnualSavings(plan) && (
                      <p className="text-sm text-green-600 font-medium mt-1">
                        {getAnnualSavings(plan)} with annual billing
                      </p>
                    )}
                    {isAnnual && (
                      <p className="text-xs text-slate-400 mt-1">
                        Billed ${plan.annualPrice}/year
                      </p>
                    )}
                  </div>
                  
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span className="text-slate-600 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Link to={user ? "/dashboard" : "/register"}>
                    <Button
                      data-testid={`individual-cta-${index}`}
                      className={`w-full rounded-full py-6 font-semibold transition-all active:scale-95 ${
                        plan.popular
                          ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:opacity-90 shadow-lg shadow-violet-200'
                          : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-100'
                      }`}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Business Plans */}
          <div>
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-medium text-sm mb-4">
                <Briefcase className="w-4 h-4" />
                For Teams & Businesses
              </div>
              <h3 className="text-2xl font-heading font-semibold text-primary">
                Business & Enterprise Solutions
              </h3>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {pricing.business.map((plan, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className={`relative bg-white border rounded-2xl p-6 transition-all duration-300 ${
                    plan.popular
                      ? 'border-accent shadow-floating scale-105'
                      : 'border-slate-100 shadow-card hover:shadow-md'
                  }`}
                  data-testid={`business-pricing-card-${index}`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-accent to-accent-purple text-white text-sm font-bold rounded-full">
                      Most Popular
                    </div>
                  )}
                  
                  <div className="mb-4">
                    <h3 className="text-lg font-heading font-semibold text-primary mb-1">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-slate-500">{plan.description}</p>
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-heading font-bold text-primary">
                        {getPrice(plan)}
                      </span>
                      {plan.monthlyPrice > 0 && (
                        <span className="text-slate-500 text-sm">/month</span>
                      )}
                    </div>
                    {isAnnual && getAnnualSavings(plan) && (
                      <p className="text-xs text-green-600 font-medium mt-1">
                        {getAnnualSavings(plan)}
                      </p>
                    )}
                  </div>
                  
                  <ul className="space-y-2 mb-6">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                        <span className="text-slate-600 text-xs">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {plan.savings && (
                    <p className="text-xs font-semibold text-green-600 mb-4">{plan.savings}</p>
                  )}
                  
                  {plan.cta === 'Contact Sales' ? (
                    <Link to="/enterprise-contact">
                      <Button
                        data-testid={`business-contact-${index}`}
                        className={`w-full rounded-full py-5 text-sm font-semibold transition-all active:scale-95 ${
                          plan.popular
                            ? 'bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90'
                            : 'bg-primary text-white hover:bg-primary-hover'
                        }`}
                      >
                        {plan.cta}
                      </Button>
                    </Link>
                  ) : (
                    <Link to={user ? "/dashboard" : "/register"}>
                      <Button
                        data-testid={`business-cta-${index}`}
                        className={`w-full rounded-full py-5 text-sm font-semibold transition-all active:scale-95 ${
                          plan.popular
                            ? 'bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90'
                            : 'bg-white border border-slate-200 text-slate-900 hover:bg-slate-50'
                        }`}
                      >
                        {plan.cta}
                      </Button>
                    </Link>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-heading font-bold text-white mb-6">
              Ready to Get Your AI Assistant?
            </h2>
            <p className="text-xl text-slate-200 mb-8 max-w-2xl mx-auto">
              Join thousands of individuals and businesses using AI to work smarter
            </p>
            <Link to={user ? "/dashboard" : "/register"}>
              <Button data-testid="footer-cta-button" size="lg" className="rounded-full px-8 py-6 text-lg bg-white text-primary hover:bg-slate-50 shadow-lg transition-all active:scale-95 font-bold">
                Start Free Trial - No Credit Card
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Social Media Ad Downloads Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-heading font-bold text-primary mb-4">
              Share Our Story
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Download our promotional video in different formats for your social media campaigns
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {/* Horizontal - YouTube/Website */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 text-center">
              <div className="w-16 h-10 bg-gradient-to-r from-red-500 to-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <span className="text-white text-xs font-bold">16:9</span>
              </div>
              <h3 className="font-semibold text-primary mb-2">Horizontal</h3>
              <p className="text-sm text-slate-500 mb-4">YouTube, Website, LinkedIn</p>
              <a href="/final_ad_dramatic.mp4" download="LaunchFastAI_Ad_Horizontal.mp4">
                <Button variant="outline" className="w-full rounded-full" data-testid="download-horizontal">
                  Download (12MB)
                </Button>
              </a>
            </div>
            
            {/* Vertical - TikTok/Reels */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 text-center">
              <div className="w-10 h-16 bg-gradient-to-r from-pink-500 to-violet-500 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <span className="text-white text-xs font-bold">9:16</span>
              </div>
              <h3 className="font-semibold text-primary mb-2">Vertical</h3>
              <p className="text-sm text-slate-500 mb-4">TikTok, Reels, Stories</p>
              <a href="/final_ad_vertical.mp4" download="LaunchFastAI_Ad_Vertical.mp4">
                <Button variant="outline" className="w-full rounded-full" data-testid="download-vertical">
                  Download (11MB)
                </Button>
              </a>
            </div>
            
            {/* Square - Instagram/Facebook */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <span className="text-white text-xs font-bold">1:1</span>
              </div>
              <h3 className="font-semibold text-primary mb-2">Square</h3>
              <p className="text-sm text-slate-500 mb-4">Instagram, Facebook Feed</p>
              <a href="/final_ad_square.mp4" download="LaunchFastAI_Ad_Square.mp4">
                <Button variant="outline" className="w-full rounded-full" data-testid="download-square">
                  Download (14MB)
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-slate-500">
            © 2026 LaunchFast AI. Built for everyone who wants to work smarter.
          </p>
        </div>
      </footer>
    </div>
  );
}
