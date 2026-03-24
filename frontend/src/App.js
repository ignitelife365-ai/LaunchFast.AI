import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import CustomerServiceChat from '@/components/CustomerServiceChat';
import HomePage from '@/pages/HomePage';
import SimulatorPage from '@/pages/SimulatorPage';
import ROICalculatorPage from '@/pages/ROICalculatorPage';
import CaseStudiesPage from '@/pages/CaseStudiesPage';
import PartnerProgramPage from '@/pages/PartnerProgramPage';
import SalesDashboardPage from '@/pages/SalesDashboardPage';
import EnterpriseContactPage from '@/pages/EnterpriseContactPage';
import AdminDashboard from '@/pages/AdminDashboard';
import CreatorsPage from '@/pages/CreatorsPage';
import DeployPage from '@/pages/DeployPage';
import CheckoutPage from '@/pages/CheckoutPage';
import AdGeneratorPage from '@/pages/AdGeneratorPage';
import AssistantPage from '@/pages/AssistantPage';
import DesignStudioPage from '@/pages/DesignStudioPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import DashboardPage from '@/pages/DashboardPage';
import BuilderPage from '@/pages/BuilderPage';
import AgentRequestPage from '@/pages/AgentRequestPage';
import MarketplacePage from '@/pages/MarketplacePage';
import PaymentSuccessPage from '@/pages/PaymentSuccessPage';
import PaymentCancelPage from '@/pages/PaymentCancelPage';
import ProtectedRoute from '@/components/ProtectedRoute';
import { AuthProvider } from '@/contexts/AuthContext';
import '@/App.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/simulator" element={<SimulatorPage />} />
          <Route path="/roi-calculator" element={<ROICalculatorPage />} />
          <Route path="/case-studies" element={<CaseStudiesPage />} />
          <Route path="/partners" element={<PartnerProgramPage />} />
          <Route path="/sales-dashboard" element={<SalesDashboardPage />} />
          <Route path="/enterprise-contact" element={<EnterpriseContactPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/creators" element={<CreatorsPage />} />
          <Route path="/deploy" element={<DeployPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/ads" element={<AdGeneratorPage />} />
          <Route path="/assistant" element={<AssistantPage />} />
          <Route path="/design-studio" element={<DesignStudioPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/builder" element={<ProtectedRoute><BuilderPage /></ProtectedRoute>} />
          <Route path="/agent-request" element={<ProtectedRoute><AgentRequestPage /></ProtectedRoute>} />
          <Route path="/marketplace" element={<ProtectedRoute><MarketplacePage /></ProtectedRoute>} />
          <Route path="/payment-success" element={<ProtectedRoute><PaymentSuccessPage /></ProtectedRoute>} />
          <Route path="/payment-cancel" element={<ProtectedRoute><PaymentCancelPage /></ProtectedRoute>} />
        </Routes>
        <CustomerServiceChat />
        <Toaster position="top-right" />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;