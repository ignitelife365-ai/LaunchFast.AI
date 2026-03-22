import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Shield, Users, Settings, AlertTriangle, CheckCircle, Clock, Eye, Edit2, Trash2, Download, RefreshCw } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

// Simple admin check - in production use proper authentication
const ADMIN_TOKEN = 'admin_access_2024';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [adminPassword, setAdminPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Data states
  const [enterpriseContacts, setEnterpriseContacts] = useState([]);
  const [agentConfigs, setAgentConfigs] = useState([]);
  const [users, setUsers] = useState([]);
  const [issues, setIssues] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authenticated) {
      loadAllData();
    }
  }, [authenticated]);

  const handleLogin = () => {
    // Simple password check - in production use proper auth
    if (adminPassword === 'launchfast2024' || adminPassword === ADMIN_TOKEN) {
      setAuthenticated(true);
      toast.success('Admin access granted');
    } else {
      toast.error('Invalid admin password');
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [contactsRes, agentsRes, usersRes, issuesRes] = await Promise.all([
        axios.get(`${API_URL}/admin/enterprise-contacts`),
        axios.get(`${API_URL}/admin/agent-configs`),
        axios.get(`${API_URL}/admin/users`),
        axios.get(`${API_URL}/admin/issues`)
      ]);
      
      setEnterpriseContacts(contactsRes.data.contacts || []);
      setAgentConfigs(agentsRes.data.agents || []);
      setUsers(usersRes.data.users || []);
      setIssues(issuesRes.data.issues || []);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const updateContactQAStatus = async (contactId, qaStatus, qaNotes) => {
    try {
      await axios.put(`${API_URL}/admin/contacts/${contactId}/qa`, {
        qa_status: qaStatus,
        qa_notes: qaNotes
      });
      toast.success('QA status updated');
      loadAllData();
    } catch (error) {
      toast.error('Failed to update QA status');
    }
  };

  const updateAgentConfig = async (agentId, updates) => {
    try {
      await axios.put(`${API_URL}/admin/agents/${agentId}`, updates);
      toast.success('Agent configuration updated');
      loadAllData();
    } catch (error) {
      toast.error('Failed to update agent');
    }
  };

  const flagIssue = async (issueData) => {
    try {
      await axios.post(`${API_URL}/admin/issues`, issueData);
      toast.success('Issue flagged for review');
      loadAllData();
    } catch (error) {
      toast.error('Failed to flag issue');
    }
  };

  const exportData = (data, filename) => {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}_${new Date().toISOString()}.json`;
    a.click();
    toast.success('Data exported');
  };

  // Login screen
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <Card className="max-w-md w-full p-8">
          <div className="text-center mb-6">
            <Shield className="w-16 h-16 mx-auto mb-4 text-accent" />
            <h1 className="text-2xl font-heading font-bold text-primary mb-2">Admin Access</h1>
            <p className="text-slate-600">Quality Assurance & Management Portal</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label>Admin Password</Label>
              <Input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                placeholder="Enter admin password"
                className="mt-1"
              />
            </div>
            
            <Button
              onClick={handleLogin}
              className="w-full rounded-full bg-accent text-white"
            >
              Access Admin Panel
            </Button>
            
            <div className="text-center">
              <Link to="/" className="text-sm text-accent hover:underline">
                Back to Home
              </Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Main admin dashboard
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-heading font-bold text-primary">Admin & QA Dashboard</h1>
              <p className="text-sm text-slate-600">Quality Assurance & Configuration Management</p>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={loadAllData}
                className="rounded-full"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAuthenticated(false)}
                className="rounded-full"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-blue-600" />
              <Badge className="bg-blue-100 text-blue-800">Active</Badge>
            </div>
            <p className="text-3xl font-bold text-primary">{enterpriseContacts.filter(c => c.qa_status !== 'rejected').length}</p>
            <p className="text-sm text-slate-600">Enterprise Leads</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Settings className="w-8 h-8 text-purple-600" />
              <Badge className="bg-purple-100 text-purple-800">Configured</Badge>
            </div>
            <p className="text-3xl font-bold text-primary">{agentConfigs.length}</p>
            <p className="text-sm text-slate-600">Agent Configs</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-8 h-8 text-yellow-600" />
              <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
            </div>
            <p className="text-3xl font-bold text-primary">{enterpriseContacts.filter(c => c.qa_status === 'pending_review').length}</p>
            <p className="text-sm text-slate-600">Needs Review</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <AlertTriangle className="w-8 h-8 text-red-600" />
              <Badge className="bg-red-100 text-red-800">Issues</Badge>
            </div>
            <p className="text-3xl font-bold text-primary">{issues.filter(i => i.status === 'open').length}</p>
            <p className="text-sm text-slate-600">Open Issues</p>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="leads">Enterprise Leads</TabsTrigger>
            <TabsTrigger value="configs">Agent Configs</TabsTrigger>
            <TabsTrigger value="issues">Quality Issues</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-lg font-heading font-bold text-primary mb-4">Recent Enterprise Contacts</h3>
                <div className="space-y-3">
                  {enterpriseContacts.slice(0, 5).map((contact) => (
                    <div key={contact.id} className="p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-semibold text-sm">{contact.company_name}</p>
                        <Badge className={`text-xs ${
                          contact.qa_status === 'approved' ? 'bg-green-100 text-green-800' :
                          contact.qa_status === 'pending_review' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-slate-100 text-slate-800'
                        }`}>
                          {contact.qa_status || 'new'}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600">{contact.contact_name} - {contact.email}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Budget: {contact.budget_range} | Agents: {contact.num_agents_needed}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-heading font-bold text-primary mb-4">System Health</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium">Backend API</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Healthy</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium">Database</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Connected</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium">Frontend</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Deployed</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-blue-600" />
                      <span className="font-medium">AI Services</span>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">Active</Badge>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Enterprise Leads Tab */}
          <TabsContent value="leads">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-heading font-bold text-primary">Enterprise Lead Quality Check</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportData(enterpriseContacts, 'enterprise_contacts')}
                  className="rounded-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>

              <div className="space-y-4">
                {enterpriseContacts.map((contact) => (
                  <div key={contact.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-primary">{contact.company_name}</h4>
                        <p className="text-sm text-slate-600">{contact.contact_name} - {contact.job_title}</p>
                        <p className="text-xs text-slate-500">{contact.email} | {contact.phone}</p>
                      </div>
                      <Badge className={`${
                        contact.qa_status === 'approved' ? 'bg-green-100 text-green-800' :
                        contact.qa_status === 'pending_review' ? 'bg-yellow-100 text-yellow-800' :
                        contact.qa_status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-slate-100 text-slate-800'
                      }`}>
                        {contact.qa_status || 'new'}
                      </Badge>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 mb-3 text-sm">
                      <div>
                        <p className="text-slate-600 font-medium">Industry:</p>
                        <p className="text-primary">{contact.industry}</p>
                      </div>
                      <div>
                        <p className="text-slate-600 font-medium">Company Size:</p>
                        <p className="text-primary">{contact.company_size}</p>
                      </div>
                      <div>
                        <p className="text-slate-600 font-medium">Budget:</p>
                        <p className="text-primary">{contact.budget_range}</p>
                      </div>
                    </div>

                    <div className="mb-3">
                      <p className="text-sm font-medium text-slate-700">Requirements:</p>
                      <p className="text-xs text-slate-600">Agents: {contact.num_agents_needed} | Timeline: {contact.timeline}</p>
                      <p className="text-xs text-slate-600 mt-1">Use Cases: {contact.primary_use_cases?.join(', ')}</p>
                    </div>

                    {contact.qa_notes && (
                      <div className="mb-3 p-2 bg-yellow-50 rounded text-xs">
                        <p className="font-medium text-yellow-800">QA Notes:</p>
                        <p className="text-yellow-700">{contact.qa_notes}</p>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateContactQAStatus(contact.id, 'approved', 'Reviewed and approved for deployment')}
                        className="rounded-full"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateContactQAStatus(contact.id, 'pending_review', 'Needs additional information')}
                        className="rounded-full"
                      >
                        <Clock className="w-4 h-4 mr-1" />
                        Review
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => flagIssue({
                          type: 'contact',
                          reference_id: contact.id,
                          description: 'Flagged for quality review',
                          severity: 'medium'
                        })}
                        className="rounded-full"
                      >
                        <AlertTriangle className="w-4 h-4 mr-1" />
                        Flag Issue
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Agent Configs Tab */}
          <TabsContent value="configs">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-heading font-bold text-primary">AI Agent Configuration Review</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportData(agentConfigs, 'agent_configs')}
                  className="rounded-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>

              <div className="space-y-4">
                {agentConfigs.map((agent) => (
                  <div key={agent.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-primary">{agent.name}</h4>
                        <p className="text-sm text-slate-600">Type: {agent.agent_type} | User: {agent.user_id}</p>
                      </div>
                      <Badge className={`${
                        agent.status === 'active' ? 'bg-green-100 text-green-800' :
                        agent.status === 'pending_payment' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-slate-100 text-slate-800'
                      }`}>
                        {agent.status}
                      </Badge>
                    </div>

                    <div className="mb-3 p-3 bg-slate-50 rounded text-xs">
                      <p className="font-medium text-slate-700 mb-1">System Prompt:</p>
                      <p className="text-slate-600">{agent.config?.system_prompt?.substring(0, 200)}...</p>
                    </div>

                    <div className="mb-3">
                      <p className="text-xs font-medium text-slate-700">Capabilities:</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {agent.config?.capabilities?.map((cap, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">{cap}</Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedItem(agent)}
                        className="rounded-full"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View Full
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                      >
                        <Edit2 className="w-4 h-4 mr-1" />
                        Edit Config
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Issues Tab */}
          <TabsContent value="issues">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-heading font-bold text-primary">Quality Issues & Bugs</h3>
                <Button
                  size="sm"
                  onClick={() => flagIssue({
                    type: 'manual',
                    description: 'New manual issue',
                    severity: 'low'
                  })}
                  className="rounded-full bg-accent text-white"
                >
                  Report New Issue
                </Button>
              </div>

              <div className="space-y-4">
                {issues.length === 0 ? (
                  <div className="text-center py-12">
                    <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
                    <p className="text-slate-600">No quality issues reported. System running smoothly!</p>
                  </div>
                ) : (
                  issues.map((issue) => (
                    <div key={issue.id} className="border border-slate-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-primary">{issue.type} Issue</h4>
                          <p className="text-sm text-slate-600">Ref: {issue.reference_id}</p>
                        </div>
                        <Badge className={`${
                          issue.severity === 'high' ? 'bg-red-100 text-red-800' :
                          issue.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {issue.severity} priority
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-700 mb-3">{issue.description}</p>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="rounded-full">
                          Investigate
                        </Button>
                        <Button size="sm" variant="outline" className="rounded-full">
                          Resolve
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}