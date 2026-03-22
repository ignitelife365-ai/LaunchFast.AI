import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { XCircle } from 'lucide-react';

export default function PaymentCancelPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <Card className="max-w-md w-full p-8 text-center" data-testid="payment-cancel-card">
        <XCircle className="w-16 h-16 mx-auto mb-6 text-orange-500" data-testid="cancel-icon" />
        <h1 className="text-2xl font-heading font-bold text-primary mb-2">
          Payment Cancelled
        </h1>
        <p className="text-slate-600 mb-6">
          Your payment was cancelled. No charges were made to your account.
        </p>
        <div className="space-y-3">
          <Button
            onClick={() => navigate('/dashboard')}
            data-testid="dashboard-button"
            className="w-full h-12 rounded-full bg-primary text-primary-foreground hover:bg-primary-hover font-semibold shadow-lg shadow-primary/20"
          >
            Return to Dashboard
          </Button>
          <Button
            onClick={() => navigate(-1)}
            data-testid="try-again-button"
            variant="outline"
            className="w-full h-12 rounded-full"
          >
            Try Again
          </Button>
        </div>
      </Card>
    </div>
  );
}