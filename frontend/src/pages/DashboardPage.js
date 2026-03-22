import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { LayoutGrid, Sparkles, LogOut, Crown, Plus, Trash2 } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function DashboardPage() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [pages, setPages] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [pagesRes, agentsRes] = await Promise.all([
        axios.get(`${API_URL}/pages`, { headers }),
        axios.get(`${API_URL}/agents/my-agents`, { headers })
      ]);
      setPages(pagesRes.data);
      setAgents(agentsRes.data.agents || []);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePage = async (pageId) => {
    if (!window.confirm('Delete this page?')) return;

    try {
      await axios.delete(`${API_URL}/pages/${pageId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Page deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete page');
    }
  };

  const handleUpgrade = () => {
    const originUrl = window.location.origin;
    axios.post(
      `${API_URL}/checkout/session`,
      {
        package_id: 'pro_monthly',
        origin_url: originUrl,
        metadata: { upgrade_type: 'pro_monthly' }
      },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then(response => {
      window.location.href = response.data.url;
    })
    .catch(error => {
      toast.error('Failed to initiate checkout');
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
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
          <div className="flex justify-between items-center">
            <Link to="/" className="text-2xl font-heading font-bold text-primary">
              LaunchFast AI
            </Link>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-primary">{user?.name}</p>
                <p className="text-xs text-slate-500 capitalize flex items-center justify-end gap-1">
                  {user?.subscription_plan === 'pro' && <Crown className="w-3 h-3 text-yellow-500" />}
                  {user?.subscription_plan} Plan
                </p>
              </div>
              <Button
                data-testid="logout-button"
                variant="ghost"
                onClick={handleLogout}
                className="rounded-full"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Upgrade Banner */}
        {user?.subscription_plan === 'free' && (
          <Card className="p-6 mb-8 border-accent/20 bg-gradient-to-r from-accent/5 to-accent-purple/5" data-testid="upgrade-banner">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-heading font-bold text-primary mb-1 flex items-center gap-2">
                  <Crown className="w-5 h-5 text-accent" />
                  Upgrade to Pro
                </h3>
                <p className="text-slate-600">Unlock unlimited pages and remove branding for $29/month</p>
              </div>
              <Button
                data-testid="upgrade-pro-button"
                onClick={handleUpgrade}
                className="rounded-full px-6 bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90 shadow-lg shadow-accent/25"
              >
                Upgrade Now
              </Button>
            </div>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card
            className="p-6 cursor-pointer hover:shadow-lg transition-all duration-300 group"
            onClick={() => navigate('/builder')}
            data-testid="create-page-card"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors">
                <LayoutGrid className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-primary mb-1">Create Landing Page</h3>
                <p className="text-sm text-slate-600">AI-powered page builder</p>
              </div>
            </div>
          </Card>

          <Card
            className="p-6 cursor-pointer hover:shadow-lg transition-all duration-300 group"
            onClick={() => navigate('/agent-request')}
            data-testid="request-agent-card"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent-purple/10 flex items-center justify-center text-accent-purple group-hover:bg-accent-purple group-hover:text-white transition-colors">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-primary mb-1">Request Custom Agent</h3>
                <p className="text-sm text-slate-600">Tailored AI for your business</p>
              </div>
            </div>
          </Card>

          <Card
            className="p-6 cursor-pointer hover:shadow-lg transition-all duration-300 group"
            onClick={() => navigate('/marketplace')}
            data-testid="browse-marketplace-card"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
                <Plus className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-primary mb-1">Browse Marketplace</h3>
                <p className="text-sm text-slate-600">Pre-built AI agents</p>
              </div>
            </div>
          </Card>
        </div>

        {/* My Landing Pages */}
        <div className="mb-12">
          <h2 className="text-2xl font-heading font-bold text-primary mb-6">My Landing Pages</h2>
          {pages.length === 0 ? (
            <Card className="p-12 text-center" data-testid="no-pages-message">
              <LayoutGrid className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-600 mb-4">No landing pages yet</p>
              <Button
                data-testid="create-first-page-button"
                onClick={() => navigate('/builder')}
                className="rounded-full px-6"
              >
                Create Your First Page
              </Button>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pages.map((page) => (
                <Card key={page.id} className="p-6 hover:shadow-lg transition-all duration-300" data-testid={`page-card-${page.id}`}>
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-heading font-semibold text-primary">{page.title}</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      data-testid={`delete-page-${page.id}`}
                      onClick={() => handleDeletePage(page.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-slate-600 mb-4">
                    {page.published ? (
                      <span className="text-green-600 font-medium">Published</span>
                    ) : (
                      <span className="text-yellow-600 font-medium">Draft</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">
                    Created {new Date(page.created_at).toLocaleDateString()}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* My AI Agents */}
        <div>
          <h2 className="text-2xl font-heading font-bold text-primary mb-6">My AI Agents</h2>
          {agents.length === 0 ? (
            <Card className="p-12 text-center" data-testid="no-agents-message">
              <Sparkles className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-600 mb-4">No AI agents yet</p>
              <Button
                data-testid="request-first-agent-button"
                onClick={() => navigate('/agent-request')}
                className="rounded-full px-6"
              >
                Request Your First Agent
              </Button>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {agents.map((agent) => (
                <Card key={agent.id} className="p-6 hover:shadow-lg transition-all duration-300" data-testid={`agent-card-${agent.id}`}>
                  <h3 className="font-heading font-semibold text-primary mb-2">{agent.name}</h3>
                  <p className="text-sm text-slate-600 mb-3 capitalize">{agent.agent_type}</p>
                  <p className="text-xs text-slate-500 mb-4">
                    Status: <span className={`font-medium ${
                      agent.status === 'active' ? 'text-green-600' :
                      agent.status === 'pending_payment' ? 'text-yellow-600' :
                      'text-slate-600'
                    }`}>
                      {agent.status.replace('_', ' ')}
                    </span>
                  </p>
                  <p className="text-lg font-bold text-primary">${agent.price}</p>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}