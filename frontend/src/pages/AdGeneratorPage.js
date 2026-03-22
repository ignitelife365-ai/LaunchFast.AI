import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Sparkles, Zap, TrendingUp, Target, Image, Video, FileText,
  BarChart3, Layers, RefreshCw, Download, Copy, Check,
  Facebook, Instagram, Youtube, ArrowRight, Wand2, Rocket
} from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const PLATFORMS = [
  { id: 'meta', name: 'Meta (Facebook/Instagram)', icon: <Facebook className="w-5 h-5" /> },
  { id: 'google', name: 'Google Ads', icon: <Target className="w-5 h-5" /> },
  { id: 'tiktok', name: 'TikTok', icon: <Video className="w-5 h-5" /> },
  { id: 'youtube', name: 'YouTube', icon: <Youtube className="w-5 h-5" /> },
  { id: 'linkedin', name: 'LinkedIn', icon: <Layers className="w-5 h-5" /> },
];

const AD_TYPES = [
  { id: 'image', name: 'Static Image Ad', icon: <Image className="w-5 h-5" /> },
  { id: 'carousel', name: 'Carousel Ad', icon: <Layers className="w-5 h-5" /> },
  { id: 'video_script', name: 'Video Script', icon: <Video className="w-5 h-5" /> },
  { id: 'copy_only', name: 'Ad Copy Only', icon: <FileText className="w-5 h-5" /> },
];

const INDUSTRIES = [
  'E-commerce / Retail',
  'SaaS / Technology',
  'Finance / Fintech',
  'Healthcare',
  'Education',
  'Real Estate',
  'Travel / Hospitality',
  'Food & Beverage',
  'Fashion / Beauty',
  'Fitness / Wellness',
  'B2B Services',
  'Entertainment',
  'Other'
];

export default function AdGeneratorPage() {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [generatedAds, setGeneratedAds] = useState([]);
  const [copied, setCopied] = useState(null);
  
  const [formData, setFormData] = useState({
    brand_name: '',
    product_service: '',
    target_audience: '',
    unique_selling_points: '',
    tone: 'professional',
    platform: 'meta',
    ad_type: 'copy_only',
    industry: '',
    call_to_action: '',
    budget_context: '',
    num_variations: 3
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleGenerate = async () => {
    if (!formData.brand_name || !formData.product_service) {
      toast.error('Please fill in brand name and product/service');
      return;
    }

    if (!user) {
      toast.error('Please login to generate ads');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `${API_URL}/ads/generate`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setGeneratedAds(response.data.ads || []);
      toast.success(`Generated ${response.data.ads?.length || 0} ad variations!`);
    } catch (error) {
      toast.error('Failed to generate ads. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopied(index);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navigation */}
      <nav className="border-b border-slate-100 backdrop-blur-xl bg-white/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="text-2xl font-heading font-bold text-primary">
              LaunchFast AI
            </Link>
            <div className="flex items-center gap-4">
              {user ? (
                <Link to="/dashboard">
                  <Button className="rounded-full px-6">Dashboard</Button>
                </Link>
              ) : (
                <Link to="/register">
                  <Button className="rounded-full px-6 bg-accent text-white">
                    Get Started
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-12 bg-gradient-to-b from-violet-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4 bg-violet-100 text-violet-700 px-4 py-2">
                <Wand2 className="w-4 h-4 mr-2 inline" />
                AI-Powered Ad Creation
              </Badge>
              <h1 className="text-4xl md:text-5xl font-heading font-bold text-primary mb-4">
                Generate High-Converting Ads
                <span className="text-violet-600"> in Seconds</span>
              </h1>
              <p className="text-lg text-slate-600 mb-6">
                Create professional ad copy, scripts, and creative concepts for Meta, Google, TikTok, and more.
                Powered by AI trained on millions of successful campaigns.
              </p>
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>Multi-platform</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>10+ Variations</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>A/B Ready</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <img 
                src="https://static.prod-images.emergentagent.com/jobs/50f38844-8524-433b-96f3-2cf03c386e41/images/e88db706111de451e0082773e9c229b3364e2da2e612523f5e6cf10b39531d2c.png" 
                alt="AI Generated Ad Examples" 
                className="rounded-2xl shadow-xl"
              />
              <div className="absolute -bottom-4 -right-4 bg-white rounded-xl shadow-lg p-4 z-20">
                <p className="text-xl font-bold text-violet-600">5x ROAS</p>
                <p className="text-xs text-slate-500">Avg. improvement</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <Card className="p-6">
            <h2 className="text-xl font-heading font-bold text-primary mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-500" />
              Campaign Details
            </h2>

            <div className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Brand Name *</Label>
                  <Input
                    value={formData.brand_name}
                    onChange={(e) => handleInputChange('brand_name', e.target.value)}
                    placeholder="e.g., LaunchFast AI"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Industry</Label>
                  <Select value={formData.industry} onValueChange={(v) => handleInputChange('industry', v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select industry" />
                    </SelectTrigger>
                    <SelectContent>
                      {INDUSTRIES.map(ind => (
                        <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Product/Service *</Label>
                <Textarea
                  value={formData.product_service}
                  onChange={(e) => handleInputChange('product_service', e.target.value)}
                  placeholder="Describe what you're selling..."
                  className="mt-1"
                  rows={2}
                />
              </div>

              <div>
                <Label>Target Audience</Label>
                <Input
                  value={formData.target_audience}
                  onChange={(e) => handleInputChange('target_audience', e.target.value)}
                  placeholder="e.g., Small business owners, 25-45, interested in automation"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Unique Selling Points</Label>
                <Textarea
                  value={formData.unique_selling_points}
                  onChange={(e) => handleInputChange('unique_selling_points', e.target.value)}
                  placeholder="What makes your product special? Key benefits..."
                  className="mt-1"
                  rows={2}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Platform</Label>
                  <Select value={formData.platform} onValueChange={(v) => handleInputChange('platform', v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PLATFORMS.map(p => (
                        <SelectItem key={p.id} value={p.id}>
                          <div className="flex items-center gap-2">
                            {p.icon}
                            {p.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Ad Type</Label>
                  <Select value={formData.ad_type} onValueChange={(v) => handleInputChange('ad_type', v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AD_TYPES.map(t => (
                        <SelectItem key={t.id} value={t.id}>
                          <div className="flex items-center gap-2">
                            {t.icon}
                            {t.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Tone</Label>
                  <Select value={formData.tone} onValueChange={(v) => handleInputChange('tone', v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="casual">Casual & Friendly</SelectItem>
                      <SelectItem value="urgent">Urgent & Action-Oriented</SelectItem>
                      <SelectItem value="luxury">Premium & Luxury</SelectItem>
                      <SelectItem value="playful">Playful & Fun</SelectItem>
                      <SelectItem value="educational">Educational</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Call to Action</Label>
                  <Input
                    value={formData.call_to_action}
                    onChange={(e) => handleInputChange('call_to_action', e.target.value)}
                    placeholder="e.g., Start Free Trial, Shop Now"
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label>Number of Variations</Label>
                <Select value={formData.num_variations.toString()} onValueChange={(v) => handleInputChange('num_variations', parseInt(v))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 variation</SelectItem>
                    <SelectItem value="3">3 variations</SelectItem>
                    <SelectItem value="5">5 variations</SelectItem>
                    <SelectItem value="10">10 variations</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full rounded-full py-6 text-lg font-bold bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:opacity-90 shadow-lg"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5 mr-2" />
                    Generate Ads
                  </>
                )}
              </Button>
            </div>
          </Card>

          {/* Generated Results */}
          <div className="space-y-4">
            <h2 className="text-xl font-heading font-bold text-primary flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Generated Ads ({generatedAds.length})
            </h2>

            {generatedAds.length === 0 ? (
              <Card className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-violet-100 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-violet-500" />
                </div>
                <h3 className="text-lg font-semibold text-primary mb-2">No ads generated yet</h3>
                <p className="text-slate-600 text-sm">
                  Fill in your campaign details and click "Generate Ads" to create high-converting ad variations.
                </p>
              </Card>
            ) : (
              <div className="space-y-4 max-h-[700px] overflow-y-auto">
                {generatedAds.map((ad, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <Badge variant="outline" className="text-xs">
                          Variation {index + 1}
                        </Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyToClipboard(ad.full_text || ad.headline + '\n' + ad.body, index)}
                        >
                          {copied === index ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </Button>
                      </div>
                      
                      {ad.headline && (
                        <div className="mb-3">
                          <p className="text-xs text-slate-500 mb-1">Headline</p>
                          <p className="font-semibold text-primary">{ad.headline}</p>
                        </div>
                      )}
                      
                      {ad.body && (
                        <div className="mb-3">
                          <p className="text-xs text-slate-500 mb-1">Body Copy</p>
                          <p className="text-slate-700 text-sm whitespace-pre-wrap">{ad.body}</p>
                        </div>
                      )}
                      
                      {ad.cta && (
                        <div className="mb-3">
                          <p className="text-xs text-slate-500 mb-1">Call to Action</p>
                          <Badge className="bg-violet-100 text-violet-700">{ad.cta}</Badge>
                        </div>
                      )}

                      {ad.visual_suggestion && (
                        <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                          <p className="text-xs text-slate-500 mb-1">Visual Suggestion</p>
                          <p className="text-sm text-slate-600">{ad.visual_suggestion}</p>
                        </div>
                      )}
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-heading font-bold text-primary mb-4">
              Why Our AI Ad Generator?
            </h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { icon: <Zap className="w-6 h-6" />, title: '10x Faster', desc: 'Generate 100 variations in minutes, not days' },
              { icon: <TrendingUp className="w-6 h-6" />, title: 'Data-Driven', desc: 'Trained on millions of high-performing ads' },
              { icon: <Target className="w-6 h-6" />, title: 'Multi-Platform', desc: 'Optimized for Meta, Google, TikTok & more' },
              { icon: <BarChart3 className="w-6 h-6" />, title: 'A/B Ready', desc: 'Test multiple variations to find winners' },
            ].map((feature, idx) => (
              <Card key={idx} className="p-6 text-center">
                <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center text-violet-600 mx-auto mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-primary mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-600">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-violet-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-heading font-bold text-white mb-4">
            Ready to Scale Your Ad Campaigns?
          </h2>
          <p className="text-lg text-violet-200 mb-8">
            Join brands generating 5x ROAS with AI-powered advertising.
          </p>
          <Link to="/checkout">
            <Button size="lg" className="rounded-full px-8 py-6 text-lg bg-white text-violet-600 hover:bg-violet-50 shadow-lg font-bold">
              Start Free Trial
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
