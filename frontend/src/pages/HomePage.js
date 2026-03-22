import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Rocket, Zap, Sparkles, ArrowRight, Check, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HomePage() {
  const { user } = useAuth();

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

  const pricing = [
    {
      name: 'Free',
      price: '$0',
      period: '/month',
      features: ['1 Landing Page', 'LaunchFast Branding', 'Basic Analytics', 'Community Support'],
      cta: 'Get Started',
      popular: false
    },
    {
      name: 'Pro',
      price: '$29',
      period: '/month',
      features: ['Unlimited Pages', 'Custom Domain', 'Remove Branding', 'Priority Support', 'Advanced Analytics'],
      cta: 'Upgrade to Pro',
      popular: true
    },
    {
      name: 'Custom Agents',
      price: '$149+',
      period: '/agent',
      features: ['Tailored AI Agent', 'Industry Specific', 'Full Configuration', 'Implementation Guide', 'Hosting Available'],
      cta: 'Request Agent',
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-slate-100 backdrop-blur-xl bg-white/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="text-2xl font-heading font-bold text-primary">
              LaunchFast AI
            </Link>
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
                      Get Started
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
              Launch Your Business in Minutes
            </div>
            <h1 className="text-5xl md:text-7xl font-heading font-bold tracking-tight leading-[1.1] text-primary mb-6">
              Build & Deploy with
              <span className="block bg-gradient-to-r from-accent to-accent-purple bg-clip-text text-transparent">
                AI-Powered Tools
              </span>
            </h1>
            <p className="text-lg md:text-xl leading-relaxed text-slate-600 mb-8 max-w-2xl mx-auto">
              Create professional landing pages and deploy custom AI agents for your business. No coding required. Start generating revenue instantly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={user ? "/dashboard" : "/register"}>
                <Button data-testid="hero-cta-button" size="lg" className="rounded-full px-8 py-6 text-lg bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90 shadow-lg shadow-accent/25 transition-all active:scale-95 font-bold">
                  Start Building Free
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/marketplace">
                <Button data-testid="browse-agents-button" size="lg" variant="outline" className="rounded-full px-8 py-6 text-lg border-slate-200 hover:bg-slate-50 transition-all active:scale-95 font-medium">
                  Browse AI Agents
                </Button>
              </Link>
            </div>
          </motion.div>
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
              Build, customize, and deploy your business infrastructure in one platform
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

      {/* Pricing Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-heading font-semibold tracking-tight text-primary mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
              Start free, scale as you grow. No hidden fees.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {pricing.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={`relative bg-white border rounded-2xl p-8 transition-all duration-300 ${
                  plan.popular
                    ? 'border-accent shadow-floating scale-105'
                    : 'border-slate-100 shadow-card hover:shadow-md'
                }`}
                data-testid={`pricing-card-${index}`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-accent to-accent-purple text-white text-sm font-bold rounded-full">
                    Most Popular
                  </div>
                )}
                <div className="mb-8">
                  <h3 className="text-xl font-heading font-semibold text-primary mb-2">
                    {plan.name}
                  </h3>
                  <div className="flex items-baseline">
                    <span className="text-5xl font-heading font-bold text-primary">{plan.price}</span>
                    <span className="text-slate-500 ml-2">{plan.period}</span>
                  </div>
                </div>
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-slate-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link to={user ? "/dashboard" : "/register"}>
                  <Button
                    data-testid={`pricing-cta-${index}`}
                    className={`w-full rounded-full py-6 font-semibold transition-all active:scale-95 ${
                      plan.popular
                        ? 'bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90 shadow-lg shadow-accent/25'
                        : 'bg-white border border-slate-200 text-slate-900 hover:bg-slate-50 shadow-sm'
                    }`}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </motion.div>
            ))}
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
              Ready to Launch Your Business?
            </h2>
            <p className="text-xl text-slate-200 mb-8 max-w-2xl mx-auto">
              Join thousands of entrepreneurs building their businesses with AI
            </p>
            <Link to={user ? "/dashboard" : "/register"}>
              <Button data-testid="footer-cta-button" size="lg" className="rounded-full px-8 py-6 text-lg bg-white text-primary hover:bg-slate-50 shadow-lg transition-all active:scale-95 font-bold">
                Get Started Now - It's Free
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
            © 2026 LaunchFast AI. Built for entrepreneurs who move fast.
          </p>
        </div>
      </footer>
    </div>
  );
}