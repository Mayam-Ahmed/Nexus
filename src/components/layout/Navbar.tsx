import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Menu, X, Bell, MessageCircle, User, LogOut, Building2, CircleDollarSign } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';

interface NavbarProps {
  onMobileMenuToggle?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMobileMenuToggle }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dashboardRoute = user?.role === 'entrepreneur' ? '/dashboard/entrepreneur' : '/dashboard/investor';
  const profileRoute = user ? `/profile/${user.role}/${user.id}` : '/login';

  const navLinks = [
    { icon: user?.role === 'entrepreneur' ? <Building2 size={18} /> : <CircleDollarSign size={18} />, text: 'Dashboard', path: dashboardRoute },
    { icon: <MessageCircle size={18} />, text: 'Messages', path: user ? '/messages' : '/login' },
    { icon: <Bell size={18} />, text: 'Notifications', path: user ? '/notifications' : '/login' },
    { icon: <User size={18} />, text: 'Profile', path: profileRoute },
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger for sidebar */}
            {user && (
              <button onClick={onMobileMenuToggle}
                className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100">
                <Menu size={22} />
              </button>
            )}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shadow-sm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-white" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 7H4C2.89543 7 2 7.89543 2 9V19C2 20.1046 2.89543 21 4 21H20C21.1046 21 22 20.1046 22 19V9C22 7.89543 21.1046 7 20 7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M16 21V5C16 3.89543 15.1046 3 14 3H10C8.89543 3 8 3.89543 8 5V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="text-lg font-bold text-gray-900 hidden sm:block">Business Nexus</span>
            </Link>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex md:items-center md:gap-1">
            {user ? (
              <>
                {navLinks.map((link, i) => (
                  <Link key={i} to={link.path}
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-600 hover:text-primary-600 hover:bg-gray-50 rounded-lg transition">
                    <span className="mr-1.5">{link.icon}</span>{link.text}
                  </Link>
                ))}
                <button onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition ml-1">
                  <LogOut size={16} /> Logout
                </button>
                <Link to={profileRoute} className="flex items-center gap-2 ml-2 pl-3 border-l border-gray-200">
                  <Avatar src={user.avatarUrl} alt={user.name} size="sm" status={user.isOnline ? 'online' : 'offline'} />
                  <div className="text-left hidden lg:block">
                    <p className="text-sm font-semibold text-gray-800">{user.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                  </div>
                </Link>
              </>
            ) : (
              <div className="flex gap-3">
                <Link to="/login"><Button variant="outline">Log in</Button></Link>
                <Link to="/register"><Button>Sign up</Button></Link>
              </div>
            )}
          </div>

          {/* Mobile right side */}
          <div className="md:hidden flex items-center gap-2">
            {user && (
              <Link to={profileRoute}>
                <Avatar src={user.avatarUrl} alt={user.name} size="sm" />
              </Link>
            )}
            {!user && (
              <button onClick={() => setIsMenuOpen(o => !o)}
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100">
                {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu (only for logged-out users; logged-in uses sidebar) */}
      {isMenuOpen && !user && (
        <div className="md:hidden bg-white border-t border-gray-200 px-4 py-3 flex flex-col gap-2">
          <Link to="/login" onClick={() => setIsMenuOpen(false)}>
            <Button variant="outline" fullWidth>Log in</Button>
          </Link>
          <Link to="/register" onClick={() => setIsMenuOpen(false)}>
            <Button fullWidth>Sign up</Button>
          </Link>
        </div>
      )}
    </nav>
  );
};
