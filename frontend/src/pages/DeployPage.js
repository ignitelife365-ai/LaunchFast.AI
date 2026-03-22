import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Smartphone, Monitor, Globe, Code, Users, Building2, 
  Download, Copy, Check, ArrowRight, Zap, Shield, 
  Cloud, Server, Key, BookOpen, ExternalLink
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function DeployPage() {
  const { user } = useAuth();
  const [copiedCode, setCopiedCode] = useState(false);

  const deploymentOptions = [
    {
      id: 'web-widget',
      icon: <Globe className="w-8 h-8" />,
      title: 'Web Widget',
      description: 'Embed your AI assistant on any website',
      availability: 'All Plans',
      color: 'bg-blue-500'
    },
    {
      id: 'api',
      icon: <Code className="w-8 h-8" />,
      title: 'API Access',
      description: 'Full REST API for custom integrations',
      availability: 'Business+',
      color: 'bg-purple-500'
    },
    {
      id: 'mobile',
      icon: <Smartphone className="w-8 h-8" />,
      title: 'Mobile App',
      description: 'iOS & Android apps for on-the-go access',
      availability: 'All Plans',
      color: 'bg-green-500'
    },
    {
      id: 'desktop',
      icon: <Monitor className="w-8 h-8" />,
      title: 'Desktop App',
      description: 'Native Windows & Mac applications',
      availability: 'Creator+',
      color: 'bg-orange-500'
    },
    {
      id: 'team',
      icon: <Users className="w-8 h-8" />,
      title: 'Team Access',
      description: 'Multi-user collaboration with roles',
      availability: 'Business+',
      color: 'bg-pink-500'
    },
    {
      id: 'enterprise',
      icon: <Building2 className="w-8 h-8" />,
      title: 'Enterprise Deploy',
      description: 'On-premise or private cloud deployment',
      availability: 'Enterprise',
      color: 'bg-slate-700'
    }
  ];

  const embedCode = `<!-- LaunchFast AI Widget -->
<script src="https://cdn.launchfast.ai/widget.js"></script>
<script>
  LaunchFastAI.init({
    agentId: 'YOUR_AGENT_ID',
    apiKey: 'YOUR_API_KEY',
    theme: 'light', // or 'dark'
    position: 'bottom-right'
  });
</script>`;

  const apiExample = `// Initialize the client
import { LaunchFastAI } from '@launchfast/sdk';

const client = new LaunchFastAI({
  apiKey: process.env.LAUNCHFAST_API_KEY
});

// Send a message to your AI agent
const response = await client.chat({
  agentId: 'your-agent-id',
  message: 'Hello, I need help with...',
  sessionId: 'user-session-123'
});

console.log(response.message);`;

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedCode(false), 2000);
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
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <Badge className="mb-6 bg-accent/10 text-accent px-4 py-2">
              <Zap className="w-4 h-4 mr-2 inline" />
              Deploy Anywhere
            </Badge>
            
            <h1 className="text-4xl md:text-5xl font-heading font-bold tracking-tight text-primary mb-6">
              Your AI Assistant,
              <span className="block text-accent">Everywhere You Need It</span>
            </h1>
            
            <p className="text-lg text-slate-600 mb-8">
              Deploy your AI assistant across web, mobile, desktop, and API. 
              Perfect for individuals, teams, and enterprises.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Deployment Options Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {deploymentOptions.map((option, index) => (
              <motion.div
                key={option.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="p-6 h-full hover:shadow-lg transition-all cursor-pointer border-2 hover:border-accent/30">
                  <div className={`w-14 h-14 rounded-xl ${option.color} flex items-center justify-center text-white mb-4`}>
                    {option.icon}
                  </div>
                  <h3 className="text-xl font-heading font-bold text-primary mb-2">
                    {option.title}
                  </h3>
                  <p className="text-slate-600 text-sm mb-4">{option.description}</p>
                  <Badge variant="outline" className="text-xs">
                    {option.availability}
                  </Badge>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Detailed Tabs */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Tabs defaultValue="web" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-8">
              <TabsTrigger value="web">Web Embed</TabsTrigger>
              <TabsTrigger value="mobile">Mobile</TabsTrigger>
              <TabsTrigger value="desktop">Desktop</TabsTrigger>
              <TabsTrigger value="api">API</TabsTrigger>
            </TabsList>

            {/* Web Embed Tab */}
            <TabsContent value="web">
              <Card className="p-8">
                <div className="flex items-start gap-6 mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600">
                    <Globe className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-heading font-bold text-primary mb-2">
                      Website Widget
                    </h3>
                    <p className="text-slate-600">
                      Add your AI assistant to any website with a simple code snippet. 
                      Works with WordPress, Shopify, Wix, Squarespace, and custom sites.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900 rounded-xl p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-400 text-sm">Embed Code</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(embedCode)}
                      className="text-slate-400 hover:text-white"
                    >
                      {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                  <pre className="text-green-400 text-sm overflow-x-auto">
                    <code>{embedCode}</code>
                  </pre>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                    <Check className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Customizable themes</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                    <Check className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Mobile responsive</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                    <Check className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Multi-language support</span>
                  </div>
                </div>
              </Card>
            </TabsContent>

            {/* Mobile Tab */}
            <TabsContent value="mobile">
              <Card className="p-8">
                <div className="flex items-start gap-6 mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center text-green-600">
                    <Smartphone className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-heading font-bold text-primary mb-2">
                      Mobile Apps
                    </h3>
                    <p className="text-slate-600">
                      Access your AI assistant on iOS and Android. 
                      Get notifications, voice input, and offline mode.
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  <div className="border rounded-xl p-6 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                      </svg>
                    </div>
                    <h4 className="font-semibold text-primary mb-2">iOS App</h4>
                    <p className="text-sm text-slate-600 mb-4">iPhone & iPad</p>
                    <Button className="rounded-full" variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      App Store
                    </Button>
                  </div>

                  <div className="border rounded-xl p-6 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-green-500 flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.523 2.047a.5.5 0 0 0-.437.254l-1.82 3.19a9.96 9.96 0 0 0-6.532 0l-1.82-3.19a.5.5 0 0 0-.874.498l1.706 2.99A9.992 9.992 0 0 0 2 14.5c0 .171.004.34.013.508h19.974c.009-.168.013-.337.013-.508a9.992 9.992 0 0 0-5.746-9.058l1.706-2.99a.5.5 0 0 0-.437-.745zM7.5 11.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm9 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2zM2.013 16.508A9.996 9.996 0 0 0 12 24a9.996 9.996 0 0 0 9.987-7.492H2.013z"/>
                      </svg>
                    </div>
                    <h4 className="font-semibold text-primary mb-2">Android App</h4>
                    <p className="text-sm text-slate-600 mb-4">Phone & Tablet</p>
                    <Button className="rounded-full" variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Play Store
                    </Button>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-sm text-amber-800">
                    <strong>Coming Soon:</strong> Mobile apps are currently in beta. 
                    Join the waitlist to get early access!
                  </p>
                </div>
              </Card>
            </TabsContent>

            {/* Desktop Tab */}
            <TabsContent value="desktop">
              <Card className="p-8">
                <div className="flex items-start gap-6 mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600">
                    <Monitor className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-heading font-bold text-primary mb-2">
                      Desktop Applications
                    </h3>
                    <p className="text-slate-600">
                      Native apps for Windows and Mac with system-wide shortcuts, 
                      menu bar access, and offline capabilities.
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  <div className="border rounded-xl p-6 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-blue-500 flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801"/>
                      </svg>
                    </div>
                    <h4 className="font-semibold text-primary mb-2">Windows</h4>
                    <p className="text-sm text-slate-600 mb-4">Windows 10/11</p>
                    <Button className="rounded-full bg-blue-500 text-white hover:bg-blue-600">
                      <Download className="w-4 h-4 mr-2" />
                      Download .exe
                    </Button>
                  </div>

                  <div className="border rounded-xl p-6 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                      </svg>
                    </div>
                    <h4 className="font-semibold text-primary mb-2">macOS</h4>
                    <p className="text-sm text-slate-600 mb-4">macOS 12+</p>
                    <Button className="rounded-full bg-slate-800 text-white hover:bg-slate-700">
                      <Download className="w-4 h-4 mr-2" />
                      Download .dmg
                    </Button>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                    <Zap className="w-5 h-5 text-orange-500" />
                    <span className="text-sm">Global hotkeys</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                    <Cloud className="w-5 h-5 text-orange-500" />
                    <span className="text-sm">Cloud sync</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                    <Shield className="w-5 h-5 text-orange-500" />
                    <span className="text-sm">Offline mode</span>
                  </div>
                </div>
              </Card>
            </TabsContent>

            {/* API Tab */}
            <TabsContent value="api">
              <Card className="p-8">
                <div className="flex items-start gap-6 mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center text-purple-600">
                    <Code className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-heading font-bold text-primary mb-2">
                      REST API
                    </h3>
                    <p className="text-slate-600">
                      Full API access for custom integrations, internal tools, 
                      and building your own applications.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900 rounded-xl p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-400 text-sm">JavaScript / Node.js</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(apiExample)}
                      className="text-slate-400 hover:text-white"
                    >
                      {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                  <pre className="text-green-400 text-sm overflow-x-auto">
                    <code>{apiExample}</code>
                  </pre>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-primary mb-4">API Features</h4>
                    <ul className="space-y-3">
                      <li className="flex items-center gap-3">
                        <Check className="w-5 h-5 text-green-500" />
                        <span className="text-sm">RESTful endpoints</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <Check className="w-5 h-5 text-green-500" />
                        <span className="text-sm">WebSocket support</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <Check className="w-5 h-5 text-green-500" />
                        <span className="text-sm">SDK for JS, Python, Go</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <Check className="w-5 h-5 text-green-500" />
                        <span className="text-sm">Webhook integrations</span>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-primary mb-4">Documentation</h4>
                    <div className="space-y-3">
                      <a href="#" className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                        <BookOpen className="w-5 h-5 text-purple-500" />
                        <span className="text-sm">API Reference</span>
                        <ExternalLink className="w-4 h-4 ml-auto text-slate-400" />
                      </a>
                      <a href="#" className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                        <Key className="w-5 h-5 text-purple-500" />
                        <span className="text-sm">Authentication Guide</span>
                        <ExternalLink className="w-4 h-4 ml-auto text-slate-400" />
                      </a>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Team & Enterprise Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Team Access */}
            <Card className="p-8 border-2 hover:border-pink-200 transition-colors">
              <div className="w-14 h-14 rounded-xl bg-pink-100 flex items-center justify-center text-pink-600 mb-6">
                <Users className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-heading font-bold text-primary mb-4">
                Team Collaboration
              </h3>
              <p className="text-slate-600 mb-6">
                Give your entire team access to AI assistants with role-based permissions, 
                shared workspaces, and usage analytics.
              </p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-pink-500" />
                  <span className="text-sm">Role-based access control</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-pink-500" />
                  <span className="text-sm">Shared agent templates</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-pink-500" />
                  <span className="text-sm">Team usage dashboard</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-pink-500" />
                  <span className="text-sm">Centralized billing</span>
                </li>
              </ul>
              <Badge className="bg-pink-100 text-pink-700">Business+ Plans</Badge>
            </Card>

            {/* Enterprise */}
            <Card className="p-8 border-2 hover:border-slate-300 transition-colors bg-slate-900 text-white">
              <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center mb-6">
                <Building2 className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-heading font-bold mb-4">
                Enterprise Deployment
              </h3>
              <p className="text-slate-300 mb-6">
                Deploy on your infrastructure with full control. 
                On-premise, private cloud, or air-gapped environments.
              </p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm">On-premise installation</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm">Private cloud (AWS, GCP, Azure)</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm">SSO & SAML integration</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm">Dedicated support team</span>
                </li>
              </ul>
              <Link to="/enterprise-contact">
                <Button className="rounded-full bg-white text-slate-900 hover:bg-slate-100">
                  Contact Sales
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-accent">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
            Ready to Deploy Your AI Assistant?
          </h2>
          <p className="text-lg text-white/80 mb-8">
            Start with the free trial and deploy anywhere in minutes.
          </p>
          <Link to={user ? "/dashboard" : "/register"}>
            <Button size="lg" className="rounded-full px-8 py-6 text-lg bg-white text-accent hover:bg-slate-50 shadow-lg transition-all active:scale-95 font-bold">
              Get Started Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-slate-500">
            © 2026 LaunchFast AI. Deploy your AI assistant anywhere.
          </p>
        </div>
      </footer>
    </div>
  );
}
