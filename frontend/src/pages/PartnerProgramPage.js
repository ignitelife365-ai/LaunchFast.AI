import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { ArrowLeft, Handshake, DollarSign, TrendingUp, Award, Zap, CheckCircle } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const BENEFITS = [
  { icon: <DollarSign />, title: '30% Recurring Commission', description: 'Earn 30% of monthly subscription revenue for every client you refer' },
  { icon: <TrendingUp />, title: 'Passive Income Stream', description: 'Build a recurring revenue stream as your referrals continue using the platform' },
  { icon: <Award />, title: 'White-Label Options', description: 'Brand the platform as your own with custom domains and branding' },
  { icon: <Zap />, title: 'Priority Support', description: 'Dedicated partner success manager and priority technical support' },
  { icon: <Handshake />, title: 'Co-Marketing', description: 'Joint case studies, co-branded materials, and marketing support' },
  { icon: <CheckCircle />, title: 'No Upfront Costs', description: 'Free to join, no setup fees, earn from day one' }
];

const IDEAL_PARTNERS = [
  { type: 'Management Consultants', description: 'Offer AI transformation as an additional service to existing clients' },
  { type: 'IT Service Providers', description: 'Add AI agent deployment to your service portfolio' },
  { type: 'Digital Agencies', description: 'Enhance client projects with AI-powered automation' },
  { type: 'System Integrators', description: 'Integrate AI agents into enterprise systems' },
  { type: 'Business Coaches', description: 'Help clients scale faster with AI assistants' },
  { type: 'Software Resellers', description: 'Expand your product catalog with AI solutions' }
];

export default function PartnerProgramPage() {
  const [formData, setFormData] = useState({
    company_name: '',
    contact_name: '',
    email: '',
    phone: '',
    partner_type: 'consultant',
    company_size: '1-10',
    current_clients: '',
    website: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await axios.post(`${API_URL}/partners/apply`, formData);
      toast.success('Application submitted! We\'ll review and contact you within 48 hours.');
      setFormData({
        company_name: '',
        contact_name: '',
        email: '',
        phone: '',
        partner_type: 'consultant',
        company_size: '1-10',
        current_clients: '',
        website: '',
        message: ''
      });
    } catch (error) {
      toast.error('Failed to submit application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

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
              <h1 className="text-xl font-heading font-bold text-primary">Partner Program</h1>
              <p className="text-sm text-slate-600">Earn 30% recurring commission on every referral</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-700 font-medium text-sm mb-6">
            <Handshake className="w-4 h-4" />
            Turn Competitors into Partners
          </div>
          <h1 className="text-4xl md:text-6xl font-heading font-bold text-primary mb-6">
            Partner with LaunchFast AI
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Join our partner program and earn recurring revenue by offering the best AI agent platform to your clients. No technical overhead, no implementation costs.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="mb-16">
          <h2 className="text-3xl font-heading font-bold text-primary text-center mb-12">Partner Benefits</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {BENEFITS.map((benefit, idx) => (
              <Card key={idx} className="p-6 hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-4">
                  {benefit.icon}
                </div>
                <h3 className="font-heading font-semibold text-primary mb-2">{benefit.title}</h3>
                <p className="text-sm text-slate-600">{benefit.description}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Example Earnings */}
        <Card className="p-8 mb-16 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <h2 className="text-2xl font-heading font-bold text-primary mb-6 text-center">Example Partner Earnings</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-sm text-slate-600 mb-2">Refer 5 Business Plan Clients</p>
              <p className="text-3xl font-bold text-green-600 mb-1">$1,798</p>
              <p className="text-xs text-slate-500">Monthly Recurring Revenue</p>
              <p className="text-lg font-semibold text-primary mt-2">$21,576/year</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-600 mb-2">Refer 3 Growth Plan Clients</p>
              <p className="text-3xl font-bold text-green-600 mb-1">$2,249</p>
              <p className="text-xs text-slate-500">Monthly Recurring Revenue</p>
              <p className="text-lg font-semibold text-primary mt-2">$26,988/year</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-600 mb-2">Refer 2 Enterprise Clients</p>
              <p className="text-3xl font-bold text-green-600 mb-1">$4,799</p>
              <p className="text-xs text-slate-500">Monthly Recurring Revenue</p>
              <p className="text-lg font-semibold text-primary mt-2">$57,588/year</p>
            </div>
          </div>
          <p className="text-center text-sm text-slate-600 mt-6">* Based on 30% commission rate. Earnings continue as long as clients stay subscribed.</p>
        </Card>

        {/* Ideal Partners */}
        <div className="mb-16">
          <h2 className="text-3xl font-heading font-bold text-primary text-center mb-12">Ideal for These Partners</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {IDEAL_PARTNERS.map((partner, idx) => (
              <Card key={idx} className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold text-sm">
                    {idx + 1}
                  </div>
                  <h3 className="font-heading font-semibold text-primary">{partner.type}</h3>
                </div>
                <p className="text-sm text-slate-600">{partner.description}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Application Form */}
        <Card className="p-8 max-w-2xl mx-auto">
          <h2 className="text-2xl font-heading font-bold text-primary mb-6">Apply to Become a Partner</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Company Name *</Label>
                <Input
                  required
                  value={formData.company_name}
                  onChange={(e) => setFormData({...formData, company_name: e.target.value})}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Contact Name *</Label>
                <Input
                  required
                  value={formData.contact_name}
                  onChange={(e) => setFormData({...formData, contact_name: e.target.value})}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Email *</Label>
                <Input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Phone</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Partner Type *</Label>
                <Select value={formData.partner_type} onValueChange={(val) => setFormData({...formData, partner_type: val})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="consultant">Management Consultant</SelectItem>
                    <SelectItem value="it_services">IT Service Provider</SelectItem>
                    <SelectItem value="agency">Digital Agency</SelectItem>
                    <SelectItem value="integrator">System Integrator</SelectItem>
                    <SelectItem value="coach">Business Coach</SelectItem>
                    <SelectItem value="reseller">Software Reseller</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Company Size</Label>
                <Select value={formData.company_size} onValueChange={(val) => setFormData({...formData, company_size: val})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1-10">1-10 employees</SelectItem>
                    <SelectItem value="11-50">11-50 employees</SelectItem>
                    <SelectItem value="51-200">51-200 employees</SelectItem>
                    <SelectItem value="201+">201+ employees</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Current Client Count</Label>
                <Input
                  value={formData.current_clients}
                  onChange={(e) => setFormData({...formData, current_clients: e.target.value})}
                  placeholder="Approximate number"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Website</Label>
                <Input
                  value={formData.website}
                  onChange={(e) => setFormData({...formData, website: e.target.value})}
                  placeholder="https://"
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label>Tell us about your business *</Label>
              <Textarea
                required
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                placeholder="What services do you offer? Who are your typical clients? Why would you be a great partner?"
                className="mt-1 min-h-32"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-full bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90 font-bold"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </Button>
          </form>
        </Card>

        {/* FAQ */}
        <div className="mt-16 max-w-3xl mx-auto">
          <h2 className="text-2xl font-heading font-bold text-primary mb-8 text-center">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <Card className="p-6">
              <h3 className="font-semibold text-primary mb-2">How does the commission structure work?</h3>
              <p className="text-sm text-slate-600">You earn 30% of the monthly subscription fee for every client you refer, for as long as they remain a customer. Payments are made monthly.</p>
            </Card>
            <Card className="p-6">
              <h3 className="font-semibold text-primary mb-2">Is there a minimum number of referrals required?</h3>
              <p className="text-sm text-slate-600">No minimums. You can start with one referral and scale at your own pace.</p>
            </Card>
            <Card className="p-6">
              <h3 className="font-semibold text-primary mb-2">Do I need technical expertise?</h3>
              <p className="text-sm text-slate-600">No. We provide all the training, materials, and support. You focus on the relationship, we handle the technology.</p>
            </Card>
            <Card className="p-6">
              <h3 className="font-semibold text-primary mb-2">Can I white-label the platform?</h3>
              <p className="text-sm text-slate-600">Yes! Partners can offer white-labeled solutions with custom branding, domains, and positioning.</p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}