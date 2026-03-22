import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Rocket, Zap, Sparkles, ArrowRight, Check, Star, Users, Briefcase, GraduationCap, Palette, Brain, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HomePage() {
  const { user } = useAuth();
  const [isAnnual, setIsAnnual] = useState(false);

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

  // Individual-focused use cases
  const individualUseCases = [
    {
      icon: <Palette className="w-5 h-5" />,
      title: 'Content Creators',
      description: 'Automate content ideas, scripts, captions, and engagement'
    },
    {
      icon: <GraduationCap className="w-5 h-5" />,
      title: 'Students & Researchers',
      description: 'Research assistant, study notes, paper summaries, citations'
    },
    {
      icon: <Brain className="w-5 h-5" />,
      title: 'Personal Productivity',
      description: 'Task planning, email drafts, scheduling, life organization'
    },
    {
      icon: <BookOpen className="w-5 h-5" />,
      title: 'Learning & Development',
      description: 'Language learning, skill coaching, personalized tutoring'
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

      {/* Hero Section */}
      <section className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent font-medium text-sm mb-8">
              <Star className="w-4 h-4" />
              Save 90%+ vs Traditional AI Consulting
            </div>
            <h1 className="text-5xl md:text-7xl font-heading font-bold tracking-tight leading-[1.1] text-primary mb-6">
              Your Personal AI
              <span className="block bg-gradient-to-r from-accent to-accent-purple bg-clip-text text-transparent">
                Starts at $9/month
              </span>
            </h1>
            <p className="text-lg md:text-xl leading-relaxed text-slate-600 mb-8 max-w-2xl mx-auto">
              From students to enterprises - get AI assistants that actually work. Content creation, research, productivity, or full business automation. No coding required.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/simulator">
                <Button data-testid="hero-simulator-button" size="lg" className="rounded-full px-8 py-6 text-lg bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90 shadow-lg shadow-accent/25 transition-all active:scale-95 font-bold">
                  Try Interactive Demo
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/roi-calculator">
                <Button data-testid="roi-calc-button" size="lg" variant="outline" className="rounded-full px-8 py-6 text-lg border-slate-200 hover:bg-slate-50 transition-all active:scale-95 font-medium">
                  Calculate Your ROI
                </Button>
              </Link>
            </div>
            
            <div className="mt-6 flex items-center justify-center gap-6 text-sm text-slate-600">
              <Link to="/case-studies" className="hover:text-accent transition-colors">
                View Success Stories
              </Link>
              <Link to="/partners" className="hover:text-accent transition-colors">
                Partner Program
              </Link>
            </div>
          </motion.div>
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
