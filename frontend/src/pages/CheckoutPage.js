import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Check, Zap, ArrowRight, Shield, Clock, Star, Tag, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const PLANS = {
  individuals: [
    {
      id: 'personal',
      name: 'Personal',
      description: 'Perfect for students & personal productivity',
      monthlyPrice: 9,
      annualPrice: 86,  // 20% off
      features: [
        '1 Personal AI Assistant',
        '1 Landing Page',
        'Personal Productivity Tools',
        'Learning & Research Assistant',
        'Email Support',
        'Community Access'
      ],
      badge: 'Best for Students',
      popular: false,
      color: 'emerald'
    },
    {
      id: 'creator',
      name: 'Creator',
      description: 'For content creators & freelancers',
      monthlyPrice: 29,
      annualPrice: 278,  // 20% off
      features: [
        '3 AI Assistants',
        '3 Landing Pages',
        'Content Creation Suite',
        'Social Media Assistant',
        'Writing & Research Tools',
        'Priority Email Support',
        'Custom Branding'
      ],
      badge: 'Most Popular',
      popular: true,
      color: 'violet'
    }
  ],
  business: [
    {
      id: 'starter',
      name: 'Starter',
      description: 'Small teams getting started',
      monthlyPrice: 49,
      annualPrice: 470,  // 20% off
      features: [
        '1 Custom AI Agent',
        '3 Landing Pages',
        'Basic Analytics',
        'Email Support',
        'Community Access'
      ],
      savings: null,
      popular: false
    },
    {
      id: 'professional',
      name: 'Professional',
      description: 'Growing businesses',
      monthlyPrice: 299,
      annualPrice: 2870,  // 20% off
      features: [
        '3 Custom AI Agents',
        '10 Landing Pages',
        'Advanced Analytics',
        'Priority Support',
        'Custom Branding'
      ],
      savings: 'Save $15k vs consulting',
      popular: false
    },
    {
      id: 'business',
      name: 'Business',
      description: 'Scaling companies',
      monthlyPrice: 999,
      annualPrice: 9590,  // 20% off
      features: [
        '10 Custom AI Agents',
        'Unlimited Pages',
        'API Access',
        'Team Collaboration (5 seats)',
        'White-label Options'
      ],
      savings: 'Save $50k vs consulting',
      popular: true
    },
    {
      id: 'growth',
      name: 'Growth',
      description: 'Large organizations',
      monthlyPrice: 2499,
      annualPrice: 23990,  // 20% off
      features: [
        '25 Custom AI Agents',
        'Multi-Agent Orchestration',
        'Dedicated Manager',
        '99.5% SLA',
        'Advanced Security'
      ],
      savings: 'Save $250k vs consulting',
      popular: false
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      description: 'Global enterprises',
      monthlyPrice: 7999,
      annualPrice: 76790,  // 20% off
      features: [
        'Unlimited AI Agents',
        'Full Platform API',
        'Unlimited Seats',
        'SOC2 Compliance',
        '99.9% SLA'
      ],
      savings: 'Save $500k+ vs consulting',
      popular: false
    }
  ]
};

export default function CheckoutPage() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [loading, setLoading] = useState(null);
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = async (planId) => {
    if (!user) {
      toast.error('Please login or register to subscribe');
      navigate('/register');
      return;
    }

    setLoading(planId);
    
    try {
      const packageId = `${planId}_${isAnnual ? 'annual' : 'monthly'}`;
      
      const response = await axios.post(
        `${API_URL}/checkout/session`,
        {
          package_id: packageId,
          origin_url: window.location.origin,
          metadata: {
            billing_cycle: isAnnual ? 'annual' : 'monthly'
          }
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Redirect to Stripe Checkout
      if (response.data.checkout_url) {
        window.location.href = response.data.checkout_url;
      } else {
        toast.error('Failed to create checkout session');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.detail || 'Failed to start checkout');
    } finally {
      setLoading(null);
    }
  };

  const getPrice = (plan) => {
    return isAnnual ? Math.round(plan.annualPrice / 12) : plan.monthlyPrice;
  };

  const getSavings = () => {
    return isAnnual ? '20%' : null;
  };

  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-accent/10 text-accent">
            <Zap className="w-4 h-4 mr-2 inline" />
            14-Day Free Trial on All Plans
          </Badge>
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-primary mb-4">
            Choose Your Plan
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
            Start free, scale as you grow. Cancel anytime.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4" data-testid="checkout-billing-toggle">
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
              <Badge className="ml-2 bg-green-100 text-green-700">
                Save {getSavings()}
              </Badge>
            )}
          </div>
        </div>

        {/* Trust Badges */}
        <div className="flex justify-center gap-8 mb-12">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Shield className="w-5 h-5 text-green-500" />
            <span>Secure Payment</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Clock className="w-5 h-5 text-green-500" />
            <span>Cancel Anytime</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Star className="w-5 h-5 text-green-500" />
            <span>Money-back Guarantee</span>
          </div>
        </div>

        {/* Individual Plans */}
        <div className="mb-16">
          <h2 className="text-2xl font-heading font-semibold text-center text-primary mb-8">
            For Individuals & Creators
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {PLANS.individuals.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`relative p-8 h-full ${
                  plan.popular 
                    ? 'border-2 border-violet-400 shadow-lg shadow-violet-100' 
                    : 'border border-slate-200'
                }`}>
                  {plan.badge && (
                    <div className={`absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 text-white text-sm font-bold rounded-full ${
                      plan.popular ? 'bg-violet-500' : 'bg-emerald-500'
                    }`}>
                      {plan.badge}
                    </div>
                  )}
                  
                  <h3 className="text-xl font-heading font-bold text-primary">{plan.name}</h3>
                  <p className="text-sm text-slate-500 mb-4">{plan.description}</p>
                  
                  <div className="mb-6">
                    <span className="text-5xl font-heading font-bold text-primary">
                      ${getPrice(plan)}
                    </span>
                    <span className="text-slate-500">/month</span>
                    {isAnnual && (
                      <p className="text-sm text-green-600 mt-1">
                        Billed ${plan.annualPrice}/year
                      </p>
                    )}
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <Check className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                          plan.popular ? 'text-violet-500' : 'text-emerald-500'
                        }`} />
                        <span className="text-sm text-slate-600">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    onClick={() => handleCheckout(plan.id)}
                    disabled={loading === plan.id}
                    className={`w-full rounded-full py-6 font-semibold ${
                      plan.popular
                        ? 'bg-violet-500 text-white hover:bg-violet-600'
                        : 'bg-emerald-500 text-white hover:bg-emerald-600'
                    }`}
                    data-testid={`checkout-${plan.id}`}
                  >
                    {loading === plan.id ? 'Processing...' : 'Start Free Trial'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Business Plans */}
        <div>
          <h2 className="text-2xl font-heading font-semibold text-center text-primary mb-8">
            For Teams & Businesses
          </h2>
          <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-6">
            {PLANS.business.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`relative p-6 h-full ${
                  plan.popular 
                    ? 'border-2 border-accent shadow-lg' 
                    : 'border border-slate-200'
                }`}>
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-accent text-white text-xs font-bold rounded-full">
                      Most Popular
                    </div>
                  )}
                  
                  <h3 className="text-lg font-heading font-bold text-primary">{plan.name}</h3>
                  <p className="text-xs text-slate-500 mb-4">{plan.description}</p>
                  
                  <div className="mb-4">
                    <span className="text-3xl font-heading font-bold text-primary">
                      ${getPrice(plan)}
                    </span>
                    <span className="text-slate-500 text-sm">/mo</span>
                  </div>

                  <ul className="space-y-2 mb-6">
                    {plan.features.slice(0, 4).map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 mt-0.5 flex-shrink-0 text-accent" />
                        <span className="text-xs text-slate-600">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {plan.savings && (
                    <p className="text-xs font-semibold text-green-600 mb-4">{plan.savings}</p>
                  )}

                  <Button
                    onClick={() => plan.id === 'enterprise' ? navigate('/enterprise-contact') : handleCheckout(plan.id)}
                    disabled={loading === plan.id}
                    className={`w-full rounded-full text-sm ${
                      plan.popular
                        ? 'bg-accent text-white hover:bg-accent/90'
                        : 'bg-white border border-slate-200 text-slate-900 hover:bg-slate-50'
                    }`}
                    data-testid={`checkout-${plan.id}`}
                  >
                    {loading === plan.id ? '...' : plan.id === 'enterprise' ? 'Contact Sales' : 'Start Trial'}
                  </Button>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* FAQ / Trust Section */}
        <div className="mt-16 text-center">
          <p className="text-sm text-slate-500">
            Questions? <a href="/enterprise-contact" className="text-accent hover:underline">Contact our sales team</a> or chat with Sarah below.
          </p>
        </div>
      </div>
    </div>
  );
}
