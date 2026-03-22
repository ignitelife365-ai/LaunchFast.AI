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
import { ArrowLeft, CheckCircle, Building2, Users, DollarSign } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function EnterpriseContactPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    // Company Info
    company_name: '',
    industry: '',
    company_size: '',
    annual_revenue: '',
    website: '',
    
    // Contact Info
    contact_name: '',
    email: '',
    phone: '',
    job_title: '',
    
    // Requirements
    primary_use_cases: [],
    num_agents_needed: '',
    timeline: '',
    budget_range: '',
    
    // Current State
    current_pain_points: '',
    existing_tools: '',
    team_structure: '',
    
    // Technical
    integration_requirements: '',
    compliance_needs: [],
    deployment_preference: '',
    
    // Additional
    decision_makers: '',
    additional_notes: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const USE_CASES = [
    'Customer Support Automation',
    'Sales & Lead Qualification',
    'Financial Operations',
    'HR & Onboarding',
    'Legal & Compliance',
    'Healthcare Coordination',
    'Manufacturing Operations',
    'Marketing & Content',
    'Logistics & Supply Chain',
    'IT Help Desk'
  ];

  const COMPLIANCE_NEEDS = [
    'SOC 2',
    'GDPR',
    'HIPAA',
    'PCI DSS',
    'ISO 27001',
    'CCPA'
  ];

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await axios.post(`${API_URL}/enterprise/contact`, formData);
      setSubmitted(true);
      toast.success('Request submitted! Our enterprise team will contact you within 4 hours.');
    } catch (error) {
      toast.error('Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className=\"min-h-screen bg-slate-50 flex items-center justify-center px-4\">
        <Card className=\"max-w-2xl w-full p-12 text-center\">
          <CheckCircle className=\"w-20 h-20 mx-auto mb-6 text-green-600\" />
          <h1 className=\"text-3xl font-heading font-bold text-primary mb-4\">
            Thank You!
          </h1>
          <p className=\"text-lg text-slate-600 mb-6\">
            Your enterprise inquiry has been received. Our dedicated enterprise team will review your requirements and contact you within 4 business hours.
          </p>
          <div className=\"bg-slate-50 rounded-lg p-6 mb-8 text-left\">
            <h3 className=\"font-semibold text-primary mb-4\">What Happens Next?</h3>
            <div className=\"space-y-3 text-sm text-slate-600\">
              <div className=\"flex items-start gap-3\">
                <div className=\"w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center flex-shrink-0 text-xs font-bold\">1</div>
                <p><strong>Within 4 hours:</strong> Enterprise Solutions Architect will review your requirements</p>
              </div>
              <div className=\"flex items-start gap-3\">
                <div className=\"w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center flex-shrink-0 text-xs font-bold\">2</div>
                <p><strong>Within 24 hours:</strong> Schedule discovery call to discuss your specific needs</p>
              </div>
              <div className=\"flex items-start gap-3\">
                <div className=\"w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center flex-shrink-0 text-xs font-bold\">3</div>
                <p><strong>Within 48 hours:</strong> Receive custom proposal with ROI projections and implementation timeline</p>
              </div>
              <div className=\"flex items-start gap-3\">
                <div className=\"w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center flex-shrink-0 text-xs font-bold\">4</div>
                <p><strong>Week 1:</strong> Technical architecture review and proof of concept</p>
              </div>
            </div>
          </div>
          <div className=\"flex gap-4 justify-center\">
            <Link to=\"/\">
              <Button variant=\"outline\" className=\"rounded-full px-6\">
                Return to Home
              </Button>
            </Link>
            <Link to=\"/simulator\">
              <Button className=\"rounded-full px-6 bg-gradient-to-r from-accent to-accent-purple text-white\">
                Try Interactive Demo
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className=\"min-h-screen bg-slate-50\">
      <header className=\"bg-white border-b border-slate-100\">
        <div className=\"max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4\">
          <div className=\"flex items-center gap-4\">
            <Link to=\"/\">
              <Button variant=\"ghost\" className=\"rounded-full\">
                <ArrowLeft className=\"w-4 h-4 mr-2\" />
                Home
              </Button>
            </Link>
            <div className=\"flex-1\">
              <h1 className=\"text-xl font-heading font-bold text-primary\">Enterprise Inquiry</h1>
              <p className=\"text-sm text-slate-600\">Step {step} of 4 - Complete information for tailored solution</p>
            </div>
          </div>
        </div>
      </header>

      <div className=\"max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12\">
        {/* Progress Bar */}
        <div className=\"mb-8\">
          <div className=\"flex justify-between mb-2\">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className={`text-sm font-medium ${step >= s ? 'text-accent' : 'text-slate-400'}`}>
                Step {s}
              </div>
            ))}
          </div>
          <div className=\"h-2 bg-slate-200 rounded-full\">
            <div 
              className=\"h-full bg-gradient-to-r from-accent to-accent-purple rounded-full transition-all duration-300\"
              style={{ width: `${(step / 4) * 100}%` }}
            ></div>
          </div>
        </div>

        <Card className=\"p-8\">
          {/* Step 1: Company Information */}
          {step === 1 && (
            <div className=\"space-y-6\">
              <div>
                <h2 className=\"text-2xl font-heading font-bold text-primary mb-2\">Company Information</h2>
                <p className=\"text-slate-600\">Help us understand your organization</p>
              </div>

              <div className=\"grid md:grid-cols-2 gap-4\">
                <div>
                  <Label>Company Name *</Label>
                  <Input
                    required
                    value={formData.company_name}
                    onChange={(e) => setFormData({...formData, company_name: e.target.value})}
                    className=\"mt-1\"
                  />
                </div>
                <div>
                  <Label>Industry *</Label>
                  <Select value={formData.industry} onValueChange={(val) => setFormData({...formData, industry: val})}>
                    <SelectTrigger className=\"mt-1\">
                      <SelectValue placeholder=\"Select industry\" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value=\"technology\">Technology</SelectItem>
                      <SelectItem value=\"finance\">Financial Services</SelectItem>
                      <SelectItem value=\"healthcare\">Healthcare</SelectItem>
                      <SelectItem value=\"retail\">Retail/E-commerce</SelectItem>
                      <SelectItem value=\"manufacturing\">Manufacturing</SelectItem>
                      <SelectItem value=\"education\">Education</SelectItem>
                      <SelectItem value=\"realestate\">Real Estate</SelectItem>
                      <SelectItem value=\"legal\">Legal Services</SelectItem>
                      <SelectItem value=\"hospitality\">Hospitality</SelectItem>
                      <SelectItem value=\"logistics\">Logistics</SelectItem>
                      <SelectItem value=\"other\">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className=\"grid md:grid-cols-2 gap-4\">
                <div>
                  <Label>Company Size *</Label>
                  <Select value={formData.company_size} onValueChange={(val) => setFormData({...formData, company_size: val})}>
                    <SelectTrigger className=\"mt-1\">
                      <SelectValue placeholder=\"Select size\" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value=\"1-50\">1-50 employees</SelectItem>
                      <SelectItem value=\"51-200\">51-200 employees</SelectItem>
                      <SelectItem value=\"201-500\">201-500 employees</SelectItem>
                      <SelectItem value=\"501-1000\">501-1,000 employees</SelectItem>
                      <SelectItem value=\"1001-5000\">1,001-5,000 employees</SelectItem>
                      <SelectItem value=\"5000+\">5,000+ employees</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Annual Revenue *</Label>
                  <Select value={formData.annual_revenue} onValueChange={(val) => setFormData({...formData, annual_revenue: val})}>
                    <SelectTrigger className=\"mt-1\">
                      <SelectValue placeholder=\"Select range\" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value=\"<1M\">Less than $1M</SelectItem>
                      <SelectItem value=\"1-10M\">$1M - $10M</SelectItem>
                      <SelectItem value=\"10-50M\">$10M - $50M</SelectItem>
                      <SelectItem value=\"50-100M\">$50M - $100M</SelectItem>
                      <SelectItem value=\"100-500M\">$100M - $500M</SelectItem>
                      <SelectItem value=\"500M+\">$500M+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Website</Label>
                <Input
                  value={formData.website}
                  onChange={(e) => setFormData({...formData, website: e.target.value})}
                  placeholder=\"https://\"
                  className=\"mt-1\"
                />
              </div>

              <div className=\"grid md:grid-cols-2 gap-4\">
                <div>
                  <Label>Your Name *</Label>
                  <Input
                    required
                    value={formData.contact_name}
                    onChange={(e) => setFormData({...formData, contact_name: e.target.value})}
                    className=\"mt-1\"
                  />
                </div>
                <div>
                  <Label>Job Title *</Label>
                  <Input
                    required
                    value={formData.job_title}
                    onChange={(e) => setFormData({...formData, job_title: e.target.value})}
                    placeholder=\"e.g., CTO, VP Operations\"
                    className=\"mt-1\"
                  />
                </div>
              </div>

              <div className=\"grid md:grid-cols-2 gap-4\">
                <div>
                  <Label>Email *</Label>
                  <Input
                    type=\"email\"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className=\"mt-1\"
                  />
                </div>
                <div>
                  <Label>Phone *</Label>
                  <Input
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className=\"mt-1\"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Requirements */}
          {step === 2 && (
            <div className=\"space-y-6\">
              <div>
                <h2 className=\"text-2xl font-heading font-bold text-primary mb-2\">Your Requirements</h2>
                <p className=\"text-slate-600\">Tell us what you need</p>
              </div>

              <div>
                <Label>Primary Use Cases * (Select all that apply)</Label>
                <div className=\"grid md:grid-cols-2 gap-3 mt-2\">
                  {USE_CASES.map((useCase) => (
                    <div key={useCase} className=\"flex items-center space-x-2\">
                      <Checkbox
                        checked={formData.primary_use_cases.includes(useCase)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFormData({...formData, primary_use_cases: [...formData.primary_use_cases, useCase]});
                          } else {
                            setFormData({...formData, primary_use_cases: formData.primary_use_cases.filter(uc => uc !== useCase)});
                          }
                        }}
                      />
                      <label className=\"text-sm text-slate-700\">{useCase}</label>
                    </div>
                  ))}
                </div>
              </div>

              <div className=\"grid md:grid-cols-2 gap-4\">
                <div>
                  <Label>Number of AI Agents Needed *</Label>
                  <Select value={formData.num_agents_needed} onValueChange={(val) => setFormData({...formData, num_agents_needed: val})}>
                    <SelectTrigger className=\"mt-1\">
                      <SelectValue placeholder=\"Select range\" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value=\"1-5\">1-5 agents</SelectItem>
                      <SelectItem value=\"6-15\">6-15 agents</SelectItem>
                      <SelectItem value=\"16-30\">16-30 agents</SelectItem>
                      <SelectItem value=\"31-50\">31-50 agents</SelectItem>
                      <SelectItem value=\"50+\">50+ agents</SelectItem>
                      <SelectItem value=\"unsure\">Not sure yet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Implementation Timeline *</Label>
                  <Select value={formData.timeline} onValueChange={(val) => setFormData({...formData, timeline: val})}>
                    <SelectTrigger className=\"mt-1\">
                      <SelectValue placeholder=\"Select timeline\" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value=\"immediate\">Immediate (Within 2 weeks)</SelectItem>
                      <SelectItem value=\"1month\">1 month</SelectItem>
                      <SelectItem value=\"1-3months\">1-3 months</SelectItem>
                      <SelectItem value=\"3-6months\">3-6 months</SelectItem>
                      <SelectItem value=\"exploring\">Just exploring</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Budget Range (Annual) *</Label>
                <Select value={formData.budget_range} onValueChange={(val) => setFormData({...formData, budget_range: val})}>
                  <SelectTrigger className=\"mt-1\">
                    <SelectValue placeholder=\"Select budget range\" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value=\"<25k\">Less than $25,000</SelectItem>
                    <SelectItem value=\"25-50k\">$25,000 - $50,000</SelectItem>
                    <SelectItem value=\"50-100k\">$50,000 - $100,000</SelectItem>
                    <SelectItem value=\"100-250k\">$100,000 - $250,000</SelectItem>
                    <SelectItem value=\"250k+\">$250,000+</SelectItem>
                    <SelectItem value=\"flexible\">Flexible based on ROI</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Current Pain Points *</Label>
                <Textarea
                  required
                  value={formData.current_pain_points}
                  onChange={(e) => setFormData({...formData, current_pain_points: e.target.value})}
                  placeholder=\"What challenges are you facing that AI agents could solve? Be specific...\"
                  className=\"mt-1 min-h-32\"
                />
              </div>
            </div>
          )}

          {/* Step 3: Current State & Technical */}
          {step === 3 && (
            <div className=\"space-y-6\">
              <div>
                <h2 className=\"text-2xl font-heading font-bold text-primary mb-2\">Technical Requirements</h2>
                <p className=\"text-slate-600\">Help us design the right solution</p>
              </div>

              <div>
                <Label>Existing Tools & Systems</Label>
                <Textarea
                  value={formData.existing_tools}
                  onChange={(e) => setFormData({...formData, existing_tools: e.target.value})}
                  placeholder=\"List current software, CRM, ERP, databases, etc. that need integration\"
                  className=\"mt-1 min-h-24\"
                />
              </div>

              <div>
                <Label>Team Structure</Label>
                <Textarea
                  value={formData.team_structure}
                  onChange={(e) => setFormData({...formData, team_structure: e.target.value})}
                  placeholder=\"How many team members will use this? What departments? What roles?\"
                  className=\"mt-1 min-h-24\"
                />
              </div>

              <div>
                <Label>Integration Requirements</Label>
                <Textarea
                  value={formData.integration_requirements}
                  onChange={(e) => setFormData({...formData, integration_requirements: e.target.value})}
                  placeholder=\"Specific APIs, data sources, or systems that must be integrated\"
                  className=\"mt-1 min-h-24\"
                />
              </div>

              <div>
                <Label>Compliance & Security Needs</Label>
                <div className=\"grid md:grid-cols-3 gap-3 mt-2\">
                  {COMPLIANCE_NEEDS.map((compliance) => (
                    <div key={compliance} className=\"flex items-center space-x-2\">
                      <Checkbox
                        checked={formData.compliance_needs.includes(compliance)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFormData({...formData, compliance_needs: [...formData.compliance_needs, compliance]});
                          } else {
                            setFormData({...formData, compliance_needs: formData.compliance_needs.filter(c => c !== compliance)});
                          }
                        }}
                      />
                      <label className=\"text-sm text-slate-700\">{compliance}</label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label>Deployment Preference</Label>
                <Select value={formData.deployment_preference} onValueChange={(val) => setFormData({...formData, deployment_preference: val})}>
                  <SelectTrigger className=\"mt-1\">
                    <SelectValue placeholder=\"Select preference\" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value=\"cloud\">Cloud (Managed by us)</SelectItem>
                    <SelectItem value=\"onpremise\">On-Premise</SelectItem>
                    <SelectItem value=\"hybrid\">Hybrid</SelectItem>
                    <SelectItem value=\"flexible\">Flexible</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 4: Additional Information */}
          {step === 4 && (
            <div className=\"space-y-6\">
              <div>
                <h2 className=\"text-2xl font-heading font-bold text-primary mb-2\">Final Details</h2>
                <p className=\"text-slate-600\">Almost done!</p>
              </div>

              <div>
                <Label>Decision Makers Involved</Label>
                <Input
                  value={formData.decision_makers}
                  onChange={(e) => setFormData({...formData, decision_makers: e.target.value})}
                  placeholder=\"e.g., CTO, CFO, CEO\"
                  className=\"mt-1\"
                />
                <p className=\"text-xs text-slate-500 mt-1\">Who else will be involved in the decision?</p>
              </div>

              <div>
                <Label>Additional Notes or Questions</Label>
                <Textarea
                  value={formData.additional_notes}
                  onChange={(e) => setFormData({...formData, additional_notes: e.target.value})}
                  placeholder=\"Any specific requirements, questions, or information you'd like to share?\"
                  className=\"mt-1 min-h-32\"
                />
              </div>

              <Card className=\"p-6 bg-gradient-to-r from-green-50 to-blue-50 border-green-200\">
                <h3 className=\"font-semibold text-primary mb-3\">What You'll Receive:</h3>
                <ul className=\"space-y-2 text-sm text-slate-700\">
                  <li className=\"flex items-start gap-2\">
                    <CheckCircle className=\"w-4 h-4 text-green-600 mt-0.5\" />
                    <span>Custom proposal tailored to your specific use cases</span>
                  </li>
                  <li className=\"flex items-start gap-2\">
                    <CheckCircle className=\"w-4 h-4 text-green-600 mt-0.5\" />
                    <span>Detailed ROI projections based on your team size and requirements</span>
                  </li>
                  <li className=\"flex items-start gap-2\">
                    <CheckCircle className=\"w-4 h-4 text-green-600 mt-0.5\" />
                    <span>Implementation timeline and migration plan</span>
                  </li>
                  <li className=\"flex items-start gap-2\">
                    <CheckCircle className=\"w-4 h-4 text-green-600 mt-0.5\" />
                    <span>Technical architecture review for your integrations</span>
                  </li>
                  <li className=\"flex items-start gap-2\">
                    <CheckCircle className=\"w-4 h-4 text-green-600 mt-0.5\" />
                    <span>Proof of concept demo with your actual use case</span>
                  </li>
                </ul>
              </Card>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className=\"flex gap-4 mt-8 pt-6 border-t border-slate-100\">
            {step > 1 && (
              <Button
                variant=\"outline\"
                onClick={() => setStep(step - 1)}
                className=\"flex-1 rounded-full\"
              >
                Previous
              </Button>
            )}
            {step < 4 ? (
              <Button
                onClick={() => setStep(step + 1)}
                className=\"flex-1 rounded-full bg-accent text-white hover:bg-accent-hover\"
              >
                Next Step
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className=\"flex-1 rounded-full bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90 font-bold\"
              >
                {submitting ? 'Submitting...' : 'Submit Enterprise Inquiry'}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
