import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Home, Building2, CircleDollarSign, Users, MessageCircle,
  Bell, FileText, Settings, HelpCircle, Calendar, Video,
  CreditCard, BookOpen, Shield
} from 'lucide-react';

interface SidebarItemProps {
  to: string;
  icon: React.ReactNode;
  text: string;
  onNavigate?: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ to, icon, text, onNavigate }) => (
  <NavLink to={to} onClick={onNavigate}
    className={({ isActive }) =>
      `flex items-center py-2.5 px-4 rounded-lg transition-colors duration-150 ${
        isActive
          ? 'bg-primary-50 text-primary-700 font-semibold'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}>
    <span className="mr-3 flex-shrink-0">{icon}</span>
    <span className="text-sm font-medium truncate">{text}</span>
  </NavLink>
);

interface SidebarProps {
  onNavigate?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  if (!user) return null;

  const entrepreneurItems = [
    { to: '/dashboard/entrepreneur', icon: <Home size={20} />, text: 'Dashboard' },
    { to: '/profile/entrepreneur/' + user.id, icon: <Building2 size={20} />, text: 'My Startup' },
    { to: '/investors', icon: <CircleDollarSign size={20} />, text: 'Find Investors' },
    { to: '/messages', icon: <MessageCircle size={20} />, text: 'Messages' },
    { to: '/calendar', icon: <Calendar size={20} />, text: 'Calendar' },
    { to: '/video-call', icon: <Video size={20} />, text: 'Video Calls' },
    { to: '/document-chamber', icon: <Shield size={20} />, text: 'Doc Chamber' },
    { to: '/notifications', icon: <Bell size={20} />, text: 'Notifications' },
    { to: '/documents', icon: <FileText size={20} />, text: 'Documents' },
    { to: '/payments', icon: <CreditCard size={20} />, text: 'Payments' },
  ];

  const investorItems = [
    { to: '/dashboard/investor', icon: <Home size={20} />, text: 'Dashboard' },
    { to: '/profile/investor/' + user.id, icon: <CircleDollarSign size={20} />, text: 'My Portfolio' },
    { to: '/entrepreneurs', icon: <Users size={20} />, text: 'Find Startups' },
    { to: '/messages', icon: <MessageCircle size={20} />, text: 'Messages' },
    { to: '/calendar', icon: <Calendar size={20} />, text: 'Calendar' },
    { to: '/video-call', icon: <Video size={20} />, text: 'Video Calls' },
    { to: '/document-chamber', icon: <Shield size={20} />, text: 'Doc Chamber' },
    { to: '/notifications', icon: <Bell size={20} />, text: 'Notifications' },
    { to: '/deals', icon: <BookOpen size={20} />, text: 'Deals' },
    { to: '/payments', icon: <CreditCard size={20} />, text: 'Payments' },
  ];

  const sidebarItems = user.role === 'entrepreneur' ? entrepreneurItems : investorItems;
  const commonItems = [
    { to: '/settings', icon: <Settings size={20} />, text: 'Settings' },
    { to: '/help', icon: <HelpCircle size={20} />, text: 'Help & Support' },
  ];

  return (
    <div className="w-64 bg-white h-full border-r border-gray-200 hidden md:flex flex-col">
      <div className="flex-1 py-4 overflow-y-auto">
        <div className="px-3 space-y-0.5">
          {sidebarItems.map((item, i) => (
            <SidebarItem key={i} to={item.to} icon={item.icon} text={item.text} onNavigate={onNavigate} />
          ))}
        </div>
        <div className="mt-6 px-3">
          <h3 className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Settings</h3>
          <div className="space-y-0.5">
            {commonItems.map((item, i) => (
              <SidebarItem key={i} to={item.to} icon={item.icon} text={item.text} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      </div>
      <div className="p-4 border-t border-gray-200">
        <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl p-3">
          <p className="text-xs text-gray-500">Need help?</p>
          <h4 className="text-sm font-semibold text-gray-800 mt-0.5">Contact Support</h4>
          <a href="mailto:support@businessnexus.com"
            className="mt-1.5 inline-flex items-center text-xs font-medium text-primary-600 hover:text-primary-500">
            support@businessnexus.com
          </a>
        </div>
      </div>
    </div>
  );
};
