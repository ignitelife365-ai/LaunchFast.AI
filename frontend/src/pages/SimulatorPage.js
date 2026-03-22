import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { ArrowLeft, Play, Save, Download, Sparkles, MessageSquare, TrendingUp, Clock, DollarSign, Zap, Building2 } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const AGENT_TEMPLATES = [
  {
    id: 'finance',
    name: 'Finance Assistant',
    industry: 'Financial Services',
    icon: <DollarSign className="w-5 h-5" />,
    description: 'Bookkeeping, expense tracking, financial reporting',
    systemPrompt: 'You are a professional finance assistant. Help with bookkeeping, expense categorization, financial analysis, and reporting. Be precise with numbers and provide clear financial insights.',
    tone: 'professional',
    sampleQueries: [
      'How do I categorize this expense: $450 for software subscription?',
      'Generate a monthly expense report summary',
      'What are common tax deductions for small businesses?'
    ],
    capabilities: ['Expense categorization', 'Financial reporting', 'Tax guidance', 'Budget analysis'],
    integrations: ['QuickBooks', 'Xero', 'Stripe', 'Bank APIs'],
    roi: { timeSaved: '15 hours/week', costSaved: '$3,200/month', productivity: '+45%' }
  },
  {
    id: 'sales',
    name: 'Sales Qualifier',
    industry: 'Sales & Marketing',
    icon: <TrendingUp className="w-5 h-5" />,
    description: 'Lead qualification, follow-ups, CRM automation',
    systemPrompt: 'You are an expert sales qualification agent. Qualify leads, schedule follow-ups, provide sales insights, and help close deals. Be persuasive yet professional.',
    tone: 'friendly',
    sampleQueries: [
      'Qualify this lead: Tech startup, 50 employees, looking for AI solutions',
      'Draft a follow-up email for a warm lead',
      'What questions should I ask in a discovery call?'
    ],
    capabilities: ['Lead scoring', 'Email drafting', 'Discovery questions', 'Pipeline management'],
    integrations: ['Salesforce', 'HubSpot', 'Pipedrive', 'LinkedIn'],
    roi: { timeSaved: '20 hours/week', costSaved: '$4,800/month', productivity: '+60%' }
  },
  {
    id: 'support',
    name: 'Customer Support',
    industry: 'Customer Service',
    icon: <MessageSquare className="w-5 h-5" />,
    description: '24/7 customer service, ticket routing, FAQ handling',
    systemPrompt: 'You are a helpful customer support agent. Assist customers with their questions, troubleshoot issues, route complex cases appropriately, and maintain a friendly, helpful tone.',
    tone: 'friendly',
    sampleQueries: [
      'How do I reset my password?',
      'My order hasn\'t arrived yet, can you help?',
      'What\'s your refund policy?'
    ],
    capabilities: ['FAQ handling', 'Ticket routing', 'Issue resolution', 'Escalation management'],
    integrations: ['Zendesk', 'Intercom', 'Freshdesk', 'Slack'],
    roi: { timeSaved: '30 hours/week', costSaved: '$6,400/month', productivity: '+80%' }
  },
  {
    id: 'hr',
    name: 'HR Assistant',
    industry: 'Human Resources',
    icon: <Building2 className="w-5 h-5" />,
    description: 'Onboarding, benefits, policy questions, scheduling',
    systemPrompt: 'You are a knowledgeable HR assistant. Help with employee onboarding, benefits questions, policy clarification, and scheduling. Be professional, confidential, and supportive.',
    tone: 'professional',
    sampleQueries: [
      'What documents do I need for onboarding a new employee?',
      'Explain the 401k matching policy',
      'How do I request PTO?'
    ],
    capabilities: ['Onboarding automation', 'Benefits explanation', 'Policy guidance', 'Schedule coordination'],
    integrations: ['BambooHR', 'Workday', 'ADP', 'Gusto'],
    roi: { timeSaved: '12 hours/week', costSaved: '$2,800/month', productivity: '+40%' }
  },
  {
    id: 'legal',
    name: 'Legal Assistant',
    industry: 'Legal Services',
    icon: <Sparkles className="w-5 h-5" />,
    description: 'Contract review, legal research, document drafting',
    systemPrompt: 'You are a legal assistant. Help with contract review, legal research, document drafting, and case management. Provide accurate legal information while emphasizing when professional legal counsel is needed.',
    tone: 'formal',
    sampleQueries: [
      'Review this NDA for potential issues',
      'What are key clauses in an employment contract?',
      'Research case law on breach of contract in California'
    ],
    capabilities: ['Contract analysis', 'Legal research', 'Document drafting', 'Compliance checking'],
    integrations: ['Clio', 'MyCase', 'LexisNexis', 'Westlaw'],
    roi: { timeSaved: '25 hours/week', costSaved: '$8,500/month', productivity: '+70%' }
  },
  {
    id: 'healthcare',
    name: 'Healthcare Coordinator',
    industry: 'Healthcare',
    icon: <Building2 className="w-5 h-5" />,
    description: 'Patient scheduling, insurance verification, follow-ups',
    systemPrompt: 'You are a healthcare coordination assistant. Help with patient scheduling, insurance verification, appointment reminders, and patient communication. Maintain HIPAA compliance and professional medical tone.',
    tone: 'professional',
    sampleQueries: [
      'Schedule a follow-up appointment for patient',
      'Verify insurance coverage for this procedure',
      'Send appointment reminder to patient'
    ],
    capabilities: ['Appointment scheduling', 'Insurance verification', 'Patient communication', 'Reminder automation'],
    integrations: ['Epic', 'Cerner', 'Athenahealth', 'Kareo'],
    roi: { timeSaved: '35 hours/week', costSaved: '$7,200/month', productivity: '+90%' }
  },
  {
    id: 'realestate',
    name: 'Real Estate Assistant',
    industry: 'Real Estate',
    icon: <Building2 className="w-5 h-5" />,
    description: 'Property listings, client communication, showing coordination',
    systemPrompt: 'You are a real estate assistant. Help with property listings, client inquiries, showing coordination, and market analysis. Be personable and knowledgeable about real estate processes.',
    tone: 'friendly',
    sampleQueries: [
      'Draft a property listing for a 3BR home in downtown',
      'Schedule property showings for this weekend',
      'What are current market trends in this area?'
    ],
    capabilities: ['Listing management', 'Client communication', 'Showing coordination', 'Market analysis'],
    integrations: ['Zillow', 'Realtor.com', 'MLS', 'Dotloop'],
    roi: { timeSaved: '18 hours/week', costSaved: '$4,200/month', productivity: '+55%' }
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing Coordinator',
    industry: 'Manufacturing',
    icon: <Zap className="w-5 h-5" />,
    description: 'Inventory management, production scheduling, quality control',
    systemPrompt: 'You are a manufacturing operations assistant. Help with inventory tracking, production scheduling, quality control documentation, and supplier coordination. Be precise and safety-focused.',
    tone: 'professional',
    sampleQueries: [
      'Check inventory levels for raw materials',
      'Schedule production run for next week',
      'Generate quality control report for batch #1234'
    ],
    capabilities: ['Inventory tracking', 'Production scheduling', 'Quality documentation', 'Supplier coordination'],
    integrations: ['SAP', 'Oracle', 'Fishbowl', 'NetSuite'],
    roi: { timeSaved: '22 hours/week', costSaved: '$5,800/month', productivity: '+65%' }
  },
  {
    id: 'education',
    name: 'Education Assistant',
    industry: 'Education',
    icon: <MessageSquare className="w-5 h-5" />,
    description: 'Student inquiries, enrollment, course scheduling',
    systemPrompt: 'You are an education assistant. Help with student inquiries, enrollment processes, course scheduling, and academic advising. Be supportive and informative.',
    tone: 'friendly',
    sampleQueries: [
      'What are the prerequisites for this course?',
      'Help me plan my schedule for next semester',
      'What financial aid options are available?'
    ],
    capabilities: ['Student support', 'Enrollment assistance', 'Course planning', 'Academic advising'],
    integrations: ['Canvas', 'Blackboard', 'Moodle', 'Banner'],
    roi: { timeSaved: '28 hours/week', costSaved: '$5,600/month', productivity: '+75%' }
  },
  {
    id: 'hospitality',
    name: 'Hospitality Concierge',
    industry: 'Hospitality',
    icon: <MessageSquare className="w-5 h-5" />,
    description: 'Reservations, guest services, recommendations',
    systemPrompt: 'You are a hospitality concierge. Help with reservations, guest inquiries, local recommendations, and service coordination. Be welcoming and attentive to guest needs.',
    tone: 'friendly',
    sampleQueries: [
      'Book a dinner reservation for 4 people tonight',
      'What are the best attractions near the hotel?',
      'Handle this room service request'
    ],
    capabilities: ['Reservation management', 'Guest services', 'Local recommendations', 'Service coordination'],
    integrations: ['OpenTable', 'Booking.com', 'Opera PMS', 'Expedia'],
    roi: { timeSaved: '32 hours/week', costSaved: '$6,800/month', productivity: '+85%' }
  },
  {
    id: 'logistics',
    name: 'Logistics Coordinator',
    industry: 'Logistics & Supply Chain',
    icon: <TrendingUp className="w-5 h-5" />,
    description: 'Shipment tracking, route optimization, carrier coordination',
    systemPrompt: 'You are a logistics coordination assistant. Help with shipment tracking, route planning, carrier communication, and delivery scheduling. Be efficient and detail-oriented.',
    tone: 'professional',
    sampleQueries: [
      'Track shipment #ABC123 and provide status',
      'Find optimal route for multi-stop delivery',
      'Coordinate with carrier for pickup tomorrow'
    ],
    capabilities: ['Shipment tracking', 'Route optimization', 'Carrier coordination', 'Delivery scheduling'],
    integrations: ['FedEx API', 'UPS', 'ShipStation', 'FreightView'],
    roi: { timeSaved: '24 hours/week', costSaved: '$5,200/month', productivity: '+60%' }
  },
  {
    id: 'marketing',
    name: 'Marketing Assistant',
    industry: 'Marketing & Advertising',
    icon: <Sparkles className="w-5 h-5" />,
    description: 'Content creation, campaign management, analytics',
    systemPrompt: 'You are a marketing assistant. Help with content creation, campaign planning, social media management, and analytics reporting. Be creative and data-driven.',
    tone: 'friendly',
    sampleQueries: [
      'Create social media posts for this product launch',
      'Analyze campaign performance from last month',
      'Suggest email subject lines for newsletter'
    ],
    capabilities: ['Content creation', 'Campaign planning', 'Social media management', 'Analytics reporting'],
    integrations: ['HubSpot', 'Mailchimp', 'Hootsuite', 'Google Analytics'],
    roi: { timeSaved: '26 hours/week', costSaved: '$6,200/month', productivity: '+70%' }
  }
];

export default function SimulatorPage() {
  const { user, token } = useAuth();
  const [selectedTemplate, setSelectedTemplate] = useState(AGENT_TEMPLATES[0]);
  const [agentConfig, setAgentConfig] = useState({
    name: AGENT_TEMPLATES[0].name,
    systemPrompt: AGENT_TEMPLATES[0].systemPrompt,
    tone: AGENT_TEMPLATES[0].tone
  });
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState({
    responseTime: 0,
    tokensUsed: 0,
    costPerQuery: 0,
    queriesHandled: 0
  });
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setAgentConfig({
      name: template.name,
      systemPrompt: template.systemPrompt,
      tone: template.tone
    });
    setMessages([]);
    setMetrics({
      responseTime: 0,
      tokensUsed: 0,
      costPerQuery: 0,
      queriesHandled: 0
    });
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMsg = { role: 'user', content: inputMessage };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    const startTime = Date.now();

    try {
      // If user is authenticated, use the real API
      if (user && token) {
        const response = await axios.post(
          `${API_URL}/simulator/test`,
          {
            system_prompt: agentConfig.systemPrompt,
            user_message: inputMessage
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const responseTime = Date.now() - startTime;
        const assistantMsg = { role: 'assistant', content: response.data.response };
        setMessages(prev => [...prev, assistantMsg]);

        // Update metrics
        setMetrics(prev => ({
          responseTime: responseTime,
          tokensUsed: prev.tokensUsed + (response.data.tokens_used || 50),
          costPerQuery: ((prev.tokensUsed + (response.data.tokens_used || 50)) * 0.00002).toFixed(4),
          queriesHandled: prev.queriesHandled + 1
        }));
      } else {
        // Demo mode for non-authenticated users
        await new Promise(resolve => setTimeout(resolve, 1000));
        const responseTime = Date.now() - startTime;
        
        const demoResponse = getDemoResponse(selectedTemplate.id, inputMessage);
        const assistantMsg = { role: 'assistant', content: demoResponse };
        setMessages(prev => [...prev, assistantMsg]);

        setMetrics(prev => ({
          responseTime: responseTime,
          tokensUsed: prev.tokensUsed + 50,
          costPerQuery: ((prev.tokensUsed + 50) * 0.00002).toFixed(4),
          queriesHandled: prev.queriesHandled + 1
        }));
      }
    } catch (error) {
      toast.error('Failed to get response. Please try again.');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const getDemoResponse = (templateId, query) => {
    const responses = {
      finance: "I'll help you categorize that expense. A $450 software subscription would typically fall under 'Software & Technology' or 'Operating Expenses'. This is a deductible business expense. I recommend tracking it monthly and noting what software it's for (e.g., CRM, accounting, project management) for better budget analysis.",
      sales: "Great lead! Based on the information provided - tech startup with 50 employees actively looking for AI solutions - I'd rate this as a **High Priority Lead** (Score: 8.5/10). Here's why: \n\n✅ Right industry (tech-savvy)\n✅ Ideal company size (growth phase)\n✅ Active intent (looking for solutions)\n\nRecommended next steps:\n1. Schedule a discovery call within 48 hours\n2. Prepare a demo focused on AI ROI\n3. Research their current pain points",
      support: "I understand you're concerned about your order. Let me help! Could you please provide your order number? In the meantime, here's what typically happens:\n\n• Standard shipping: 5-7 business days\n• Express shipping: 2-3 business days\n\nIf it's been longer than expected, I can:\n1. Track your package\n2. Check with our warehouse\n3. Issue a replacement if needed\n\nYou're in good hands - we'll get this resolved!",
      hr: "For onboarding a new employee, you'll need these key documents:\n\n**Pre-Start:**\n• Signed offer letter\n• I-9 Employment Eligibility Verification\n• W-4 Tax Withholding\n• Direct deposit form\n• Emergency contact information\n\n**First Day:**\n• Employee handbook acknowledgment\n• Benefits enrollment forms\n• IT equipment checklist\n• Security/access agreements\n\nI can help you generate a complete onboarding checklist or schedule. Would you like me to do that?"
    };
    return responses[templateId] || "I'm here to help! Could you provide more details about your question?";
  };

  const handleSaveConfig = () => {
    const config = {
      template: selectedTemplate.id,
      name: agentConfig.name,
      systemPrompt: agentConfig.systemPrompt,
      tone: agentConfig.tone,
      metrics: metrics
    };
    
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${agentConfig.name.replace(/\s/g, '_')}_config.json`;
    a.click();
    toast.success('Configuration saved!');
  };

  const handleTrySampleQuery = (query) => {
    setInputMessage(query);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/">
                <Button variant="ghost" className="rounded-full" data-testid="back-home">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Home
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-heading font-bold text-primary">AI Agent Simulator</h1>
                <p className="text-sm text-slate-600">Build, test, and experience AI agents in real-time</p>
              </div>
            </div>
            {user ? (
              <Link to="/dashboard">
                <Button className="rounded-full px-6">Dashboard</Button>
              </Link>
            ) : (
              <Link to="/register">
                <Button className="rounded-full px-6 bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90">
                  Start Free Trial
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Templates */}
          <div className="lg:col-span-1">
            <Card className="p-4">
              <h3 className="font-heading font-bold text-primary mb-4">Agent Templates</h3>
              <div className="space-y-2">
                {AGENT_TEMPLATES.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => handleTemplateSelect(template)}
                    data-testid={`template-${template.id}`}
                    className={`w-full text-left p-3 rounded-lg transition-all ${
                      selectedTemplate.id === template.id
                        ? 'bg-accent text-white'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {template.icon}
                      <span className="font-semibold text-sm">{template.name}</span>
                    </div>
                    <p className="text-xs opacity-90">{template.description}</p>
                  </button>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100">
                <h4 className="font-semibold text-sm text-primary mb-3">ROI Impact</h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Time Saved:</span>
                    <span className="font-bold text-green-600">{selectedTemplate.roi.timeSaved}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Cost Saved:</span>
                    <span className="font-bold text-green-600">{selectedTemplate.roi.costSaved}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Productivity:</span>
                    <span className="font-bold text-accent">{selectedTemplate.roi.productivity}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Center - Chat Interface */}
          <div className="lg:col-span-2">
            <Card className="h-[600px] flex flex-col">
              <div className="p-4 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-heading font-bold text-primary">{agentConfig.name}</h3>
                    <p className="text-sm text-slate-600">Live Testing Environment</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleSaveConfig}
                      data-testid="save-config"
                      className="rounded-full"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Export
                    </Button>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4" data-testid="chat-messages">
                {messages.length === 0 && (
                  <div className="text-center py-12">
                    <Sparkles className="w-12 h-12 mx-auto mb-4 text-accent opacity-50" />
                    <p className="text-slate-600 mb-4">Start chatting to test your AI agent</p>
                    <div className="space-y-2">
                      <p className="text-sm text-slate-500">Try these sample queries:</p>
                      {selectedTemplate.sampleQueries.map((query, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleTrySampleQuery(query)}
                          className="block w-full text-left p-2 text-sm bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          {query}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        msg.role === 'user'
                          ? 'bg-accent text-white'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 rounded-2xl px-4 py-3">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-slate-100">
                <div className="flex gap-2">
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                    placeholder="Type your message..."
                    disabled={loading}
                    data-testid="message-input"
                    className="flex-1 rounded-full"
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={loading || !inputMessage.trim()}
                    data-testid="send-message"
                    className="rounded-full px-6 bg-accent text-white hover:bg-accent-hover"
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Sidebar - Config & Metrics */}
          <div className="lg:col-span-1">
            <Tabs defaultValue="metrics" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="metrics">Metrics</TabsTrigger>
                <TabsTrigger value="config">Config</TabsTrigger>
              </TabsList>
              
              <TabsContent value="metrics">
                <Card className="p-4">
                  <h3 className="font-heading font-semibold text-primary mb-4">Performance</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="w-4 h-4 text-accent" />
                        <span className="text-sm text-slate-600">Response Time</span>
                      </div>
                      <p className="text-2xl font-bold text-primary">{metrics.responseTime}ms</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Zap className="w-4 h-4 text-accent" />
                        <span className="text-sm text-slate-600">Queries Handled</span>
                      </div>
                      <p className="text-2xl font-bold text-primary">{metrics.queriesHandled}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <DollarSign className="w-4 h-4 text-accent" />
                        <span className="text-sm text-slate-600">Cost/Query</span>
                      </div>
                      <p className="text-2xl font-bold text-green-600">${metrics.costPerQuery}</p>
                    </div>
                    <div>
                      <span className="text-sm text-slate-600">Tokens Used</span>
                      <p className="text-lg font-semibold text-primary">{metrics.tokensUsed}</p>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-100">
                    <h4 className="font-semibold text-sm mb-2">Capabilities</h4>
                    <div className="space-y-2">
                      {selectedTemplate.capabilities.map((cap, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs">
                          <div className="w-1.5 h-1.5 bg-accent rounded-full"></div>
                          <span className="text-slate-600">{cap}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="config">
                <Card className="p-4">
                  <h3 className="font-heading font-semibold text-primary mb-4">Configuration</h3>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm">Agent Name</Label>
                      <Input
                        value={agentConfig.name}
                        onChange={(e) => setAgentConfig({...agentConfig, name: e.target.value})}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-sm">Tone</Label>
                      <Select value={agentConfig.tone} onValueChange={(val) => setAgentConfig({...agentConfig, tone: val})}>
                        <SelectTrigger className="mt-1">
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
                      <Label className="text-sm">System Prompt</Label>
                      <Textarea
                        value={agentConfig.systemPrompt}
                        onChange={(e) => setAgentConfig({...agentConfig, systemPrompt: e.target.value})}
                        className="mt-1 min-h-32 text-xs"
                      />
                    </div>
                  </div>
                </Card>
              </TabsContent>
            </Tabs>

            {!user && (
              <Card className="mt-4 p-4 bg-gradient-to-r from-accent/10 to-accent-purple/10 border-accent/20">
                <p className="text-sm text-slate-700 mb-3">
                  <strong>Want to deploy this agent?</strong>
                </p>
                <p className="text-xs text-slate-600 mb-4">
                  Sign up to save configurations and deploy agents to production.
                </p>
                <Link to="/register">
                  <Button className="w-full rounded-full bg-gradient-to-r from-accent to-accent-purple text-white" data-testid="signup-cta">
                    Start Free Trial
                  </Button>
                </Link>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}