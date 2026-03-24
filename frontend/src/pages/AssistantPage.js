import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Bot, Send, Plus, Settings, Trash2, MessageSquare, 
  Dumbbell, BookOpen, Wallet, Video, Clock, Brain,
  ArrowLeft, Sparkles, User, Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const ASSISTANT_TYPES = [
  { id: 'general', name: 'Personal Jarvis', icon: Brain, color: 'from-violet-500 to-purple-600', description: 'Your all-purpose AI assistant' },
  { id: 'fitness', name: 'Fitness Coach', icon: Dumbbell, color: 'from-orange-500 to-red-500', description: 'Workouts, nutrition, and health' },
  { id: 'study', name: 'Study Assistant', icon: BookOpen, color: 'from-blue-500 to-cyan-500', description: 'Research, learning, and tutoring' },
  { id: 'finance', name: 'Finance Advisor', icon: Wallet, color: 'from-green-500 to-emerald-500', description: 'Budgeting and financial planning' },
  { id: 'creative', name: 'Creative Partner', icon: Video, color: 'from-pink-500 to-rose-500', description: 'Content ideas and creative help' },
  { id: 'productivity', name: 'Productivity', icon: Clock, color: 'from-amber-500 to-orange-500', description: 'Tasks, reminders, and organization' }
];

export default function AssistantPage() {
  const { user } = useAuth();
  const [assistants, setAssistants] = useState([]);
  const [selectedAssistant, setSelectedAssistant] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const messagesEndRef = useRef(null);

  // New assistant form state
  const [newAssistant, setNewAssistant] = useState({
    name: '',
    purpose: 'general',
    personality: 'helpful',
    custom_instructions: ''
  });

  useEffect(() => {
    fetchAssistants();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchAssistants = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_URL}/api/assistant/list?user_id=${user?.email || 'anonymous'}`);
      const data = await response.json();
      if (data.success) {
        setAssistants(data.assistants);
      }
    } catch (error) {
      console.error('Failed to fetch assistants:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createAssistant = async () => {
    if (!newAssistant.name.trim()) return;
    
    try {
      setIsLoading(true);
      const response = await fetch(`${API_URL}/api/assistant/create?user_id=${user?.email || 'anonymous'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAssistant)
      });
      const data = await response.json();
      if (data.success) {
        setAssistants([...assistants, data.assistant]);
        setShowCreateModal(false);
        setNewAssistant({ name: '', purpose: 'general', personality: 'helpful', custom_instructions: '' });
        setSelectedAssistant(data.assistant);
      }
    } catch (error) {
      console.error('Failed to create assistant:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const selectAssistant = async (assistant) => {
    setSelectedAssistant(assistant);
    setMessages([]);
    setSessionId(null);
    
    // Fetch chat history
    try {
      const response = await fetch(`${API_URL}/api/assistant/chat/history/${assistant.id}?limit=50`);
      const data = await response.json();
      if (data.success && data.history.length > 0) {
        setMessages(data.history.map(msg => ({
          role: msg.role,
          content: msg.content,
          timestamp: msg.timestamp
        })));
        setSessionId(data.history[0]?.session_id);
      }
    } catch (error) {
      console.error('Failed to fetch chat history:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !selectedAssistant || isSending) return;
    
    const userMessage = inputMessage.trim();
    setInputMessage('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsSending(true);
    
    try {
      const response = await fetch(`${API_URL}/api/assistant/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assistant_id: selectedAssistant.id,
          message: userMessage,
          session_id: sessionId
        })
      });
      const data = await response.json();
      
      if (data.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
        if (!sessionId) setSessionId(data.session_id);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setIsSending(false);
    }
  };

  const deleteAssistant = async (assistantId) => {
    if (!window.confirm('Are you sure you want to delete this assistant?')) return;
    
    try {
      const response = await fetch(`${API_URL}/api/assistant/${assistantId}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (data.success) {
        setAssistants(assistants.filter(a => a.id !== assistantId));
        if (selectedAssistant?.id === assistantId) {
          setSelectedAssistant(null);
          setMessages([]);
        }
      }
    } catch (error) {
      console.error('Failed to delete assistant:', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/" className="text-slate-500 hover:text-slate-700">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-primary">AI Assistant</h1>
                  <p className="text-xs text-slate-500">Your Personal Jarvis</p>
                </div>
              </div>
            </div>
            <Button 
              onClick={() => setShowCreateModal(true)}
              className="rounded-full bg-gradient-to-r from-violet-500 to-purple-600"
              data-testid="create-assistant-btn"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Assistant
            </Button>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Sidebar - Assistant List */}
        <div className="w-80 bg-white border-r border-slate-200 flex flex-col">
          <div className="p-4 border-b border-slate-200">
            <h2 className="font-semibold text-primary">Your Assistants</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {isLoading && assistants.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                Loading...
              </div>
            ) : assistants.length === 0 ? (
              <div className="text-center py-8">
                <Bot className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No assistants yet</p>
                <Button 
                  onClick={() => setShowCreateModal(true)}
                  variant="link" 
                  className="text-violet-600 mt-2"
                >
                  Create your first assistant
                </Button>
              </div>
            ) : (
              assistants.map(assistant => {
                const typeInfo = ASSISTANT_TYPES.find(t => t.id === assistant.purpose) || ASSISTANT_TYPES[0];
                const Icon = typeInfo.icon;
                return (
                  <button
                    key={assistant.id}
                    onClick={() => selectAssistant(assistant)}
                    data-testid={`assistant-${assistant.id}`}
                    className={`w-full p-3 rounded-xl text-left transition-all ${
                      selectedAssistant?.id === assistant.id
                        ? 'bg-violet-50 border-2 border-violet-500'
                        : 'bg-slate-50 border-2 border-transparent hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${typeInfo.color} flex items-center justify-center text-white`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-primary truncate">{assistant.name}</p>
                        <p className="text-xs text-slate-500">{typeInfo.name}</p>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteAssistant(assistant.id); }}
                        className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedAssistant ? (
            <>
              {/* Chat Header */}
              <div className="bg-white border-b border-slate-200 p-4">
                <div className="flex items-center gap-3">
                  {(() => {
                    const typeInfo = ASSISTANT_TYPES.find(t => t.id === selectedAssistant.purpose) || ASSISTANT_TYPES[0];
                    const Icon = typeInfo.icon;
                    return (
                      <>
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${typeInfo.color} flex items-center justify-center text-white`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <h2 className="font-bold text-lg text-primary">{selectedAssistant.name}</h2>
                          <p className="text-sm text-slate-500">{typeInfo.description}</p>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center py-16">
                    <Sparkles className="w-12 h-12 text-violet-300 mx-auto mb-4" />
                    <h3 className="font-semibold text-primary mb-2">Start a conversation</h3>
                    <p className="text-slate-500 text-sm max-w-md mx-auto">
                      Say hello to {selectedAssistant.name}! Ask anything - they're here to help.
                    </p>
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                        msg.role === 'user'
                          ? 'bg-violet-500 text-white'
                          : 'bg-white border border-slate-200 text-slate-700'
                      }`}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </motion.div>
                  ))
                )}
                {isSending && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Thinking...</span>
                      </div>
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="bg-white border-t border-slate-200 p-4">
                <div className="flex items-center gap-3">
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder={`Message ${selectedAssistant.name}...`}
                    className="flex-1 rounded-full border-slate-200"
                    data-testid="chat-input"
                  />
                  <Button
                    onClick={sendMessage}
                    disabled={!inputMessage.trim() || isSending}
                    className="rounded-full w-12 h-12 bg-gradient-to-r from-violet-500 to-purple-600"
                    data-testid="send-message-btn"
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-primary mb-2">Select an Assistant</h2>
                <p className="text-slate-500 mb-4">Choose an assistant from the sidebar or create a new one</p>
                <Button 
                  onClick={() => setShowCreateModal(true)}
                  className="rounded-full bg-gradient-to-r from-violet-500 to-purple-600"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Assistant
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Assistant Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <h2 className="text-2xl font-bold text-primary mb-6">Create New Assistant</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Name your assistant</label>
                    <Input
                      value={newAssistant.name}
                      onChange={(e) => setNewAssistant({...newAssistant, name: e.target.value})}
                      placeholder="e.g., Jarvis, Max, Luna..."
                      className="rounded-lg"
                      data-testid="assistant-name-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">What will it help with?</label>
                    <div className="grid grid-cols-2 gap-2">
                      {ASSISTANT_TYPES.map(type => {
                        const Icon = type.icon;
                        return (
                          <button
                            key={type.id}
                            onClick={() => setNewAssistant({...newAssistant, purpose: type.id})}
                            className={`p-3 rounded-xl border-2 text-left transition-all ${
                              newAssistant.purpose === type.id
                                ? 'border-violet-500 bg-violet-50'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${type.color} flex items-center justify-center text-white mb-2`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <p className="font-medium text-sm text-primary">{type.name}</p>
                            <p className="text-xs text-slate-500">{type.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Personality</label>
                    <div className="flex flex-wrap gap-2">
                      {['helpful', 'professional', 'friendly', 'coach', 'tutor'].map(p => (
                        <button
                          key={p}
                          onClick={() => setNewAssistant({...newAssistant, personality: p})}
                          className={`px-4 py-2 rounded-full text-sm capitalize transition-all ${
                            newAssistant.personality === p
                              ? 'bg-violet-500 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Custom instructions (optional)</label>
                    <textarea
                      value={newAssistant.custom_instructions}
                      onChange={(e) => setNewAssistant({...newAssistant, custom_instructions: e.target.value})}
                      placeholder="Any specific instructions for your assistant..."
                      className="w-full rounded-lg border border-slate-200 p-3 text-sm resize-none h-20"
                    />
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 rounded-full"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={createAssistant}
                    disabled={!newAssistant.name.trim() || isLoading}
                    className="flex-1 rounded-full bg-gradient-to-r from-violet-500 to-purple-600"
                    data-testid="confirm-create-assistant"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Assistant'}
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
