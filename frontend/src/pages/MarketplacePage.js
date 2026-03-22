import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft, ShoppingCart, Check } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function MarketplacePage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(null);

  useEffect(() => {
    fetchMarketplace();
  }, []);

  const fetchMarketplace = async () => {
    try {
      const response = await axios.get(`${API_URL}/agents/marketplace`);
      setAgents(response.data.agents || []);
    } catch (error) {
      toast.error('Failed to load marketplace');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = (agent) => {
    setPurchasing(agent.id);
    const originUrl = window.location.origin;
    
    axios.post(
      `${API_URL}/checkout/session`,
      {
        package_id: 'custom_agent_basic',
        origin_url: originUrl,
        metadata: {
          preset_agent_id: agent.id,
          agent_name: agent.name,
          agent_type: agent.type
        }
      },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then(response => {
      window.location.href = response.data.url;
    })
    .catch(error => {
      toast.error('Failed to initiate purchase');
      setPurchasing(null);
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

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
              <h1 className="text-xl font-heading font-bold text-primary">AI Agent Marketplace</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-heading font-bold text-primary mb-4">
            Pre-Built AI Agents
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Ready-to-deploy AI agents for common business tasks. Purchase once, use forever.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {agents.map((agent) => (
            <Card
              key={agent.id}
              className="p-6 hover:shadow-lg transition-all duration-300 flex flex-col"
              data-testid={`marketplace-agent-${agent.id}`}
            >
              <div className="flex-1">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-accent to-accent-purple flex items-center justify-center text-white mb-4">
                  <ShoppingCart className="w-6 h-6" />
                </div>
                
                <h3 className="text-xl font-heading font-bold text-primary mb-2">
                  {agent.name}
                </h3>
                
                <p className="text-sm text-slate-600 mb-4 capitalize">
                  {agent.type} Agent
                </p>
                
                <p className="text-slate-600 mb-6">
                  {agent.description}
                </p>
                
                <div className="mb-6">
                  <p className="text-sm font-medium text-slate-700 mb-2">Features:</p>
                  <ul className="space-y-2">
                    {agent.features?.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                        <Check className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-heading font-bold text-primary">
                    ${agent.price}
                  </span>
                  <span className="text-sm text-slate-500">one-time</span>
                </div>
                
                <Button
                  onClick={() => handlePurchase(agent)}
                  disabled={purchasing === agent.id}
                  data-testid={`purchase-agent-${agent.id}`}
                  className="w-full h-12 rounded-full bg-primary text-primary-foreground hover:bg-primary-hover font-semibold shadow-lg shadow-primary/20 transition-all active:scale-95"
                >
                  {purchasing === agent.id ? 'Processing...' : 'Purchase Now'}
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Card className="p-12 bg-gradient-to-r from-accent/5 to-accent-purple/5 border-accent/20">
            <h3 className="text-2xl font-heading font-bold text-primary mb-4">
              Need Something Custom?
            </h3>
            <p className="text-slate-600 mb-6 max-w-2xl mx-auto">
              Our pre-built agents don't fit your needs? Request a custom AI agent tailored specifically for your business.
            </p>
            <Button
              onClick={() => navigate('/agent-request')}
              data-testid="request-custom-agent-button"
              className="rounded-full px-8 py-6 bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90 font-bold shadow-lg shadow-accent/25"
            >
              Request Custom Agent
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}