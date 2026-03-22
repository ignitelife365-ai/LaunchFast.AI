import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, TrendingUp, Clock, DollarSign, Users, CheckCircle } from 'lucide-react';

const CASE_STUDIES = [
  {
    company: 'TechCorp Solutions',
    industry: 'Technology',
    size: '250 employees',
    tier: 'Growth Plan',
    logo: '🚀',
    challenge: 'Struggling with customer support scaling as they grew from 50 to 250 employees. Support tickets took 24+ hours to respond.',
    solution: 'Deployed 15 AI agents: 8 for customer support, 4 for sales qualification, 3 for internal HR queries.',
    results: {
      timeSaved: '320 hours/week',
      costSaved: '$480,000/year',
      efficiency: '+85% response time improvement',
      deployment: '2 weeks to full deployment'
    },
    quote: "We evaluated 5 consulting firms quoting $300k-$500k just to build 3 agents. LaunchFast AI delivered 15 agents for $30k/year. The ROI was instant.",
    executive: 'Sarah Chen, CTO'
  },
  {
    company: 'RetailMax Inc',
    industry: 'E-commerce',
    size: '120 employees',
    tier: 'Business Plan',
    logo: '🛍️',
    challenge: 'Manual order processing, inventory tracking, and customer service consuming 40% of staff time.',
    solution: 'Implemented 8 AI agents for order processing, inventory alerts, customer FAQs, and return handling.',
    results: {
      timeSaved: '180 hours/week',
      costSaved: '$280,000/year',
      efficiency: '+70% order processing speed',
      deployment: '10 days from signup to production'
    },
    quote: "Traditional consulting wanted $180k upfront plus $5k/month maintenance. We're paying $12k/year total and getting better results.",
    executive: 'Michael Rodriguez, COO'
  },
  {
    company: 'FinanceFirst Advisory',
    industry: 'Financial Services',
    size: '80 employees',
    tier: 'Professional Plan',
    logo: '💼',
    challenge: 'Client onboarding took 5-7 days, compliance checks were manual, financial reporting was time-intensive.',
    solution: 'Deployed 5 specialized finance agents for client intake, compliance screening, report generation, and client communication.',
    results: {
      timeSaved: '140 hours/week',
      costSaved: '$210,000/year',
      efficiency: '+90% faster client onboarding',
      deployment: '1 week to production'
    },
    quote: "Our compliance costs alone were $150k/year. Now our AI agent handles 80% of routine checks. The platform paid for itself in the first month.",
    executive: 'David Park, Managing Partner'
  },
  {
    company: 'HealthBridge Medical',
    industry: 'Healthcare',
    size: '450 employees',
    tier: 'Enterprise Plan',
    logo: '🏥',
    challenge: 'Patient scheduling, insurance verification, and follow-up communications overwhelming staff across 12 locations.',
    solution: 'Enterprise deployment with 30+ AI agents handling scheduling, insurance checks, appointment reminders, and patient education.',
    results: {
      timeSaved: '600 hours/week',
      costSaved: '$890,000/year',
      efficiency: '+95% appointment booking accuracy',
      deployment: '3 weeks for all 12 locations'
    },
    quote: "We had consultants quoting $800k for a single location. LaunchFast AI deployed across all 12 locations for $96k/year. Game-changing.",
    executive: 'Dr. Emily Watson, Chief Operations Officer'
  }
];

export default function CaseStudiesPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" className="rounded-full">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Home
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-heading font-bold text-primary">Success Stories</h1>
              <p className="text-sm text-slate-600">Real results from companies using LaunchFast AI</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Stats */}
        <Card className="p-8 mb-12 bg-gradient-to-r from-accent/5 to-accent-purple/5 border-accent/20">
          <h2 className="text-3xl font-heading font-bold text-primary mb-8 text-center">Proven Results Across Industries</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-accent" />
              <p className="text-3xl font-bold text-primary mb-1">$1.86M</p>
              <p className="text-sm text-slate-600">Total Annual Savings</p>
            </div>
            <div className="text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 text-accent" />
              <p className="text-3xl font-bold text-primary mb-1">1,240</p>
              <p className="text-sm text-slate-600">Hours Saved/Week</p>
            </div>
            <div className="text-center">
              <Users className="w-8 h-8 mx-auto mb-2 text-accent" />
              <p className="text-3xl font-bold text-primary mb-1">900+</p>
              <p className="text-sm text-slate-600">Employees Impacted</p>
            </div>
            <div className="text-center">
              <DollarSign className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <p className="text-3xl font-bold text-green-600 mb-1">92%</p>
              <p className="text-sm text-slate-600">Average Cost Savings</p>
            </div>
          </div>
        </Card>

        {/* Case Studies */}
        <div className="space-y-8">
          {CASE_STUDIES.map((study, idx) => (
            <Card key={idx} className="p-8 hover:shadow-lg transition-all duration-300">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Company Info */}
                <div className="md:w-1/3">
                  <div className="text-6xl mb-4">{study.logo}</div>
                  <h3 className="text-2xl font-heading font-bold text-primary mb-2">{study.company}</h3>
                  <div className="space-y-1 text-sm text-slate-600">
                    <p><strong>Industry:</strong> {study.industry}</p>
                    <p><strong>Size:</strong> {study.size}</p>
                    <p><strong>Plan:</strong> <span className="text-accent font-semibold">{study.tier}</span></p>
                  </div>

                  {/* Results Grid */}
                  <div className="mt-6 p-4 bg-green-50 rounded-lg">
                    <h4 className="font-semibold text-sm text-primary mb-3">Key Results</h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-green-600">{study.results.timeSaved}</p>
                          <p className="text-slate-600">Time Saved</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-green-600">{study.results.costSaved}</p>
                          <p className="text-slate-600">Annual Savings</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-accent">{study.results.efficiency}</p>
                          <p className="text-slate-600">Efficiency Gain</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-primary">{study.results.deployment}</p>
                          <p className="text-slate-600">Deployment Time</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Story */}
                <div className="md:w-2/3">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-heading font-semibold text-primary mb-2">The Challenge</h4>
                      <p className="text-slate-600">{study.challenge}</p>
                    </div>

                    <div>
                      <h4 className="font-heading font-semibold text-primary mb-2">The Solution</h4>
                      <p className="text-slate-600">{study.solution}</p>
                    </div>

                    <div className="mt-6 p-4 bg-slate-50 border-l-4 border-accent rounded">
                      <p className="text-slate-700 italic mb-2">"{study.quote}"</p>
                      <p className="text-sm font-semibold text-primary">- {study.executive}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <Card className="mt-12 p-12 bg-gradient-to-r from-accent to-accent-purple text-white text-center">
          <h2 className="text-3xl font-heading font-bold mb-4">Ready to Write Your Success Story?</h2>
          <p className="text-xl mb-8 opacity-90">Join hundreds of companies saving millions with AI agents</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/simulator">
              <Button size="lg" className="rounded-full px-8 bg-white text-accent hover:bg-slate-50">
                Try Interactive Demo
              </Button>
            </Link>
            <Link to="/register">
              <Button size="lg" variant="outline" className="rounded-full px-8 border-white text-white hover:bg-white/10">
                Start Free Trial
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}