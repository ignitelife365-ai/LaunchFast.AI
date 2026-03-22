import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare, X, Send, Calendar, Clock, User, 
  Sparkles, Phone, Mail, ChevronRight, Check
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

// Agent personalities
const AGENTS = {
  sarah: {
    name: 'Sarah',
    role: 'Customer Success',
    avatar: 'S',
    color: 'from-pink-500 to-rose-500',
    greeting: "Hey there! I'm Sarah from the LaunchFast team. I'm here to help you find the perfect AI solution. What brings you here today?",
    personality: 'friendly, enthusiastic, uses casual language, empathetic'
  },
  alex: {
    name: 'Alex',
    role: 'Technical Specialist',
    avatar: 'A', 
    color: 'from-blue-500 to-indigo-500',
    greeting: "Hi! I'm Alex, your technical guide at LaunchFast. Whether you have questions about integrations, API access, or deployment - I've got you covered. How can I help?",
    personality: 'knowledgeable, precise, helpful, patient with technical details'
  },
  maya: {
    name: 'Maya',
    role: 'Demo Specialist',
    avatar: 'M',
    color: 'from-violet-500 to-purple-500',
    greeting: "Hello! I'm Maya, and I'd love to show you what LaunchFast AI can do for you. Ready to see some magic? Or do you have questions first?",
    personality: 'enthusiastic about demos, persuasive, warm, great at showcasing value'
  }
};

const QUICK_ACTIONS = [
  { id: 'demo', label: 'Book a Demo', icon: <Calendar className="w-4 h-4" /> },
  { id: 'pricing', label: 'See Pricing', icon: <ChevronRight className="w-4 h-4" /> },
  { id: 'features', label: 'Learn Features', icon: <Sparkles className="w-4 h-4" /> },
  { id: 'human', label: 'Talk to Human', icon: <User className="w-4 h-4" /> }
];

export default function CustomerServiceChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [agent, setAgent] = useState(AGENTS.sarah);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingStep, setBookingStep] = useState(0);
  const [bookingData, setBookingData] = useState({
    name: '',
    email: '',
    company: '',
    date: '',
    time: ''
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const { user, token } = useAuth();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Initial greeting with typing effect
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setMessages([{
          role: 'assistant',
          content: agent.greeting,
          timestamp: new Date()
        }]);
      }, 1500);
    }
  }, [isOpen, agent]);

  const fetchAvailableSlots = async () => {
    try {
      const response = await axios.get(`${API_URL}/calendar/availability`);
      setAvailableSlots(response.data.availability || []);
    } catch (error) {
      console.error('Failed to fetch slots:', error);
    }
  };

  const simulateTyping = (callback, delay = 1000 + Math.random() * 1500) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      callback();
    }, delay);
  };

  const addMessage = (role, content) => {
    setMessages(prev => [...prev, {
      role,
      content,
      timestamp: new Date()
    }]);
  };

  const handleSendMessage = async (messageText = inputMessage) => {
    if (!messageText.trim()) return;

    const userMsg = messageText.trim();
    addMessage('user', userMsg);
    setInputMessage('');
    setLoading(true);

    // Check for booking intent
    const bookingKeywords = ['book', 'demo', 'schedule', 'meeting', 'call', 'appointment'];
    const hasBookingIntent = bookingKeywords.some(kw => userMsg.toLowerCase().includes(kw));

    if (hasBookingIntent && !showBooking) {
      simulateTyping(() => {
        addMessage('assistant', `Absolutely! I'd love to set up a personalized demo for you. 🎉\n\nLet me grab our available time slots... One sec!`);
        setTimeout(() => {
          setShowBooking(true);
          setBookingStep(1);
          fetchAvailableSlots();
          simulateTyping(() => {
            addMessage('assistant', `Great news - we have some slots available this week! Just fill in your details below and pick a time that works for you.\n\nDon't worry, our demos are relaxed and no-pressure. We'll show you exactly how LaunchFast can help with your specific needs.`);
          }, 500);
        }, 1000);
      });
      setLoading(false);
      return;
    }

    try {
      // Use AI for natural conversation
      if (user && token) {
        const response = await axios.post(
          `${API_URL}/customer-service/chat`,
          { 
            message: userMsg,
            agent_name: agent.name,
            conversation_history: messages.slice(-10).map(m => ({
              role: m.role,
              content: m.content
            }))
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        simulateTyping(() => {
          addMessage('assistant', response.data.response);
        });
      } else {
        // Fallback to intelligent local responses
        const response = getHumanLikeResponse(userMsg);
        simulateTyping(() => {
          addMessage('assistant', response);
        });
      }
    } catch (error) {
      simulateTyping(() => {
        addMessage('assistant', `Hmm, I hit a small snag there. Let me try again... Actually, would you mind rephrasing that? Or if you prefer, I can connect you with one of our team members directly! 😊`);
      });
    } finally {
      setLoading(false);
    }
  };

  const getHumanLikeResponse = (query) => {
    const q = query.toLowerCase();
    
    // Pricing questions
    if (q.includes('price') || q.includes('cost') || q.includes('how much') || q.includes('pricing')) {
      return `Great question! So here's the deal - we've got plans for pretty much everyone:\n\n` +
        `• **Personal** - $9/month (perfect if you're just getting started)\n` +
        `• **Creator** - $29/month (our most popular for content creators!)\n` +
        `• **Business** - $999/month (when you need the full toolkit)\n\n` +
        `And here's the cool part - you can save 17% by going annual! Plus, students get 50% off with a .edu email. 🎓\n\n` +
        `Want me to help you figure out which plan makes the most sense for what you're trying to do?`;
    }
    
    // Features questions
    if (q.includes('feature') || q.includes('what can') || q.includes('do you') || q.includes('capable')) {
      return `Oh, we can do SO much! Here's what gets people excited:\n\n` +
        `🤖 **Custom AI Agents** - Build assistants that actually understand your business\n` +
        `📝 **Content Generation** - Scripts, captions, emails... you name it\n` +
        `🎯 **Landing Pages** - AI writes them, you just tweak and publish\n` +
        `📊 **Analytics** - See what's working (and what's not)\n\n` +
        `The best part? You can try our interactive demo right now - no signup needed. Want me to walk you through it?`;
    }
    
    // Integration questions
    if (q.includes('integrat') || q.includes('connect') || q.includes('api') || q.includes('zapier')) {
      return `Yes! Integration is kind of our thing. 🔌\n\n` +
        `We play nice with:\n` +
        `• Salesforce, HubSpot, Zendesk (CRM stuff)\n` +
        `• Slack, Discord, Teams (for notifications)\n` +
        `• QuickBooks, Xero (accounting)\n` +
        `• And 100+ more via our API\n\n` +
        `Our Business plan and up get full API access. What tools are you currently using? I can tell you exactly how we'd fit in.`;
    }
    
    // Support questions
    if (q.includes('support') || q.includes('help') || q.includes('stuck') || q.includes('problem')) {
      return `Don't worry, we've got your back! 💪\n\n` +
        `Every plan includes email support, but here's the full picture:\n` +
        `• **Personal/Creator** - Email support + community\n` +
        `• **Business** - Priority 24/7 support\n` +
        `• **Enterprise** - Dedicated success team (they're amazing)\n\n` +
        `What's going on? Maybe I can help sort it out right now!`;
    }
    
    // Human request
    if (q.includes('human') || q.includes('person') || q.includes('real') || q.includes('agent') || q.includes('speak to')) {
      return `Totally understand - sometimes you just want to talk to a real person! 🙋‍♀️\n\n` +
        `Here's how you can reach our team:\n` +
        `📧 support@launchfast.ai\n` +
        `📞 Schedule a call through our booking system\n\n` +
        `Or if you want, I can have someone reach out to you directly. Just share your email and preferred time!`;
    }
    
    // Greeting
    if (q.includes('hi') || q.includes('hello') || q.includes('hey') || q.match(/^(hi|hello|hey|yo|sup)/)) {
      const greetings = [
        `Hey! Great to meet you! 👋 What's on your mind today?`,
        `Hello hello! Welcome to LaunchFast. What can I help you with?`,
        `Hi there! I'm ${agent.name}. So glad you stopped by - what brings you here today?`
      ];
      return greetings[Math.floor(Math.random() * greetings.length)];
    }
    
    // Thank you
    if (q.includes('thank') || q.includes('thanks') || q.includes('appreciate')) {
      return `You're so welcome! 😊 That's what I'm here for.\n\nAnything else I can help with? Or if you're all set, feel free to come back anytime!`;
    }
    
    // Default conversational response
    const defaults = [
      `Interesting question! Let me think about that...\n\nCould you tell me a bit more about what you're trying to accomplish? That way I can give you a more helpful answer!`,
      `Hmm, I want to make sure I understand you correctly. Are you asking about our features, pricing, or something else? I'm here to help with whatever you need!`,
      `Great question! I'd love to help with that. Can you give me a bit more context? Like, what's your main goal or challenge right now?`
    ];
    return defaults[Math.floor(Math.random() * defaults.length)];
  };

  const handleQuickAction = (actionId) => {
    switch (actionId) {
      case 'demo':
        handleSendMessage("I'd like to book a demo");
        break;
      case 'pricing':
        handleSendMessage("What are your pricing plans?");
        break;
      case 'features':
        handleSendMessage("What features do you offer?");
        break;
      case 'human':
        handleSendMessage("I'd like to speak with a real person");
        break;
      default:
        break;
    }
  };

  const handleBookingSubmit = async () => {
    if (!bookingData.name || !bookingData.email || !bookingData.date || !bookingData.time) {
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/calendar/book`, {
        contact_name: bookingData.name,
        contact_email: bookingData.email,
        company: bookingData.company,
        date: bookingData.date,
        time: bookingData.time
      });

      setShowBooking(false);
      setBookingStep(0);
      simulateTyping(() => {
        addMessage('assistant', 
          `Perfect, you're all set! 🎉\n\n` +
          `**Demo Confirmed**\n` +
          `📅 ${bookingData.date} at ${bookingData.time} UTC\n` +
          `📧 Confirmation sent to ${bookingData.email}\n\n` +
          `I'm genuinely excited for you to see what we can do! Our team will send you a calendar invite shortly.\n\n` +
          `Anything else I can help with in the meantime?`
        );
      });
      setBookingData({ name: '', email: '', company: '', date: '', time: '' });
    } catch (error) {
      addMessage('assistant', `Oops! Something went wrong with the booking. Let me try that again... Actually, could you refresh and try once more? If it keeps happening, just email us at demos@launchfast.ai and we'll sort it out!`);
    } finally {
      setLoading(false);
    }
  };

  const switchAgent = (newAgent) => {
    setAgent(newAgent);
    simulateTyping(() => {
      addMessage('assistant', `*${agent.name} has transferred you to ${newAgent.name}*\n\n${newAgent.greeting}`);
    });
  };

  if (!isOpen) {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="fixed bottom-24 right-6 z-[100]"
      >
        <Button
          onClick={() => setIsOpen(true)}
          className={`h-14 w-14 rounded-full bg-gradient-to-r ${agent.color} text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110`}
          data-testid="customer-service-btn"
        >
          <MessageSquare className="w-6 h-6" />
        </Button>
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse" />
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="fixed bottom-6 right-6 w-[400px] h-[650px] shadow-2xl z-[100] flex flex-col overflow-hidden" data-testid="customer-service-chat">
          {/* Header */}
          <div className={`p-4 bg-gradient-to-r ${agent.color} text-white`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg">
                  {agent.avatar}
                </div>
                <div>
                  <h3 className="font-semibold">{agent.name}</h3>
                  <div className="flex items-center gap-1 text-xs opacity-90">
                    <span className="w-2 h-2 bg-green-400 rounded-full" />
                    <span>{agent.role} • Online</span>
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 rounded-full"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${agent.color} flex items-center justify-center text-white text-sm font-bold mr-2 flex-shrink-0`}>
                    {agent.avatar}
                  </div>
                )}
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-primary text-white rounded-br-md'
                      : 'bg-white text-slate-800 shadow-sm rounded-bl-md'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">
                    {msg.content.split('**').map((part, i) => 
                      i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                    )}
                  </p>
                  <p className={`text-xs mt-1 ${msg.role === 'user' ? 'text-white/60' : 'text-slate-400'}`}>
                    {msg.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </motion.div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2"
              >
                <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${agent.color} flex items-center justify-center text-white text-sm font-bold`}>
                  {agent.avatar}
                </div>
                <div className="bg-white rounded-2xl px-4 py-3 shadow-sm">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}} />
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}} />
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}} />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Booking Form */}
            {showBooking && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl p-4 shadow-sm border border-slate-100"
              >
                <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Book Your Demo
                </h4>
                
                <div className="space-y-3">
                  <Input
                    placeholder="Your name"
                    value={bookingData.name}
                    onChange={(e) => setBookingData(prev => ({ ...prev, name: e.target.value }))}
                    className="text-sm"
                  />
                  <Input
                    type="email"
                    placeholder="Email address"
                    value={bookingData.email}
                    onChange={(e) => setBookingData(prev => ({ ...prev, email: e.target.value }))}
                    className="text-sm"
                  />
                  <Input
                    placeholder="Company (optional)"
                    value={bookingData.company}
                    onChange={(e) => setBookingData(prev => ({ ...prev, company: e.target.value }))}
                    className="text-sm"
                  />
                  
                  {availableSlots.length > 0 && (
                    <div>
                      <p className="text-xs text-slate-500 mb-2">Available times:</p>
                      <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                        {availableSlots.slice(0, 4).map((slot, idx) => (
                          <div key={idx}>
                            <p className="text-xs font-medium text-slate-700 mb-1">{slot.date}</p>
                            <div className="flex flex-wrap gap-1">
                              {slot.slots.filter(s => s.available).slice(0, 3).map((time, tidx) => (
                                <button
                                  key={tidx}
                                  onClick={() => setBookingData(prev => ({ 
                                    ...prev, 
                                    date: slot.date, 
                                    time: time.time 
                                  }))}
                                  className={`text-xs px-2 py-1 rounded-full transition-colors ${
                                    bookingData.date === slot.date && bookingData.time === time.time
                                      ? 'bg-primary text-white'
                                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                  }`}
                                >
                                  {time.time}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {bookingData.date && bookingData.time && (
                    <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg text-sm text-green-700">
                      <Check className="w-4 h-4" />
                      Selected: {bookingData.date} at {bookingData.time}
                    </div>
                  )}

                  <Button
                    onClick={handleBookingSubmit}
                    disabled={loading || !bookingData.name || !bookingData.email || !bookingData.date}
                    className={`w-full rounded-full bg-gradient-to-r ${agent.color} text-white`}
                  >
                    {loading ? 'Booking...' : 'Confirm Demo'}
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Quick Actions */}
            {messages.length === 1 && !showBooking && (
              <div className="space-y-2">
                <p className="text-xs text-slate-500 text-center">Quick actions:</p>
                <div className="grid grid-cols-2 gap-2">
                  {QUICK_ACTIONS.map((action) => (
                    <button
                      key={action.id}
                      onClick={() => handleQuickAction(action.id)}
                      className="flex items-center gap-2 p-3 bg-white rounded-xl text-sm text-slate-700 hover:bg-slate-100 transition-colors shadow-sm"
                    >
                      {action.icon}
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-slate-100 bg-white">
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !loading && handleSendMessage()}
                placeholder="Type your message..."
                disabled={loading}
                className="flex-1 rounded-full"
              />
              <Button
                onClick={() => handleSendMessage()}
                disabled={loading || !inputMessage.trim()}
                className={`rounded-full bg-gradient-to-r ${agent.color} text-white hover:opacity-90`}
                size="icon"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-slate-400 text-center mt-2">
              Powered by LaunchFast AI
            </p>
          </div>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
