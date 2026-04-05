import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, PieChart, Search, PlusCircle, Calendar, Video, FileText, CreditCard, Wallet, TrendingUp } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { EntrepreneurCard } from '../../components/entrepreneur/EntrepreneurCard';

import { useAuth } from '../../context/AuthContext';
import { Entrepreneur } from '../../types';
import { entrepreneurs } from '../../data/users';
import { getRequestsFromInvestor } from '../../data/collaborationRequests';

export const InvestorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);

  if (!user) return null;

  const sentRequests = getRequestsFromInvestor(user.id);
  const requestedEntrepreneurIds = sentRequests.map(req => req.entrepreneurId);

  const filteredEntrepreneurs = entrepreneurs.filter(e => {
    const matchesSearch = !searchQuery ||
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.startupName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.industry.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesIndustry = selectedIndustries.length === 0 || selectedIndustries.includes(e.industry);
    return matchesSearch && matchesIndustry;
  });

  const industries = Array.from(new Set(entrepreneurs.map(e => e.industry)));

  const toggleIndustry = (industry: string) => {
    setSelectedIndustries(prev =>
      prev.includes(industry) ? prev.filter(i => i !== industry) : [...prev, industry]
    );
  };

  const walletBalance = 250000;
  const totalInvested = 75000;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user.name.split(' ')[0]} 👋</h1>
          <p className="text-gray-600">Find and connect with promising entrepreneurs</p>
        </div>
        <Link to="/entrepreneurs">
          <Button leftIcon={<PlusCircle size={18} />}>View All Startups</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" data-tour="dashboard-stats">
        <Card className="bg-primary-50 border border-primary-100">
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary-100 rounded-xl"><Users size={20} className="text-primary-700" /></div>
              <div>
                <p className="text-xs font-medium text-primary-600 uppercase tracking-wide">Startups</p>
                <h3 className="text-2xl font-bold text-primary-900">{entrepreneurs.length}</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-secondary-50 border border-secondary-100">
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-secondary-100 rounded-xl"><PieChart size={20} className="text-secondary-700" /></div>
              <div>
                <p className="text-xs font-medium text-secondary-600 uppercase tracking-wide">Active Deals</p>
                <h3 className="text-2xl font-bold text-secondary-900">{sentRequests.filter(r => r.status === 'accepted').length}</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-amber-50 border border-amber-100">
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-100 rounded-xl"><TrendingUp size={20} className="text-amber-700" /></div>
              <div>
                <p className="text-xs font-medium text-amber-600 uppercase tracking-wide">Invested</p>
                <h3 className="text-2xl font-bold text-amber-900">${(totalInvested / 1000).toFixed(0)}k</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-green-50 border border-green-100" data-tour="wallet-card">
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-green-100 rounded-xl"><Wallet size={20} className="text-green-700" /></div>
              <div>
                <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Wallet</p>
                <h3 className="text-lg font-bold text-green-900">${(walletBalance / 1000).toFixed(0)}k</h3>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Quick Actions */}
      <div data-tour="quick-actions">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { to: '/calendar', icon: <Calendar size={20} className="text-primary-600" />, label: 'Schedule Meeting', bg: 'bg-primary-50 hover:bg-primary-100' },
            { to: '/video-call', icon: <Video size={20} className="text-green-600" />, label: 'Start Video Call', bg: 'bg-green-50 hover:bg-green-100' },
            { to: '/document-chamber', icon: <FileText size={20} className="text-purple-600" />, label: 'Review Documents', bg: 'bg-purple-50 hover:bg-purple-100' },
            { to: '/payments', icon: <CreditCard size={20} className="text-amber-600" />, label: 'Fund a Deal', bg: 'bg-amber-50 hover:bg-amber-100' },
          ].map((action, i) => (
            <Link key={i} to={action.to}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 transition ${action.bg}`}>
              {action.icon}
              <span className="text-xs font-semibold text-gray-700 text-center">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Wallet mini + filters */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Search */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <Input placeholder="Search startups, industries..." value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)} fullWidth startAdornment={<Search size={18} />} />
            </div>
          </div>

          {/* Industry filters */}
          <div className="flex flex-wrap gap-2">
            {industries.map(industry => (
              <button key={industry} onClick={() => toggleIndustry(industry)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                  selectedIndustries.includes(industry)
                    ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {industry}
              </button>
            ))}
            {selectedIndustries.length > 0 && (
              <button onClick={() => setSelectedIndustries([])}
                className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-600 hover:bg-red-200">
                Clear filters
              </button>
            )}
          </div>

          {/* Entrepreneur cards */}
          <div className="space-y-4">
            {filteredEntrepreneurs.slice(0, 4).map(entrepreneur => (
              <EntrepreneurCard
                key={entrepreneur.id}
                entrepreneur={entrepreneur as Entrepreneur}
                
              />
            ))}
            {filteredEntrepreneurs.length > 4 && (
              <div className="text-center pt-2">
                <Link to="/entrepreneurs">
                  <Button variant="outline">View all {filteredEntrepreneurs.length} startups</Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right column: wallet */}
        <div className="space-y-4">
          <Card className="bg-gradient-to-br from-primary-600 to-primary-800 text-white border-0">
            <CardBody>
              <div className="flex items-center gap-2 mb-2 opacity-80">
                <Wallet size={16} />
                <span className="text-xs font-medium">Investment Wallet</span>
              </div>
              <p className="text-3xl font-bold">${walletBalance.toLocaleString()}</p>
              <p className="text-xs opacity-70 mt-1">Available Capital</p>
              <div className="mt-3 pt-3 border-t border-white/20">
                <div className="flex justify-between text-xs opacity-80 mb-1">
                  <span>Deployed</span>
                  <span>${totalInvested.toLocaleString()}</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-1.5">
                  <div className="bg-white rounded-full h-1.5" style={{ width: `${(totalInvested / (walletBalance + totalInvested)) * 100}%` }} />
                </div>
              </div>
              <Link to="/payments">
                <button className="mt-3 w-full bg-white/20 hover:bg-white/30 text-white text-xs font-semibold py-2 rounded-lg transition">
                  Manage Payments →
                </button>
              </Link>
            </CardBody>
          </Card>

          {/* Recent activity */}
          <Card>
            <CardHeader>
              <h3 className="font-medium text-gray-900 text-sm">Recent Activity</h3>
            </CardHeader>
            <CardBody className="space-y-3">
              {[
                { label: 'TechWave – meeting accepted', time: '2h ago', color: 'bg-green-100 text-green-700' },
                { label: 'New startup: HealthAI', time: '5h ago', color: 'bg-blue-100 text-blue-700' },
                { label: 'Document signed – NDA', time: '1d ago', color: 'bg-purple-100 text-purple-700' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${item.color}`}>{item.label}</span>
                  <span className="text-xs text-gray-400">{item.time}</span>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
