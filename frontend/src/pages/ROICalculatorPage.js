import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, TrendingUp, DollarSign, Clock, Users } from 'lucide-react';

export default function ROICalculatorPage() {
  const [inputs, setInputs] = useState({
    industry: 'technology',
    employees: 50,
    avgSalary: 75000,
    hoursPerWeek: 20,
    numAgents: 3,
    consultingCost: 150000
  });

  const calculateROI = () => {
    // Annual cost calculations
    const employeeCost = (inputs.avgSalary / 2080) * inputs.hoursPerWeek * 52; // Hourly rate * hours/week * weeks
    const traditionalCost = inputs.consultingCost;
    
    // Our pricing
    const ourAnnualCost = (() => {
      if (inputs.numAgents <= 1) return 49 * 12;
      if (inputs.numAgents <= 3) return 299 * 12;
      if (inputs.numAgents <= 10) return 999 * 12;
      if (inputs.numAgents <= 25) return 2499 * 12;
      return 7999 * 12;
    })();
    
    // Savings calculations
    const timeSavings = inputs.hoursPerWeek * 52 * 0.7; // 70% time saved
    const costSavings = employeeCost * 0.7; // Cost of saved time
    const vsConsultingSavings = traditionalCost - ourAnnualCost;
    const roi = ((costSavings / ourAnnualCost) * 100).toFixed(0);
    const paybackMonths = (ourAnnualCost / (costSavings / 12)).toFixed(1);
    
    return {
      ourAnnualCost,
      timeSavings: Math.round(timeSavings),
      costSavings: Math.round(costSavings),
      vsConsultingSavings,
      roi,
      paybackMonths,
      year3Savings: Math.round((costSavings * 3) - ourAnnualCost)
    };
  };

  const results = calculateROI();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" className="rounded-full">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Home
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-heading font-bold text-primary">ROI Calculator</h1>
              <p className="text-sm text-slate-600">Calculate your savings vs traditional consulting</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Input Section */}
          <Card className="p-6">
            <h2 className="text-2xl font-heading font-bold text-primary mb-6">Your Details</h2>
            <div className="space-y-4">
              <div>
                <Label>Industry</Label>
                <Select value={inputs.industry} onValueChange={(val) => setInputs({...inputs, industry: val})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technology">Technology</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="healthcare">Healthcare</SelectItem>
                    <SelectItem value="retail">Retail</SelectItem>
                    <SelectItem value="manufacturing">Manufacturing</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Number of Employees</Label>
                <Input
                  type="number"
                  value={inputs.employees}
                  onChange={(e) => setInputs({...inputs, employees: parseInt(e.target.value) || 0})}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Average Employee Salary</Label>
                <Input
                  type="number"
                  value={inputs.avgSalary}
                  onChange={(e) => setInputs({...inputs, avgSalary: parseInt(e.target.value) || 0})}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Hours/Week Spent on Tasks AI Can Handle</Label>
                <Input
                  type="number"
                  value={inputs.hoursPerWeek}
                  onChange={(e) => setInputs({...inputs, hoursPerWeek: parseInt(e.target.value) || 0})}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Number of AI Agents Needed</Label>
                <Input
                  type="number"
                  value={inputs.numAgents}
                  onChange={(e) => setInputs({...inputs, numAgents: parseInt(e.target.value) || 1})}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Traditional Consulting Cost Estimate</Label>
                <Input
                  type="number"
                  value={inputs.consultingCost}
                  onChange={(e) => setInputs({...inputs, consultingCost: parseInt(e.target.value) || 0})}
                  className="mt-1"
                />
                <p className="text-xs text-slate-500 mt-1">Average: $50k per agent</p>
              </div>
            </div>
          </Card>

          {/* Results Section */}
          <div className="space-y-6">
            <Card className="p-6 bg-gradient-to-br from-green-50 to-blue-50 border-green-200">
              <h2 className="text-2xl font-heading font-bold text-primary mb-6">Your ROI</h2>
              
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    <span className="text-sm text-slate-700">Annual Savings (Time Value)</span>
                  </div>
                  <p className="text-4xl font-bold text-green-600">${results.costSavings.toLocaleString()}</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-5 h-5 text-accent" />
                    <span className="text-sm text-slate-700">Time Saved Annually</span>
                  </div>
                  <p className="text-3xl font-bold text-accent">{results.timeSavings.toLocaleString()} hours</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-accent-purple" />
                    <span className="text-sm text-slate-700">Return on Investment</span>
                  </div>
                  <p className="text-4xl font-bold bg-gradient-to-r from-accent to-accent-purple bg-clip-text text-transparent">
                    {results.roi}%
                  </p>
                </div>

                <div className="pt-4 border-t border-green-200">
                  <p className="text-sm text-slate-700 mb-1">LaunchFast AI Annual Cost</p>
                  <p className="text-2xl font-bold text-primary">${results.ourAnnualCost.toLocaleString()}</p>
                </div>

                <div>
                  <p className="text-sm text-slate-700 mb-1">vs Traditional Consulting</p>
                  <p className="text-3xl font-bold text-green-600">Save ${results.vsConsultingSavings.toLocaleString()}</p>
                  <p className="text-sm text-slate-600 mt-1">({((results.vsConsultingSavings / inputs.consultingCost) * 100).toFixed(0)}% savings)</p>
                </div>

                <div>
                  <p className="text-sm text-slate-700 mb-1">Payback Period</p>
                  <p className="text-2xl font-bold text-primary">{results.paybackMonths} months</p>
                </div>

                <div className="pt-4 border-t border-green-200">
                  <p className="text-sm text-slate-700 mb-1">3-Year Cumulative Savings</p>
                  <p className="text-3xl font-bold text-green-600">${results.year3Savings.toLocaleString()}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-r from-accent/10 to-accent-purple/10 border-accent/20">
              <h3 className="font-heading font-bold text-primary mb-3">Ready to Get Started?</h3>
              <p className="text-sm text-slate-600 mb-4">
                Start with a free trial and see these savings in action within days, not months.
              </p>
              <Link to="/register">
                <Button className="w-full rounded-full bg-gradient-to-r from-accent to-accent-purple text-white hover:opacity-90">
                  Start Free Trial Now
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
