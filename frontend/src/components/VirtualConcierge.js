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
      content: 'Hi! I\'m your LaunchFast AI concierge. I can answer questions about our platform, pricing, features, and help you find the right solution. How can I help you today?'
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
        // Authenticated user - use real API
        const response = await axios.post(
          `${API_URL}/concierge/chat`,
          { message: messageText },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessages(prev => [...prev, { role: 'assistant', content: response.data.response }]);
      } else {
        // Demo mode - intelligent responses
        await new Promise(resolve => setTimeout(resolve, 1000));
        const response = getIntelligentResponse(messageText);
        setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'I apologize, but I''m having trouble connecting right now. Please try again or contact our sales team directly.' }]);
    } finally {
      setLoading(false);
    }
  };

  const getIntelligentResponse = (query) => {
    const q = query.toLowerCase();
    
    if (q.includes('pric') || q.includes('cost') || q.includes('plan')) {
      return 'We offer 6 flexible tiers:'n'n• **Starter** ($49/mo): 1 agent, 3 pages - Perfect for individuals'n• **Professional** ($299/mo): 3 agents, 10 pages - Small businesses'n• **Business** ($999/mo): 10 agents, unlimited pages, API access'n• **Growth** ($2,499/mo): 25 agents, dedicated support, 99.5% SLA'n• **Enterprise** ($7,999/mo): Unlimited agents, full compliance, 99.9% SLA'n• **Enterprise Plus**: Custom pricing with royalty options'n'nAll plans save 90%+ vs traditional $50k-$500k consulting. Would you like to see our ROI calculator?';
    }
    
    if (q.includes('enterprise') || q.includes('large') || q.includes('corporation')) {
      return 'Our Enterprise tier is designed for large organizations needing:'n'n✅ Unlimited AI agents'n✅ Full platform API access'n✅ SOC2 & GDPR compliance'n✅ 99.9% SLA guarantee'n✅ Dedicated success team'n✅ On-premise deployment option'n'nEnterprise Plus offers custom pricing, royalty models, and revenue share options. Would you like to speak with our enterprise team? I can connect you immediately.';
    }
    
    if (q.includes('integrat') || q.includes('crm') || q.includes('salesforce') || q.includes('api')) {
      return 'We integrate with 100+ tools including:'n'n**CRM**: Salesforce, HubSpot, Pipedrive'n**Finance**: QuickBooks, Xero, Stripe'n**Support**: Zendesk, Intercom, Freshdesk'n**HR**: BambooHR, Workday, ADP'n**Custom**: Full REST API for any integration'n'nBusiness tier and above includes API access. What specific tools do you need to integrate?';
    }
    
    if (q.includes('industry') || q.includes('sector') || q.includes('vertical')) {
      return 'We support 12+ industries with tailored AI agents:'n'n• Financial Services'n• Healthcare'n• Legal'n• Real Estate'n• Manufacturing'n• Education'n• Hospitality'n• Logistics'n• Sales & Marketing'n• Customer Service'n• HR'n• IT & Tech'n'nEach industry gets specialized agents, compliance features, and integrations. Which industry are you in?';
    }
    
    if (q.includes('implement') || q.includes('deploy') || q.includes('setup') || q.includes('time')) {
      return 'Implementation is remarkably fast:'n'n• **Starter/Professional**: 2-3 days'n• **Business**: 1 week'n• **Growth**: 1-2 weeks'n• **Enterprise**: 2-4 weeks'n'nThis includes: setup, training, integrations, and testing. Traditional consultants take 3-6 months. Try our interactive simulator to see how it works instantly!';
    }
    
    if (q.includes('trial') || q.includes('free') || q.includes('demo') || q.includes('test')) {
      return 'Yes! We offer:'n'n1. **Free Interactive Simulator** - Test AI agents right now, no signup required'n2. **14-day Free Trial** - Full access to Professional tier'n3. **Enterprise POC** - Custom proof of concept for large deployments'n'nWant to try the simulator now? It''s like experiencing the platform in 30 seconds!';
    }
    
    if (q.includes('roi') || q.includes('save') || q.includes('return')) {
      return 'Average ROI is 732% in first year! Here''s why:'n'n• Save 90%+ vs $50k-$500k consulting'n• Typical client saves $146k annually'n• Payback period: 1.6 months'n• Time savings: 15-35 hours/week per agent'n'nUse our ROI Calculator to see YOUR specific savings based on your team size and needs!';
    }
    
    if (q.includes('support') || q.includes('help') || q.includes('customer service')) {
      return 'We provide comprehensive support:'n'n• **All tiers**: Email support + Knowledge base'n• **Professional+**: Priority email (24hr response)'n• **Business+**: 24/7 support + Live chat'n• **Growth+**: Dedicated account manager'n• **Enterprise**: Dedicated success team + 99.9% SLA'n'nPlus: Community forum, video tutorials, and weekly office hours. What do you need help with?';
    }
    
    if (q.includes('partner') || q.includes('affiliate') || q.includes('resell')) {
      return 'Our Partner Program offers:'n'n• **30% recurring commission** on all referrals'n• White-label options'n• Co-marketing support'n• No upfront costs'n'nIdeal for: Consultants, agencies, system integrators, business coaches. Earn $21k-$57k+ annually from just 2-5 referrals! Interested in joining?';
    }
    
    // Default response
    return `Great question! I can help with:'n'n• Pricing & Plans'n• Enterprise Solutions'n• Integrations'n• Industry-Specific Features'n• Implementation Timeline'n• ROI Calculations'n'nCould you provide more details about what you''re looking for? Or I can connect you with a human expert right away!`;
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className=\"fixed bottom-6 right-6 h-14 w-14 rounded-full bg-gradient-to-r from-accent to-accent-purple text-white shadow-floating hover:shadow-2xl transition-all duration-300 hover:scale-110 z-50\"
        data-testid=\"concierge-button\"
      >
        <MessageSquare className=\"w-6 h-6\" />
      </Button>
    );
  }

  return (
    <Card className=\"fixed bottom-6 right-6 w-96 h-[600px] shadow-floating z-50 flex flex-col\" data-testid=\"concierge-chat\">
      {/* Header */}
      <div className=\"p-4 border-b border-slate-100 bg-gradient-to-r from-accent to-accent-purple text-white rounded-t-lg\">
        <div className=\"flex items-center justify-between\">
          <div className=\"flex items-center gap-2\">
            <Sparkles className=\"w-5 h-5\" />
            <div>
              <h3 className=\"font-semibold\">AI Concierge</h3>
              <p className=\"text-xs opacity-90\">Ask me anything!</p>
            </div>
          </div>
          <Button
            variant=\"ghost\"
            size=\"sm\"
            onClick={() => setIsOpen(false)}
            className=\"text-white hover:bg-white/20 rounded-full\"
          >
            <X className=\"w-4 h-4\" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className=\"flex-1 overflow-y-auto p-4 space-y-4\">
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
              <p className=\"text-sm whitespace-pre-wrap\">{msg.content}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className=\"flex justify-start\">
            <div className=\"bg-slate-100 rounded-2xl px-4 py-3\">
              <div className=\"flex gap-1\">
                <div className=\"w-2 h-2 bg-slate-400 rounded-full animate-bounce\" style={{animationDelay: '0ms'}}></div>
                <div className=\"w-2 h-2 bg-slate-400 rounded-full animate-bounce\" style={{animationDelay: '150ms'}}></div>
                <div className=\"w-2 h-2 bg-slate-400 rounded-full animate-bounce\" style={{animationDelay: '300ms'}}></div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Questions */}
        {messages.length === 1 && (
          <div className=\"space-y-2\">
            <p className=\"text-xs text-slate-500 text-center\">Quick questions:</p>
            {QUICK_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                className=\"block w-full text-left p-2 text-xs bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors text-slate-700\"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className=\"p-4 border-t border-slate-100\">
        <div className=\"flex gap-2\">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !loading && handleSendMessage()}
            placeholder=\"Ask anything...\"
            disabled={loading}
            className=\"flex-1 rounded-full\"
          />
          <Button
            onClick={() => handleSendMessage()}
            disabled={loading || !inputMessage.trim()}
            className=\"rounded-full bg-accent text-white hover:bg-accent-hover\"
            size=\"icon\"
          >
            <Send className=\"w-4 h-4\" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
