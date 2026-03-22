import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle, Loader2 } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const { token } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState('checking');
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const maxAttempts = 5;

  useEffect(() => {
    if (sessionId) {
      pollPaymentStatus();
    }
  }, [sessionId]);

  const pollPaymentStatus = async () => {
    if (attempts >= maxAttempts) {
      setStatus('timeout');
      return;
    }

    try {
      const response = await axios.get(
        `${API_URL}/checkout/status/${sessionId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.payment_status === 'paid') {
        setStatus('success');
        setPaymentDetails(response.data);
      } else if (response.data.status === 'expired') {
        setStatus('failed');
      } else {
        setAttempts(prev => prev + 1);
        setTimeout(pollPaymentStatus, 2000);
      }
    } catch (error) {
      console.error('Payment status check error:', error);
      setAttempts(prev => prev + 1);
      setTimeout(pollPaymentStatus, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <Card className="max-w-md w-full p-8 text-center" data-testid="payment-success-card">
        {status === 'checking' && (
          <>
            <Loader2 className="w-16 h-16 mx-auto mb-6 text-accent animate-spin" />
            <h1 className="text-2xl font-heading font-bold text-primary mb-2">
              Processing Payment
            </h1>
            <p className="text-slate-600">
              Please wait while we confirm your payment...
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="w-16 h-16 mx-auto mb-6 text-green-600" data-testid="success-icon" />
            <h1 className="text-2xl font-heading font-bold text-primary mb-2">
              Payment Successful!
            </h1>
            <p className="text-slate-600 mb-6">
              Thank you for your purchase. Your order has been confirmed.
            </p>
            {paymentDetails && (
              <div className="bg-slate-50 rounded-lg p-4 mb-6 text-left">
                <p className="text-sm text-slate-600 mb-1">
                  Amount: <span className="font-semibold text-primary">
                    ${paymentDetails.amount} {paymentDetails.currency.toUpperCase()}
                  </span>
                </p>
                <p className="text-sm text-slate-600">
                  Status: <span className="font-semibold text-green-600">Paid</span>
                </p>
              </div>
            )}
            <Button
              onClick={() => navigate('/dashboard')}
              data-testid="go-to-dashboard-button"
              className="w-full h-12 rounded-full bg-primary text-primary-foreground hover:bg-primary-hover font-semibold shadow-lg shadow-primary/20"
            >
              Go to Dashboard
            </Button>
          </>
        )}

        {status === 'failed' && (
          <>
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
              <span className="text-3xl">✕</span>
            </div>
            <h1 className="text-2xl font-heading font-bold text-primary mb-2">
              Payment Failed
            </h1>
            <p className="text-slate-600 mb-6">
              Your payment session has expired. Please try again.
            </p>
            <Button
              onClick={() => navigate('/dashboard')}
              data-testid="return-button"
              className="w-full h-12 rounded-full"
            >
              Return to Dashboard
            </Button>
          </>
        )}

        {status === 'timeout' && (
          <>
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-yellow-100 flex items-center justify-center">
              <span className="text-3xl">⏱</span>
            </div>
            <h1 className="text-2xl font-heading font-bold text-primary mb-2">
              Status Check Timeout
            </h1>
            <p className="text-slate-600 mb-6">
              We're still processing your payment. Please check your dashboard in a few minutes.
            </p>
            <Button
              onClick={() => navigate('/dashboard')}
              data-testid="dashboard-button"
              className="w-full h-12 rounded-full"
            >
              Go to Dashboard
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}