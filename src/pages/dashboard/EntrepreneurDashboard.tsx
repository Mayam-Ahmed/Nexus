import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Bell, Calendar, TrendingUp, AlertCircle, PlusCircle, Video, FileText, CreditCard, Wallet } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { CollaborationRequestCard } from '../../components/collaboration/CollaborationRequestCard';
import { InvestorCard } from '../../components/investor/InvestorCard';

import { useAuth } from '../../context/AuthContext';
import { CollaborationRequest } from '../../types';
import { getRequestsForEntrepreneur } from '../../data/collaborationRequests';
import { investors } from '../../data/users';

export const EntrepreneurDashboard: React.FC = () => {
  const { user } = useAuth();
  const [collaborationRequests, setCollaborationRequests] = useState<CollaborationRequest[]>([]);
  const [recommendedInvestors] = useState(investors.slice(0, 3));

  useEffect(() => {
    if (user) {
      setCollaborationRequests(getRequestsForEntrepreneur(user.id));
    }
  }, [user]);

  const handleRequestStatusUpdate = (requestId: string, status: 'accepted' | 'rejected') => {
    setCollaborationRequests(prev =>
      prev.map(req => req.id === requestId ? { ...req, status } : req)
    );
  };

  if (!user) return null;
  const pendingRequests = collaborationRequests.filter(req => req.status === 'pending');
  const walletBalance = 65000;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user.name.split(' ')[0]} 👋</h1>
          <p className="text-gray-600">Here's what's happening with your startup today</p>
        </div>
        <Link to="/investors">
          <Button leftIcon={<PlusCircle size={18} />}>Find Investors</Button>
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" data-tour="dashboard-stats">
        <Card className="bg-primary-50 border border-primary-100">
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary-100 rounded-xl">
                <Bell size={20} className="text-primary-700" />
              </div>
              <div>
                <p className="text-xs font-medium text-primary-600 uppercase tracking-wide">Requests</p>
                <h3 className="text-2xl font-bold text-primary-900">{pendingRequests.length}</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-secondary-50 border border-secondary-100">
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-secondary-100 rounded-xl">
                <Users size={20} className="text-secondary-700" />
              </div>
              <div>
                <p className="text-xs font-medium text-secondary-600 uppercase tracking-wide">Connections</p>
                <h3 className="text-2xl font-bold text-secondary-900">
                  {collaborationRequests.filter(r => r.status === 'accepted').length}
                </h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-accent-50 border border-accent-100">
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-accent-100 rounded-xl">
                <Calendar size={20} className="text-accent-700" />
              </div>
              <div>
                <p className="text-xs font-medium text-accent-600 uppercase tracking-wide">Meetings</p>
                <h3 className="text-2xl font-bold text-accent-900">2</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-green-50 border border-green-100" data-tour="wallet-card">
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-green-100 rounded-xl">
                <Wallet size={20} className="text-green-700" />
              </div>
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
            { to: '/document-chamber', icon: <FileText size={20} className="text-purple-600" />, label: 'Upload Document', bg: 'bg-purple-50 hover:bg-purple-100' },
            { to: '/payments', icon: <CreditCard size={20} className="text-amber-600" />, label: 'View Payments', bg: 'bg-amber-50 hover:bg-amber-100' },
          ].map((action, i) => (
            <Link key={i} to={action.to}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 transition ${action.bg}`}>
              {action.icon}
              <span className="text-xs font-semibold text-gray-700 text-center">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Collaboration requests */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Collaboration Requests</h2>
              <Badge variant="primary">{pendingRequests.length} pending</Badge>
            </CardHeader>
            <CardBody>
              {collaborationRequests.length > 0 ? (
                <div className="space-y-4">
                  {collaborationRequests.map(request => (
                    <CollaborationRequestCard
                      key={request.id}
                      request={request}
                      onStatusUpdate={handleRequestStatusUpdate}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                    <AlertCircle size={24} className="text-gray-500" />
                  </div>
                  <p className="text-gray-600">No collaboration requests yet</p>
                  <p className="text-sm text-gray-500 mt-1">Investor requests will appear here</p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Recommended investors + wallet summary */}
        <div className="space-y-4">
          {/* Wallet mini card */}
          <Card className="bg-gradient-to-br from-primary-600 to-primary-800 text-white border-0">
            <CardBody>
              <div className="flex items-center gap-2 mb-2 opacity-80">
                <Wallet size={16} />
                <span className="text-xs font-medium">Nexus Wallet</span>
              </div>
              <p className="text-3xl font-bold">${walletBalance.toLocaleString()}</p>
              <p className="text-xs opacity-70 mt-1">Available Balance</p>
              <Link to="/payments">
                <button className="mt-3 w-full bg-white/20 hover:bg-white/30 text-white text-xs font-semibold py-2 rounded-lg transition">
                  Manage Payments →
                </button>
              </Link>
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Recommended Investors</h2>
              <Link to="/investors" className="text-sm font-medium text-primary-600 hover:text-primary-500">View all</Link>
            </CardHeader>
            <CardBody className="space-y-4">
              {recommendedInvestors.map(investor => (
                <InvestorCard key={investor.id} investor={investor} showActions={false} />
              ))}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
