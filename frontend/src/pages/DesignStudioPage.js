import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Palette, Wand2, Download, Trash2, Image, 
  Sparkles, ArrowLeft, Loader2, Grid, List,
  Instagram, Youtube, Globe, FileText, Megaphone, Presentation
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const TEMPLATES = [
  { id: 'social_post', name: 'Social Post', icon: Instagram, color: 'from-pink-500 to-rose-500', size: '1:1' },
  { id: 'story', name: 'Story/Reel', icon: Instagram, color: 'from-purple-500 to-violet-500', size: '9:16' },
  { id: 'banner', name: 'Website Banner', icon: Globe, color: 'from-blue-500 to-cyan-500', size: '16:9' },
  { id: 'logo', name: 'Logo Design', icon: Sparkles, color: 'from-amber-500 to-orange-500', size: '1:1' },
  { id: 'ad', name: 'Advertisement', icon: Megaphone, color: 'from-green-500 to-emerald-500', size: '1:1' },
  { id: 'presentation', name: 'Presentation', icon: Presentation, color: 'from-indigo-500 to-blue-500', size: '16:9' }
];

const STYLES = [
  { id: 'auto', name: 'Auto', description: 'Let AI decide the best style' },
  { id: 'photorealistic', name: 'Photorealistic', description: 'High-quality photography style' },
  { id: 'illustration', name: 'Illustration', description: 'Modern digital art style' },
  { id: '3d', name: '3D Render', description: 'Glossy 3D graphics' },
  { id: 'artistic', name: 'Artistic', description: 'Creative and unique' },
  { id: 'minimal', name: 'Minimal', description: 'Clean and simple' }
];

const SIZES = [
  { id: '1024x1024', name: 'Square', aspect: '1:1', description: 'Instagram, Facebook' },
  { id: '1024x1536', name: 'Portrait', aspect: '2:3', description: 'Stories, TikTok' },
  { id: '1536x1024', name: 'Landscape', aspect: '3:2', description: 'YouTube, Website' }
];

export default function DesignStudioPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('create'); // create, templates, history
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('auto');
  const [selectedSize, setSelectedSize] = useState('1024x1024');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [history, setHistory] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  
  // Template form state
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [templateContent, setTemplateContent] = useState({});

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/api/design/history?user_id=${user?.email || 'anonymous'}&limit=20`);
      const data = await response.json();
      if (data.success) {
        setHistory(data.designs);
      }
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const generateDesign = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setGeneratedImage(null);
    
    try {
      const response = await fetch(`${API_URL}/api/design/generate?user_id=${user?.email || 'anonymous'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt,
          style: selectedStyle,
          size: selectedSize
        })
      });
      const data = await response.json();
      
      if (data.success) {
        setGeneratedImage(data);
        fetchHistory();
      } else {
        alert('Failed to generate image: ' + (data.detail || 'Unknown error'));
      }
    } catch (error) {
      console.error('Failed to generate:', error);
      alert('Failed to generate image. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateFromTemplate = async () => {
    if (!selectedTemplate) return;
    
    setIsGenerating(true);
    setGeneratedImage(null);
    
    try {
      const response = await fetch(`${API_URL}/api/design/template?user_id=${user?.email || 'anonymous'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_type: selectedTemplate,
          content: templateContent
        })
      });
      const data = await response.json();
      
      if (data.success) {
        setGeneratedImage(data);
        fetchHistory();
        setActiveTab('create');
      } else {
        alert('Failed to generate: ' + (data.detail || 'Unknown error'));
      }
    } catch (error) {
      console.error('Failed to generate from template:', error);
      alert('Failed to generate. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteDesign = async (designId) => {
    if (!window.confirm('Delete this design?')) return;
    
    try {
      await fetch(`${API_URL}/api/design/${designId}`, { method: 'DELETE' });
      setHistory(history.filter(d => d.id !== designId));
    } catch (error) {
      console.error('Failed to delete:', error);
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
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center">
                  <Palette className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-primary">AI Design Studio</h1>
                  <p className="text-xs text-slate-500">Create stunning visuals with AI</p>
                </div>
              </div>
            </div>
            
            {/* Tabs */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full">
              {[
                { id: 'create', label: 'Create' },
                { id: 'templates', label: 'Templates' },
                { id: 'history', label: 'History' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {/* Create Tab */}
          {activeTab === 'create' && (
            <motion.div
              key="create"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid lg:grid-cols-2 gap-8"
            >
              {/* Left - Input */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                  <h2 className="font-bold text-lg text-primary mb-4">Describe your design</h2>
                  <Textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="A modern tech startup logo with abstract geometric shapes in purple and blue gradient..."
                    className="min-h-32 resize-none rounded-xl"
                    data-testid="design-prompt"
                  />
                  
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Style</label>
                    <div className="flex flex-wrap gap-2">
                      {STYLES.map(style => (
                        <button
                          key={style.id}
                          onClick={() => setSelectedStyle(style.id)}
                          className={`px-3 py-2 rounded-lg text-sm transition-all ${
                            selectedStyle === style.id
                              ? 'bg-violet-500 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {style.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Size</label>
                    <div className="grid grid-cols-3 gap-2">
                      {SIZES.map(size => (
                        <button
                          key={size.id}
                          onClick={() => setSelectedSize(size.id)}
                          className={`p-3 rounded-xl text-center transition-all border-2 ${
                            selectedSize === size.id
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <p className="font-medium text-sm text-primary">{size.name}</p>
                          <p className="text-xs text-slate-500">{size.aspect}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <Button
                    onClick={generateDesign}
                    disabled={!prompt.trim() || isGenerating}
                    className="w-full mt-6 rounded-full py-6 bg-gradient-to-r from-pink-500 to-rose-500 text-lg font-semibold"
                    data-testid="generate-design-btn"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-5 h-5 mr-2" />
                        Generate Design
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Right - Preview */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 min-h-[500px] flex items-center justify-center">
                {isGenerating ? (
                  <div className="text-center">
                    <Loader2 className="w-12 h-12 text-violet-500 animate-spin mx-auto mb-4" />
                    <p className="text-slate-600">Creating your design...</p>
                    <p className="text-sm text-slate-400">This may take a moment</p>
                  </div>
                ) : generatedImage ? (
                  <div className="w-full">
                    <img
                      src={generatedImage.image_url}
                      alt="Generated design"
                      className="w-full rounded-xl shadow-lg"
                      data-testid="generated-image"
                    />
                    <div className="flex gap-3 mt-4">
                      <a
                        href={generatedImage.image_url}
                        download={`design-${generatedImage.design_id}.png`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1"
                      >
                        <Button variant="outline" className="w-full rounded-full">
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                      </a>
                      <Button
                        onClick={() => setGeneratedImage(null)}
                        variant="outline"
                        className="rounded-full"
                      >
                        Create Another
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <Image className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500">Your design will appear here</p>
                    <p className="text-sm text-slate-400 mt-1">Describe what you want to create</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Templates Tab */}
          {activeTab === 'templates' && (
            <motion.div
              key="templates"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {TEMPLATES.map(template => {
                  const Icon = template.icon;
                  return (
                    <button
                      key={template.id}
                      onClick={() => {
                        setSelectedTemplate(template.id);
                        setTemplateContent({});
                      }}
                      className={`p-6 rounded-2xl text-left transition-all border-2 ${
                        selectedTemplate === template.id
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center text-white mb-3`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="font-bold text-primary">{template.name}</h3>
                      <p className="text-sm text-slate-500">Aspect ratio: {template.size}</p>
                    </button>
                  );
                })}
              </div>

              {selectedTemplate && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                  <h3 className="font-bold text-lg text-primary mb-4">
                    {TEMPLATES.find(t => t.id === selectedTemplate)?.name} Details
                  </h3>
                  
                  <div className="space-y-4">
                    {selectedTemplate === 'logo' && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Brand Name</label>
                          <Input
                            value={templateContent.brand_name || ''}
                            onChange={(e) => setTemplateContent({...templateContent, brand_name: e.target.value})}
                            placeholder="Your brand name"
                            className="rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Industry</label>
                          <Input
                            value={templateContent.industry || ''}
                            onChange={(e) => setTemplateContent({...templateContent, industry: e.target.value})}
                            placeholder="e.g., Technology, Fashion, Food..."
                            className="rounded-lg"
                          />
                        </div>
                      </>
                    )}
                    
                    {(selectedTemplate === 'social_post' || selectedTemplate === 'banner' || selectedTemplate === 'ad') && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Headline</label>
                        <Input
                          value={templateContent.headline || ''}
                          onChange={(e) => setTemplateContent({...templateContent, headline: e.target.value})}
                          placeholder="Your main message"
                          className="rounded-lg"
                        />
                      </div>
                    )}
                    
                    {selectedTemplate === 'ad' && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Product/Service</label>
                        <Input
                          value={templateContent.product || ''}
                          onChange={(e) => setTemplateContent({...templateContent, product: e.target.value})}
                          placeholder="What are you advertising?"
                          className="rounded-lg"
                        />
                      </div>
                    )}
                    
                    {(selectedTemplate === 'story' || selectedTemplate === 'presentation') && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Theme</label>
                        <Input
                          value={templateContent.theme || ''}
                          onChange={(e) => setTemplateContent({...templateContent, theme: e.target.value})}
                          placeholder="What's the theme?"
                          className="rounded-lg"
                        />
                      </div>
                    )}
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Style Preference</label>
                      <Input
                        value={templateContent.style || ''}
                        onChange={(e) => setTemplateContent({...templateContent, style: e.target.value})}
                        placeholder="e.g., modern, professional, playful..."
                        className="rounded-lg"
                      />
                    </div>
                  </div>
                  
                  <Button
                    onClick={generateFromTemplate}
                    disabled={isGenerating}
                    className="w-full mt-6 rounded-full py-6 bg-gradient-to-r from-pink-500 to-rose-500"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-5 h-5 mr-2" />
                        Generate from Template
                      </>
                    )}
                  </Button>
                </div>
              )}
            </motion.div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-xl text-primary">Your Designs</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-violet-100 text-violet-600' : 'text-slate-400'}`}
                  >
                    <Grid className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-violet-100 text-violet-600' : 'text-slate-400'}`}
                  >
                    <List className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {history.length === 0 ? (
                <div className="text-center py-16">
                  <Image className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">No designs yet</p>
                  <Button
                    onClick={() => setActiveTab('create')}
                    variant="link"
                    className="text-violet-600 mt-2"
                  >
                    Create your first design
                  </Button>
                </div>
              ) : (
                <div className={viewMode === 'grid' ? 'grid md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-4'}>
                  {history.map(design => (
                    <div
                      key={design.id}
                      className="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-200 group"
                    >
                      <div className="aspect-square relative">
                        <img
                          src={design.image_url}
                          alt={design.prompt}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <a
                            href={design.image_url}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-white rounded-lg text-slate-700 hover:bg-slate-100"
                          >
                            <Download className="w-5 h-5" />
                          </a>
                          <button
                            onClick={() => deleteDesign(design.id)}
                            className="p-2 bg-white rounded-lg text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                      <div className="p-3">
                        <p className="text-sm text-slate-600 line-clamp-2">{design.prompt}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {new Date(design.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
