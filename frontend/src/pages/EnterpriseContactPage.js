import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { ArrowLeft, Building2, CheckCircle, Shield, Zap, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const INDUSTRIES = [
  'Financial Services',
  'Healthcare',
  'Legal',
  'Real Estate',
  'Manufacturing',
  'Education',
  'Hospitality',
  'Logistics',
  'Retail & E-commerce',
  'Technology',
  'Marketing & Advertising',
  'Other'
];

const COMPANY_SIZES = [
  '1-10 employees',
  '11-50 employees',
  '51-200 employees',
  '201-500 employees',
  '501-1000 employees',
  '1000+ employees'
];

const USE_CASES = [
  'Customer Support Automation',
  'Sales & Lead Generation',
  'Content Creation',
  'Data Analysis & Reporting',
  'Finance & Bookkeeping',
  'HR & Recruitment',
  'IT Operations',
  'Marketing Automation',
  'Legal Document Processing',
  'Other'
];

const TIMELINES = [
  'Immediate (within 2 weeks)',
  '1-3 months',
  '3-6 months',
  '6+ months',
  'Just exploring'
];

const BUDGET_RANGES = [
  'Under $5,000/month',
  '$5,000 - $10,000/month',
  '$10,000 - $25,000/month',
  '$25,000 - $50,000/month',
  '$50,000+/month',
  'Not sure yet'
];

export default function EnterpriseContactPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [contactId, setContactId] = useState(null);
  
  const [formData, setFormData] = useState({
    company_name: '',
    contact_name: '',
    job_title: '',
    email: '',
    phone: '',
    website: '',
    industry: '',
    company_size: '',
    annual_revenue: '',
    num_agents_needed: '',
    primary_use_cases: [],
    current_pain_points: '',
    existing_tools: '',
    integration_requirements: '',
    timeline: '',
    budget_range: '',
    compliance_needs: [],
    deployment_preference: 'cloud',
    additional_notes: ''
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleUseCaseToggle = (useCase) => {
    setFormData(prev => ({
      ...prev,
      primary_use_cases: prev.primary_use_cases.includes(useCase)
        ? prev.primary_use_cases.filter(u => u !== useCase)
        : [...prev.primary_use_cases, useCase]
    }));
  };

  const handleComplianceToggle = (compliance) => {
    setFormData(prev => ({
      ...prev,
      compliance_needs: prev.compliance_needs.includes(compliance)
        ? prev.compliance_needs.filter(c => c !== compliance)
        : [...prev.compliance_needs, compliance]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.company_name || !formData.contact_name || !formData.email) {
      toast.error('Please fill in required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/enterprise/contact`, formData);
      setContactId(response.data.contact_id);
      setSubmitted(true);
      toast.success('Your inquiry has been submitted!');
    } catch (error) {
      toast.error('Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="p-8 text-center" data-testid="success-card">
              <CheckCircle className="w-20 h-20 mx-auto mb-6 text-green-500" />
              <h1 className="text-3xl font-heading font-bold text-primary mb-4">
                Thank You for Your Interest!
              </h1>
              <p className="text-lg text-slate-600 mb-6">
                Our enterprise team will contact you within 4 business hours.
              </p>
              
              <div className="bg-slate-50 rounded-lg p-6 mb-8 text-left">
                <h3 className="font-semibold text-primary mb-3">What happens next?</h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li className="flex items-start gap-2">
                    <span className="text-accent font-bold">1.</span>
                    <span>Our team reviews your requirements within 4 hours</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent font-bold">2.</span>
                    <span>We schedule a personalized demo call</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent font-bold">3.</span>
                    <span>You receive a custom proposal tailored to your needs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent font-bold">4.</span>
                    <span>We begin implementation within your timeline</span>
                  </li>
                </ul>
              </div>

              <p className="text-sm text-slate-500 mb-6">
                Reference ID: {contactId}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/">
                  <Button variant="outline" className="rounded-full px-6">
                    Return Home
                  </Button>
                </Link>
                <Link to="/case-studies">
                  <Button className="rounded-full px-6 bg-accent text-white">
                    View Success Stories
                  </Button>
                </Link>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 text-slate-600 hover:text-primary transition-colors">
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </Link>
            <Link to="/" className="text-xl font-heading font-bold text-primary">
              LaunchFast AI
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Left: Benefits */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-3xl font-heading font-bold text-primary mb-4">
                Enterprise Solutions
              </h1>
              <p className="text-slate-600 mb-8">
                Get custom AI agents built for your organization. Our enterprise team will work with you to design the perfect solution.
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <Zap className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary">90%+ Cost Savings</h3>
                    <p className="text-sm text-slate-600">Save vs $50k-$500k traditional consulting</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary">Enterprise Security</h3>
                    <p className="text-sm text-slate-600">SOC2, GDPR, HIPAA compliant</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary">Dedicated Support</h3>
                    <p className="text-sm text-slate-600">24/7 support with dedicated success team</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary">Custom Deployment</h3>
                    <p className="text-sm text-slate-600">Cloud, on-premise, or hybrid options</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 p-4 bg-accent/5 rounded-lg">
                <p className="text-sm text-slate-600">
                  <strong className="text-primary">Response time:</strong> Our enterprise team responds within 4 business hours.
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right: Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="p-8">
                <h2 className="text-2xl font-heading font-bold text-primary mb-6">
                  Tell Us About Your Needs
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Company Info */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-primary border-b pb-2">Company Information</h3>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="company_name">Company Name *</Label>
                        <Input
                          id="company_name"
                          value={formData.company_name}
                          onChange={(e) => handleInputChange('company_name', e.target.value)}
                          required
                          className="mt-1"
                          data-testid="company-name-input"
                        />
                      </div>
                      <div>
                        <Label htmlFor="website">Website</Label>
                        <Input
                          id="website"
                          value={formData.website}
                          onChange={(e) => handleInputChange('website', e.target.value)}
                          placeholder="https://"
                          className="mt-1"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="industry">Industry *</Label>
                        <Select value={formData.industry} onValueChange={(v) => handleInputChange('industry', v)}>
                          <SelectTrigger className="mt-1" data-testid="industry-select">
                            <SelectValue placeholder="Select industry" />
                          </SelectTrigger>
                          <SelectContent>
                            {INDUSTRIES.map(ind => (
                              <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="company_size">Company Size *</Label>
                        <Select value={formData.company_size} onValueChange={(v) => handleInputChange('company_size', v)}>
                          <SelectTrigger className="mt-1" data-testid="company-size-select">
                            <SelectValue placeholder="Select size" />
                          </SelectTrigger>
                          <SelectContent>
                            {COMPANY_SIZES.map(size => (
                              <SelectItem key={size} value={size}>{size}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-primary border-b pb-2">Contact Information</h3>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="contact_name">Your Name *</Label>
                        <Input
                          id="contact_name"
                          value={formData.contact_name}
                          onChange={(e) => handleInputChange('contact_name', e.target.value)}
                          required
                          className="mt-1"
                          data-testid="contact-name-input"
                        />
                      </div>
                      <div>
                        <Label htmlFor="job_title">Job Title</Label>
                        <Input
                          id="job_title"
                          value={formData.job_title}
                          onChange={(e) => handleInputChange('job_title', e.target.value)}
                          className="mt-1"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="email">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          required
                          className="mt-1"
                          data-testid="email-input"
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Requirements */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-primary border-b pb-2">Project Requirements</h3>
                    
                    <div>
                      <Label>Primary Use Cases (select all that apply)</Label>
                      <div className="grid md:grid-cols-2 gap-2 mt-2">
                        {USE_CASES.map(useCase => (
                          <div key={useCase} className="flex items-center space-x-2">
                            <Checkbox
                              id={useCase}
                              checked={formData.primary_use_cases.includes(useCase)}
                              onCheckedChange={() => handleUseCaseToggle(useCase)}
                            />
                            <label htmlFor={useCase} className="text-sm text-slate-700 cursor-pointer">
                              {useCase}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="num_agents_needed">Number of AI Agents Needed</Label>
                        <Input
                          id="num_agents_needed"
                          value={formData.num_agents_needed}
                          onChange={(e) => handleInputChange('num_agents_needed', e.target.value)}
                          placeholder="e.g., 5-10"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="timeline">Implementation Timeline</Label>
                        <Select value={formData.timeline} onValueChange={(v) => handleInputChange('timeline', v)}>
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Select timeline" />
                          </SelectTrigger>
                          <SelectContent>
                            {TIMELINES.map(t => (
                              <SelectItem key={t} value={t}>{t}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="budget_range">Budget Range</Label>
                      <Select value={formData.budget_range} onValueChange={(v) => handleInputChange('budget_range', v)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select budget range" />
                        </SelectTrigger>
                        <SelectContent>
                          {BUDGET_RANGES.map(b => (
                            <SelectItem key={b} value={b}>{b}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="current_pain_points">Current Challenges & Pain Points</Label>
                      <Textarea
                        id="current_pain_points"
                        value={formData.current_pain_points}
                        onChange={(e) => handleInputChange('current_pain_points', e.target.value)}
                        placeholder="Tell us about the challenges you are facing..."
                        className="mt-1"
                        rows={3}
                      />
                    </div>
                  </div>

                  {/* Technical */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-primary border-b pb-2">Technical Requirements</h3>
                    
                    <div>
                      <Label htmlFor="existing_tools">Existing Tools & Systems</Label>
                      <Input
                        id="existing_tools"
                        value={formData.existing_tools}
                        onChange={(e) => handleInputChange('existing_tools', e.target.value)}
                        placeholder="e.g., Salesforce, QuickBooks, Zendesk"
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="integration_requirements">Integration Requirements</Label>
                      <Textarea
                        id="integration_requirements"
                        value={formData.integration_requirements}
                        onChange={(e) => handleInputChange('integration_requirements', e.target.value)}
                        placeholder="What systems need to integrate with AI agents?"
                        className="mt-1"
                        rows={2}
                      />
                    </div>

                    <div>
                      <Label>Compliance Requirements</Label>
                      <div className="flex flex-wrap gap-4 mt-2">
                        {['SOC2', 'GDPR', 'HIPAA', 'PCI-DSS', 'ISO 27001'].map(comp => (
                          <div key={comp} className="flex items-center space-x-2">
                            <Checkbox
                              id={comp}
                              checked={formData.compliance_needs.includes(comp)}
                              onCheckedChange={() => handleComplianceToggle(comp)}
                            />
                            <label htmlFor={comp} className="text-sm text-slate-700 cursor-pointer">
                              {comp}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label>Deployment Preference</Label>
                      <div className="flex gap-4 mt-2">
                        {[
                          { value: 'cloud', label: 'Cloud (Managed)' },
                          { value: 'on-premise', label: 'On-Premise' },
                          { value: 'hybrid', label: 'Hybrid' }
                        ].map(opt => (
                          <div key={opt.value} className="flex items-center space-x-2">
                            <input
                              type="radio"
                              id={opt.value}
                              name="deployment"
                              value={opt.value}
                              checked={formData.deployment_preference === opt.value}
                              onChange={(e) => handleInputChange('deployment_preference', e.target.value)}
                              className="text-accent"
                            />
                            <label htmlFor={opt.value} className="text-sm text-slate-700 cursor-pointer">
                              {opt.label}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Additional Notes */}
                  <div>
                    <Label htmlFor="additional_notes">Additional Notes</Label>
                    <Textarea
                      id="additional_notes"
                      value={formData.additional_notes}
                      onChange={(e) => handleInputChange('additional_notes', e.target.value)}
                      placeholder="Any other information you would like to share..."
                      className="mt-1"
                      rows={3}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-full py-6 text-lg font-bold bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90 shadow-lg shadow-accent/25"
                    data-testid="submit-btn"
                  >
                    {loading ? 'Submitting...' : 'Submit Enterprise Inquiry'}
                  </Button>
                </form>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
