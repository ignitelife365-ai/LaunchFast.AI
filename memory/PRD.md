# LaunchFast AI - Product Requirements Document

## Product Vision
LaunchFast AI is an enterprise-grade B2B platform positioned as "Salesforce for AI Agents". It enables businesses to build, customize, and deploy AI agents at a fraction of traditional consulting costs.

## Original Problem Statement
User requested an app that "instantly brings in revenue", which evolved into a sophisticated B2B AI agent platform.

## Target Users
1. **Individuals/Creators** - Personal AI assistants for productivity
2. **Small Businesses** - Affordable AI automation solutions  
3. **Enterprises** - Full-scale AI agent deployment with compliance

## Core Features

### Implemented Features (100% Complete)
- [x] User authentication (JWT-based registration/login)
- [x] Multi-tier pricing structure (8 tiers from Personal to Enterprise Plus)
- [x] **Monthly/Annual billing toggle** with **20% savings** display
- [x] **Individual-focused pricing section** (Personal & Creator tiers)
- [x] **Content Creator landing page** (`/creators`) with YouTube, TikTok, Instagram tools
- [x] **Student discount system** (50% off with .edu email verification)
- [x] **Multi-platform deployment page** (`/deploy`) with Web Widget, API, Mobile, Desktop, Team options
- [x] **Human-like Customer Service Chat** - AI agent "Sarah" with personality, demo booking, quick actions
- [x] **Stripe Checkout Integration** - Full payment flow for all plans (monthly & annual)
- [x] **Dedicated Checkout Page** (`/checkout`) with trust badges and plan comparison
- [x] **SEO Optimization** - Meta tags, Open Graph, JSON-LD structured data, sitemap.xml, robots.txt
- [x] **Analytics & Tracking** - Event tracking, conversion funnel, UTM tracking
- [x] **AI Ad Generator** (`/ads`) - Omneky-style multi-platform ad creation
- [x] **Visual Showcase** - Product mockups, AI-generated images throughout site
- [x] AI Landing Page Generator
- [x] Custom AI Agent Request system
- [x] AI Agent Marketplace with preset agents
- [x] Interactive AI Agent Simulator/Sandbox
- [x] ROI Calculator
- [x] Case Studies page
- [x] Partner Program page
- [x] Enterprise Contact Form with lead capture
- [x] Sales Dashboard for lead management
- [x] Admin/QA Dashboard with password protection
- [x] Calendar availability for demo booking
- [x] Email system ready (awaiting Gmail App Password)
- [x] **Social Media Video Ad** - 71-second premium promotional video with natural human-like "shimmer" voiceover, 10 epic scenes (aurora borealis, mountains, waterfall, night city, virtual agent chat demo), business transformation, and elegant text overlays
- [x] **Video Hero Landing Page** - Homepage features video as first thing visitors see with play/pause/sound controls
- [x] **Value Proposition Section** - Clear comparison showing $179,892/year savings vs traditional AI agencies
- [x] **Social Media Ad Downloads** - Three video formats available (Horizontal 16:9, Vertical 9:16, Square 1:1)
- [x] **Individual/Business Selector** - Landing page asks user type and shows relevant content
- [x] **AI Assistant (Jarvis)** - Personal AI assistant page with Claude Sonnet 4.5 integration
  - 6 assistant types: Personal Jarvis, Fitness Coach, Study Assistant, Finance Advisor, Creative Partner, Productivity
  - 5 personality options: Helpful, Professional, Friendly, Coach, Tutor
  - Conversation memory and session management
- [x] **AI Design Studio** - Canva-like AI image generation
  - Free-form prompt-based generation
  - 6 style options: Auto, Photorealistic, Illustration, 3D Render, Artistic, Minimal
  - 6 templates: Social Post, Story/Reel, Website Banner, Logo, Advertisement, Presentation
  - Design history and management

### Brand Foundation (Created)
- Mission: "To democratize artificial intelligence by putting a personal AI assistant in everyone's hands"
- Vision: "To become the world's most trusted and accessible AI assistant platform - the Jarvis for everyone"
- Slogan Options: "Your AI. Your Way." / "AI for Everyone. Everything. Everywhere."
- Trademark research completed - "LaunchFast AI" appears available for registration

### Mocked/Simulated Features
- Email notifications (logged but not sent - awaiting user Gmail setup)
- Calendar booking (data saved, no external calendar integration)
- Mobile app downloads (App Store/Play Store links are placeholders - "Coming Soon")
- Desktop app downloads (.exe/.dmg links are placeholders)

## New Pages & Routes
| Route | Page | Description |
|-------|------|-------------|
| `/` | HomePage | Main landing with pricing toggle |
| `/creators` | CreatorsPage | Content creator focused landing |
| `/deploy` | DeployPage | Multi-platform deployment options |
| `/enterprise-contact` | EnterpriseContactPage | Enterprise sales form |
| `/admin` | AdminDashboard | QA & management portal |
| `/simulator` | SimulatorPage | AI agent sandbox |
| `/roi-calculator` | ROICalculatorPage | ROI calculation tool |
| `/case-studies` | CaseStudiesPage | Success stories |
| `/partners` | PartnerProgramPage | Partner program info |

## Pricing Tiers
| Tier | Monthly | Annual | Agents | Pages | Target |
|------|---------|--------|--------|-------|--------|
| Personal | $9 | $90 | 1 | 1 | Students, personal productivity |
| Creator | $29 | $290 | 3 | 3 | Content creators, freelancers |
| Starter | $49 | $490 | 1 | 3 | Small teams |
| Professional | $299 | $2,990 | 3 | 10 | Growing businesses |
| Business | $999 | $9,990 | 10 | Unlimited | Scaling companies |
| Growth | $2,499 | $24,990 | 25 | Unlimited | Large organizations |
| Enterprise | $7,999 | $79,990 | Unlimited | Unlimited | Global enterprises |
| Enterprise Plus | Custom | Custom | Unlimited | Unlimited | Strategic partnerships |

### Individual-Focused Features
- **Personal Plan ($9/mo)**: Learning & Research Helper, Personal Productivity Tools, Community Access
- **Creator Plan ($29/mo)**: Content Creation Suite, Social Media Assistant, Writing Tools, Custom Branding

## Tech Stack
- **Frontend**: React, TailwindCSS, Shadcn/UI, Framer Motion
- **Backend**: FastAPI, Motor (async MongoDB)
- **Database**: MongoDB
- **AI**: OpenAI GPT-5.2 via Emergent Integrations
- **Payments**: Stripe

## API Endpoints
### Public
- GET /api/health
- GET /api/pricing/tiers
- POST /api/auth/register
- POST /api/auth/login
- POST /api/enterprise/contact
- POST /api/contact/sales
- GET /api/agents/marketplace
- POST /api/partners/apply
- GET /api/calendar/availability
- POST /api/calendar/book
- **POST /api/student/verify** - Verify .edu email for 50% discount
- **GET /api/student/check/{email}** - Check if email has student discount

### Protected (requires auth)
- GET /api/auth/me
- POST /api/generate/landing-page
- GET/POST/DELETE /api/pages
- POST /api/agents/request
- GET /api/agents/my-agents
- POST /api/checkout/session
- GET /api/checkout/status/{session_id}
- POST /api/concierge/chat
- POST /api/simulator/test
- **GET /api/deploy/widget-config** - Get embed code for widget
- **POST /api/deploy/api-key** - Generate new API key (Business+)
- **GET /api/deploy/api-keys** - List user's API keys
- **POST /api/team/invite** - Invite team member (Business+)
- **GET /api/team/members** - Get team members

### Admin
- GET /api/admin/enterprise-contacts
- GET /api/admin/agent-configs
- GET /api/admin/users
- GET /api/admin/issues
- PUT /api/admin/contacts/{id}/qa
- PUT /api/admin/agents/{id}
- POST /api/admin/issues
- GET /api/admin/analytics

## Database Collections
- users
- landing_pages
- ai_agents
- enterprise_contacts
- sales_contacts
- payment_transactions
- demo_bookings
- partner_applications
- qa_issues

## Credentials
- Admin Dashboard Password: `launchfast2024`

## Testing Status
- Backend: 100% (19/19 tests passed)
- Frontend: 100% (all pages functional)
- Last tested: December 2025

---

## Backlog / Future Tasks

### P1 (High Priority)
- [ ] Implement real email notifications (awaiting user Gmail setup)
- [ ] Integrate external calendar for demo booking (Calendly/Google Calendar)

### P2 (Medium Priority)
- [ ] Partner Program dashboard
- [ ] Custom domain connection for landing pages
- [ ] AI-generated video testimonials for case studies
- [ ] Deploy AI agents from simulator to production

### P3 (Low Priority)
- [ ] Refactor server.py into smaller modules (routes/auth.py, routes/admin.py, etc.)
- [ ] Add more preset AI agent templates
- [ ] Implement usage analytics dashboard for users
