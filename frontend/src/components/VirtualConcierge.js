import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const QUICK_QUESTIONS = [
  'What are your pricing plans?',
  'How does the Enterprise tier work?',
  'Can you integrate with my CRM?',
  'What industries do you support?',
  'How long does implementation take?',
  'Do you offer a free trial?'
];

export default function VirtualConcierge() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hi! I am your LaunchFast AI concierge. I can answer questions about our platform, pricing, features, and help you find the right solution. How can I help you today?'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, token } = useAuth();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (messageText = inputMessage) => {
    if (!messageText.trim()) return;

    const userMsg = { role: 'user', content: messageText };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      if (user && token) {
        const response = await axios.post(
          `${API_URL}/concierge/chat`,
          { message: messageText },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessages(prev => [...prev, { role: 'assistant', content: response.data.response }]);
      } else {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const response = getIntelligentResponse(messageText);
        setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'I apologize, but I am having trouble connecting right now. Please try again or contact our sales team directly.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const getIntelligentResponse = (query) => {
    const q = query.toLowerCase();
    
    if (q.includes('pric') || q.includes('cost') || q.includes('plan')) {
      return 'We offer 6 flexible tiers:\n\nStarter ($49/mo): 1 agent, 3 pages - Perfect for individuals\nProfessional ($299/mo): 3 agents, 10 pages - Small businesses\nBusiness ($999/mo): 10 agents, unlimited pages, API access\nGrowth ($2,499/mo): 25 agents, dedicated support, 99.5% SLA\nEnterprise ($7,999/mo): Unlimited agents, full compliance, 99.9% SLA\nEnterprise Plus: Custom pricing with royalty options\n\nAll plans save 90%+ vs traditional $50k-$500k consulting. Would you like to see our ROI calculator?';
    }
    
    if (q.includes('enterprise') || q.includes('large') || q.includes('corporation')) {
      return 'Our Enterprise tier is designed for large organizations needing unlimited AI agents, full platform API access, SOC2 & GDPR compliance, 99.9% SLA guarantee, dedicated success team, and on-premise deployment option. Enterprise Plus offers custom pricing, royalty models, and revenue share options. Would you like to speak with our enterprise team?';
    }
    
    if (q.includes('integrat') || q.includes('crm') || q.includes('salesforce') || q.includes('api')) {
      return 'We integrate with 100+ tools including: Salesforce, HubSpot, QuickBooks, Xero, Zendesk, Intercom, BambooHR, and more. Business tier and above includes full REST API access. What specific tools do you need to integrate?';
    }
    
    if (q.includes('industry') || q.includes('sector') || q.includes('vertical')) {
      return 'We support 12+ industries with tailored AI agents: Financial Services, Healthcare, Legal, Real Estate, Manufacturing, Education, Hospitality, Logistics, Sales & Marketing, Customer Service, HR, and IT. Each industry gets specialized agents, compliance features, and integrations. Which industry are you in?';
    }
    
    if (q.includes('implement') || q.includes('deploy') || q.includes('setup') || q.includes('time')) {
      return 'Implementation is remarkably fast: Starter/Professional (2-3 days), Business (1 week), Growth (1-2 weeks), Enterprise (2-4 weeks). This includes setup, training, integrations, and testing. Traditional consultants take 3-6 months. Try our interactive simulator to see how it works instantly!';
    }
    
    if (q.includes('trial') || q.includes('free') || q.includes('demo') || q.includes('test')) {
      return 'Yes! We offer: 1) Free Interactive Simulator - Test AI agents right now, no signup required, 2) 14-day Free Trial - Full access to Professional tier, 3) Enterprise POC - Custom proof of concept for large deployments. Want to try the simulator now?';
    }
    
    if (q.includes('roi') || q.includes('save') || q.includes('return')) {
      return 'Average ROI is 732% in first year! Save 90%+ vs $50k-$500k consulting. Typical client saves $146k annually. Payback period: 1.6 months. Time savings: 15-35 hours/week per agent. Use our ROI Calculator to see YOUR specific savings!';
    }
    
    if (q.includes('support') || q.includes('help') || q.includes('customer service')) {
      return 'We provide comprehensive support at all tiers: Email support + Knowledge base (all tiers), Priority email with 24hr response (Professional+), 24/7 support + Live chat (Business+), Dedicated account manager (Growth+), Dedicated success team + 99.9% SLA (Enterprise). What do you need help with?';
    }
    
    if (q.includes('partner') || q.includes('affiliate') || q.includes('resell')) {
      return 'Our Partner Program offers 30% recurring commission on all referrals, white-label options, co-marketing support, and no upfront costs. Ideal for consultants, agencies, system integrators, and business coaches. Earn $21k-$57k+ annually from just 2-5 referrals! Interested in joining?';
    }
    
    return 'Great question! I can help with pricing & plans, enterprise solutions, integrations, industry-specific features, implementation timeline, and ROI calculations. Could you provide more details about what you are looking for? Or I can connect you with a human expert right away!';
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-24 h-14 w-14 rounded-full bg-gradient-to-r from-accent to-accent-purple text-white shadow-floating hover:shadow-2xl transition-all duration-300 hover:scale-110 z-[100]"
        data-testid="concierge-button"
      >
        <MessageSquare className="w-6 h-6" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 w-96 h-[600px] shadow-floating z-[100] flex flex-col" data-testid="concierge-chat">
      <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-accent to-accent-purple text-white rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            <div>
              <h3 className="font-semibold">AI Concierge</h3>
              <p className="text-xs opacity-90">Ask me anything!</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(false)}
            className="text-white hover:bg-white/20 rounded-full"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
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

        {messages.length === 1 && (
          <div className="space-y-2">
            <p className="text-xs text-slate-500 text-center">Quick questions:</p>
            {QUICK_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                className="block w-full text-left p-2 text-xs bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors text-slate-700"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-slate-100">
        <div className="flex gap-2">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !loading && handleSendMessage()}
            placeholder="Ask anything..."
            disabled={loading}
            className="flex-1 rounded-full"
          />
          <Button
            onClick={() => handleSendMessage()}
            disabled={loading || !inputMessage.trim()}
            className="rounded-full bg-accent text-white hover:bg-accent-hover"
            size="icon"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}