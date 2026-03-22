import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { ArrowLeft, Sparkles, Save } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function BuilderPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Form data
  const [businessType, setBusinessType] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [keyFeatures, setKeyFeatures] = useState('');
  const [tone, setTone] = useState('professional');
  
  // Generated content
  const [generatedContent, setGeneratedContent] = useState(null);
  const [pageTitle, setPageTitle] = useState('');

  const handleGenerate = async () => {
    if (!businessType || !targetAudience || !keyFeatures) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `${API_URL}/generate/landing-page`,
        {
          business_type: businessType,
          target_audience: targetAudience,
          key_features: keyFeatures.split(',').map(f => f.trim()),
          tone: tone
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setGeneratedContent(response.data.content);
      setPageTitle(`${businessType} Landing Page`);
      setStep(2);
      toast.success('Landing page generated!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate page');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!pageTitle) {
      toast.error('Please enter a page title');
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${API_URL}/pages`,
        {
          title: pageTitle,
          content: generatedContent,
          published: false
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success('Page saved!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save page');
    } finally {
      setLoading(false);
    }
  };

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
              <h1 className="text-xl font-heading font-bold text-primary">Landing Page Builder</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {step === 1 && (
          <Card className="p-8" data-testid="builder-form">
            <div className="mb-8">
              <h2 className="text-3xl font-heading font-bold text-primary mb-2">
                Tell Us About Your Business
              </h2>
              <p className="text-slate-600">AI will generate a professional landing page for you</p>
            </div>

            <div className="space-y-6">
              <div>
                <Label htmlFor="businessType" className="text-sm font-medium text-slate-700 mb-2 block">
                  What type of business are you launching?
                </Label>
                <Input
                  id="businessType"
                  data-testid="business-type-input"
                  placeholder="e.g., SaaS productivity tool, E-commerce store, Consulting service"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="h-12 rounded-lg"
                />
              </div>

              <div>
                <Label htmlFor="targetAudience" className="text-sm font-medium text-slate-700 mb-2 block">
                  Who is your target audience?
                </Label>
                <Input
                  id="targetAudience"
                  data-testid="target-audience-input"
                  placeholder="e.g., Small business owners, Freelancers, Students"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="h-12 rounded-lg"
                />
              </div>

              <div>
                <Label htmlFor="keyFeatures" className="text-sm font-medium text-slate-700 mb-2 block">
                  Key features (comma-separated)
                </Label>
                <Textarea
                  id="keyFeatures"
                  data-testid="key-features-input"
                  placeholder="e.g., Easy to use, Fast results, Affordable pricing"
                  value={keyFeatures}
                  onChange={(e) => setKeyFeatures(e.target.value)}
                  className="min-h-24 rounded-lg"
                />
              </div>

              <div>
                <Label htmlFor="tone" className="text-sm font-medium text-slate-700 mb-2 block">
                  Tone of voice
                </Label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger className="h-12 rounded-lg" data-testid="tone-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="friendly">Friendly</SelectItem>
                    <SelectItem value="bold">Bold</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={loading}
                data-testid="generate-button"
                className="w-full h-12 rounded-full bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90 font-bold shadow-lg shadow-accent/25"
              >
                {loading ? (
                  'Generating...'
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate Landing Page with AI
                  </>
                )}
              </Button>
            </div>
          </Card>
        )}

        {step === 2 && generatedContent && (
          <div className="space-y-6">
            <Card className="p-8" data-testid="preview-card">
              <div className="mb-8">
                <Label htmlFor="pageTitle" className="text-sm font-medium text-slate-700 mb-2 block">
                  Page Title
                </Label>
                <Input
                  id="pageTitle"
                  data-testid="page-title-input"
                  value={pageTitle}
                  onChange={(e) => setPageTitle(e.target.value)}
                  className="h-12 rounded-lg"
                />
              </div>

              <div className="border-t border-slate-100 pt-8">
                <h3 className="text-2xl font-heading font-bold text-primary mb-6">Preview</h3>
                
                <div className="space-y-8">
                  <div>
                    <h4 className="text-4xl font-heading font-bold text-primary mb-3">
                      {generatedContent.hero_headline}
                    </h4>
                    <p className="text-xl text-slate-600 mb-4">
                      {generatedContent.hero_subheadline}
                    </p>
                    <Button className="rounded-full px-8">
                      {generatedContent.cta_text}
                    </Button>
                  </div>

                  <div>
                    <h5 className="text-2xl font-heading font-bold text-primary mb-4">Features</h5>
                    <div className="grid md:grid-cols-3 gap-6">
                      {generatedContent.features?.map((feature, idx) => (
                        <div key={idx} className="p-4 bg-slate-50 rounded-xl">
                          <h6 className="font-semibold text-primary mb-2">{feature.title}</h6>
                          <p className="text-sm text-slate-600">{feature.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="text-2xl font-heading font-bold text-primary mb-4">Benefits</h5>
                    <ul className="space-y-2">
                      {generatedContent.benefits?.map((benefit, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-slate-600">
                          <span className="w-2 h-2 bg-accent rounded-full"></span>
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </Card>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                data-testid="edit-button"
                className="flex-1 h-12 rounded-full"
              >
                Edit Details
              </Button>
              <Button
                onClick={handleSave}
                disabled={loading}
                data-testid="save-button"
                className="flex-1 h-12 rounded-full bg-primary text-primary-foreground hover:bg-primary-hover font-semibold shadow-lg shadow-primary/20"
              >
                <Save className="w-5 h-5 mr-2" />
                {loading ? 'Saving...' : 'Save Page'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}