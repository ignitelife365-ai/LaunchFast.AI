import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { ArrowLeft, Sparkles, CreditCard } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function AgentRequestPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Form data
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [task, setTask] = useState('');
  const [requirements, setRequirements] = useState('');
  const [tone, setTone] = useState('professional');
  const [complexity, setComplexity] = useState('basic');
  
  // Generated agent
  const [agentData, setAgentData] = useState(null);

  const handleGenerate = async () => {
    if (!name || !industry || !task || !requirements) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `${API_URL}/agents/request`,
        {
          name,
          industry,
          task,
          requirements,
          tone,
          complexity
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setAgentData(response.data);
      setStep(2);
      toast.success('AI Agent configuration generated!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate agent');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = () => {
    const packageMap = {
      'basic': 'custom_agent_basic',
      'advanced': 'custom_agent_advanced',
      'enterprise': 'custom_agent_enterprise'
    };
    
    const originUrl = window.location.origin;
    
    setLoading(true);
    axios.post(
      `${API_URL}/checkout/session`,
      {
        package_id: packageMap[complexity],
        origin_url: originUrl,
        metadata: {
          agent_id: agentData.agent_id,
          agent_name: name,
          complexity: complexity
        }
      },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then(response => {
      window.location.href = response.data.url;
    })
    .catch(error => {
      toast.error('Failed to initiate payment');
      setLoading(false);
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate('/dashboard')}
              className="rounded-full"
              data-testid="back-button"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
            <div className="flex-1">
              <h1 className="text-xl font-heading font-bold text-primary">Request Custom AI Agent</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {step === 1 && (
          <Card className="p-8" data-testid="agent-request-form">
            <div className="mb-8">
              <h2 className="text-3xl font-heading font-bold text-primary mb-2">
                Design Your Custom AI Agent
              </h2>
              <p className="text-slate-600">Tell us what you need and we'll create a tailored AI agent</p>
            </div>

            <div className="space-y-6">
              <div>
                <Label htmlFor="name" className="text-sm font-medium text-slate-700 mb-2 block">
                  Agent Name *
                </Label>
                <Input
                  id="name"
                  data-testid="agent-name-input"
                  placeholder="e.g., Finance Assistant, Content Writer Pro"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 rounded-lg"
                />
              </div>

              <div>
                <Label htmlFor="industry" className="text-sm font-medium text-slate-700 mb-2 block">
                  Industry *
                </Label>
                <Input
                  id="industry"
                  data-testid="industry-input"
                  placeholder="e.g., E-commerce, Healthcare, Real Estate"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="h-12 rounded-lg"
                />
              </div>

              <div>
                <Label htmlFor="task" className="text-sm font-medium text-slate-700 mb-2 block">
                  Primary Task *
                </Label>
                <Input
                  id="task"
                  data-testid="task-input"
                  placeholder="e.g., Invoice generation, Customer support, Lead qualification"
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                  className="h-12 rounded-lg"
                />
              </div>

              <div>
                <Label htmlFor="requirements" className="text-sm font-medium text-slate-700 mb-2 block">
                  Detailed Requirements *
                </Label>
                <Textarea
                  id="requirements"
                  data-testid="requirements-input"
                  placeholder="Describe what your AI agent should do, any specific features, integrations needed, etc."
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  className="min-h-32 rounded-lg"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="tone" className="text-sm font-medium text-slate-700 mb-2 block">
                    Tone of Voice
                  </Label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger className="h-12 rounded-lg" data-testid="tone-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="friendly">Friendly</SelectItem>
                      <SelectItem value="formal">Formal</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="complexity" className="text-sm font-medium text-slate-700 mb-2 block">
                    Complexity Level
                  </Label>
                  <Select value={complexity} onValueChange={setComplexity}>
                    <SelectTrigger className="h-12 rounded-lg" data-testid="complexity-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">Basic - $149</SelectItem>
                      <SelectItem value="advanced">Advanced - $299</SelectItem>
                      <SelectItem value="enterprise">Enterprise - $499</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={loading}
                data-testid="generate-agent-button"
                className="w-full h-12 rounded-full bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90 font-bold shadow-lg shadow-accent/25"
              >
                {loading ? (
                  'Generating Configuration...'
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate AI Agent Configuration
                  </>
                )}
              </Button>
            </div>
          </Card>
        )}

        {step === 2 && agentData && (
          <div className="space-y-6">
            <Card className="p-8" data-testid="agent-preview-card">
              <div className="mb-6">
                <h2 className="text-3xl font-heading font-bold text-primary mb-2">{name}</h2>
                <p className="text-lg text-slate-600 capitalize">{agentData.config.agent_type} Agent</p>
              </div>

              <div className="space-y-6 border-t border-slate-100 pt-6">
                <div>
                  <h3 className="text-lg font-heading font-semibold text-primary mb-3">System Configuration</h3>
                  <p className="text-slate-600 text-sm bg-slate-50 p-4 rounded-lg">
                    {agentData.config.system_prompt}
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-heading font-semibold text-primary mb-3">Capabilities</h3>
                  <ul className="space-y-2">
                    {agentData.config.capabilities?.map((capability, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-slate-600">
                        <span className="w-2 h-2 bg-accent rounded-full"></span>
                        {capability}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-heading font-semibold text-primary mb-3">Suggested Integrations</h3>
                  <div className="flex flex-wrap gap-2">
                    {agentData.config.suggested_integrations?.map((integration, idx) => (
                      <span key={idx} className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium">
                        {integration}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-heading font-semibold text-primary mb-3">Use Cases</h3>
                  <ul className="space-y-2">
                    {agentData.config.use_cases?.map((useCase, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-slate-600">
                        <span className="w-2 h-2 bg-accent-purple rounded-full mt-2"></span>
                        {useCase}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm text-slate-600 mb-1">Total Price</p>
                      <p className="text-4xl font-heading font-bold text-primary">${agentData.price}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-600 mb-1 capitalize">{complexity} Tier</p>
                      <p className="text-xs text-slate-500">One-time payment</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                data-testid="edit-agent-button"
                className="flex-1 h-12 rounded-full"
              >
                Modify Configuration
              </Button>
              <Button
                onClick={handlePurchase}
                disabled={loading}
                data-testid="purchase-agent-button"
                className="flex-1 h-12 rounded-full bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90 font-bold shadow-lg shadow-accent/25"
              >
                <CreditCard className="w-5 h-5 mr-2" />
                {loading ? 'Processing...' : `Purchase for $${agentData.price}`}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}