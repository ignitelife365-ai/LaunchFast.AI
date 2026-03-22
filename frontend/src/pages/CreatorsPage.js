import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Youtube, Instagram, Music2, Sparkles, Wand2, MessageSquare, 
  Calendar, TrendingUp, FileText, Image, Video, Mic, 
  ArrowRight, Check, Star, Zap, Clock, Users
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function CreatorsPage() {
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [verifying, setVerifying] = useState(false);

  const platforms = [
    {
      name: 'YouTube',
      icon: <Youtube className="w-8 h-8" />,
      color: 'bg-red-500',
      features: [
        'Script & outline generation',
        'Title & thumbnail ideas',
        'SEO-optimized descriptions',
        'Comment response assistant',
        'Analytics insights'
      ]
    },
    {
      name: 'TikTok',
      icon: <Music2 className="w-8 h-8" />,
      color: 'bg-black',
      features: [
        'Trending sound suggestions',
        'Hook & caption writer',
        'Hashtag optimizer',
        'Content calendar planner',
        'Viral format templates'
      ]
    },
    {
      name: 'Instagram',
      icon: <Instagram className="w-8 h-8" />,
      color: 'bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400',
      features: [
        'Carousel content planner',
        'Reel script generator',
        'Story engagement ideas',
        'Bio & caption optimizer',
        'DM response templates'
      ]
    }
  ];

  const tools = [
    {
      icon: <Wand2 className="w-6 h-6" />,
      title: 'AI Content Generator',
      description: 'Generate scripts, captions, and ideas in seconds'
    },
    {
      icon: <Calendar className="w-6 h-6" />,
      title: 'Smart Scheduler',
      description: 'Plan your content calendar with AI recommendations'
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'Trend Analyzer',
      description: 'Stay ahead with real-time trend insights'
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: 'Engagement Assistant',
      description: 'Auto-generate replies and boost engagement'
    },
    {
      icon: <Image className="w-6 h-6" />,
      title: 'Visual Ideas',
      description: 'Get thumbnail and visual content suggestions'
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: 'SEO Optimizer',
      description: 'Maximize discoverability across platforms'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah K.',
      handle: '@sarahcreates',
      followers: '2.4M',
      platform: 'YouTube',
      quote: 'Cut my scripting time by 80%. Now I can focus on what I love - creating!'
    },
    {
      name: 'Marcus J.',
      handle: '@marcusvibes',
      followers: '890K',
      platform: 'TikTok',
      quote: 'My engagement doubled in 2 months. The AI knows what works.'
    },
    {
      name: 'Emma L.',
      handle: '@emmaliving',
      followers: '1.2M',
      platform: 'Instagram',
      quote: 'Finally, a tool that understands creator workflow. Game changer!'
    }
  ];

  const handleStudentVerify = async () => {
    if (!email.endsWith('.edu')) {
      toast.error('Please enter a valid .edu email address');
      return;
    }
    
    setVerifying(true);
    // Simulate verification
    await new Promise(resolve => setTimeout(resolve, 1500));
    toast.success('Student discount applied! You will get 50% off at checkout.');
    setVerifying(false);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-slate-100 backdrop-blur-xl bg-white/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="text-2xl font-heading font-bold text-primary">
              LaunchFast AI
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/#pricing">
                <Button variant="ghost" className="rounded-full">Pricing</Button>
              </Link>
              {user ? (
                <Link to="/dashboard">
                  <Button className="rounded-full px-6">Dashboard</Button>
                </Link>
              ) : (
                <Link to="/register">
                  <Button className="rounded-full px-6 bg-gradient-to-r from-pink-500 to-violet-600 text-white">
                    Start Creating
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-b from-violet-50 to-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="mb-6 bg-violet-100 text-violet-700 px-4 py-2">
                <Sparkles className="w-4 h-4 mr-2 inline" />
                Built for Content Creators
              </Badge>
              
              <h1 className="text-4xl md:text-6xl font-heading font-bold tracking-tight leading-[1.1] text-primary mb-6">
                Create More.
                <span className="block bg-gradient-to-r from-pink-500 via-violet-500 to-indigo-500 bg-clip-text text-transparent">
                  Stress Less.
                </span>
              </h1>
              
              <p className="text-lg leading-relaxed text-slate-600 mb-8 max-w-xl">
                AI-powered tools designed specifically for YouTube, TikTok, and Instagram creators. 
                Generate scripts, captions, and ideas 10x faster.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Link to="/register">
                  <Button size="lg" className="rounded-full px-8 py-6 text-lg bg-gradient-to-r from-pink-500 to-violet-600 text-white hover:opacity-90 shadow-lg shadow-violet-200 transition-all active:scale-95 font-bold">
                    Start Free Trial
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/simulator">
                  <Button size="lg" variant="outline" className="rounded-full px-8 py-6 text-lg border-violet-200 hover:bg-violet-50 transition-all active:scale-95 font-medium">
                    Try Demo
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-8 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>Cancel anytime</span>
                </div>
              </div>
            </motion.div>

            {/* Hero Image */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <img 
                src="https://static.prod-images.emergentagent.com/jobs/50f38844-8524-433b-96f3-2cf03c386e41/images/54541065896bb1f75f8c349a69570e6971273585e7522cd4832773f708d467c4.png" 
                alt="Content Creator Workspace" 
                className="rounded-2xl shadow-2xl"
              />
              {/* Floating stats */}
              <div className="absolute -bottom-4 -left-4 bg-white rounded-xl shadow-lg p-4 z-20">
                <p className="text-2xl font-bold text-violet-600">10x</p>
                <p className="text-xs text-slate-500">Faster Content</p>
              </div>
              <div className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg p-4 z-20">
                <p className="text-2xl font-bold text-pink-600">50K+</p>
                <p className="text-xs text-slate-500">Creators</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Platform-Specific Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-4">
              Tools for Every Platform
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Specialized AI assistants that understand each platform's unique requirements
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {platforms.map((platform, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="p-8 h-full hover:shadow-lg transition-all duration-300 border-2 hover:border-violet-200">
                  <div className={`w-16 h-16 rounded-2xl ${platform.color} flex items-center justify-center text-white mb-6`}>
                    {platform.icon}
                  </div>
                  <h3 className="text-2xl font-heading font-bold text-primary mb-4">
                    {platform.name}
                  </h3>
                  <ul className="space-y-3">
                    {platform.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-violet-500 mt-0.5 flex-shrink-0" />
                        <span className="text-slate-600">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* All-in-One Tools */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-4">
              Everything You Need in One Place
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Stop juggling multiple tools. Get all your creator essentials powered by AI.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {tools.map((tool, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center text-violet-600 mb-4">
                  {tool.icon}
                </div>
                <h3 className="text-lg font-semibold text-primary mb-2">{tool.title}</h3>
                <p className="text-sm text-slate-600">{tool.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Student Discount Section */}
      <section className="py-20 bg-gradient-to-r from-emerald-500 to-teal-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Badge className="mb-6 bg-white/20 text-white px-4 py-2">
              <Star className="w-4 h-4 mr-2 inline" />
              Student Exclusive
            </Badge>
            
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
              50% Off for Students
            </h2>
            <p className="text-lg text-emerald-100 mb-8 max-w-xl mx-auto">
              Learning to create? We have got your back. Verify your .edu email and get 50% off any plan.
            </p>

            <div className="max-w-md mx-auto">
              <div className="flex gap-3">
                <Input
                  type="email"
                  placeholder="your.name@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/90 border-0 rounded-full px-6"
                  data-testid="student-email-input"
                />
                <Button
                  onClick={handleStudentVerify}
                  disabled={verifying}
                  className="rounded-full px-6 bg-white text-emerald-600 hover:bg-emerald-50 font-semibold"
                  data-testid="verify-student-btn"
                >
                  {verifying ? 'Verifying...' : 'Verify'}
                </Button>
              </div>
              <p className="text-xs text-emerald-200 mt-3">
                Discount applies automatically at checkout after verification
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-4">
              Loved by Creators Worldwide
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="p-6 h-full">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-400 to-pink-400 flex items-center justify-center text-white font-bold">
                      {testimonial.name[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-primary">{testimonial.name}</p>
                      <p className="text-sm text-slate-500">{testimonial.handle}</p>
                    </div>
                  </div>
                  <p className="text-slate-600 mb-4 italic">"{testimonial.quote}"</p>
                  <div className="flex items-center justify-between text-sm">
                    <Badge variant="outline">{testimonial.platform}</Badge>
                    <span className="text-slate-500">{testimonial.followers} followers</span>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing CTA */}
      <section className="py-20 bg-gradient-to-r from-violet-600 to-indigo-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
              Ready to 10x Your Content?
            </h2>
            <p className="text-lg text-violet-200 mb-8">
              Join thousands of creators using AI to work smarter, not harder.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="lg" className="rounded-full px-8 py-6 text-lg bg-white text-violet-600 hover:bg-violet-50 shadow-lg transition-all active:scale-95 font-bold">
                  Start Free - $29/month after trial
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
            
            <p className="text-sm text-violet-300 mt-4">
              14-day free trial. No credit card required. Students get 50% off.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-slate-500">
            © 2026 LaunchFast AI. Built for creators who want to create more.
          </p>
        </div>
      </footer>
    </div>
  );
}
