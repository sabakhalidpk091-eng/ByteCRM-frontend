import React from 'react';
import {
  LayoutDashboard,
  Users,
  Building2,
  Target,
  Layers,
  Activity,
  Ticket,
  Megaphone,
  BarChart3,
  Settings,
  LogOut,
} from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { cn } from '../../utils/cn';
import { useAuthStore } from '../../stores/authStore';
import { useNavigate } from 'react-router-dom';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

interface NavItem {
  name: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onTabChange }) => {
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems: NavItem[] = [
    { name: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { name: 'contacts', label: 'Contacts', icon: Users },
    { name: 'accounts', label: 'Accounts', icon: Building2 },
    { name: 'leads', label: 'Leads', icon: Target },
    { name: 'pipeline', label: 'Pipeline', icon: Layers },
    { name: 'activities', label: 'Activities', icon: Activity },
    { name: 'tickets', label: 'Tickets', icon: Ticket },
    { name: 'campaigns', label: 'Campaigns', icon: Megaphone },
    { name: 'reports', label: 'Reports', icon: BarChart3 },
    { name: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-[240px] h-screen bg-white border-r border-stone-200 flex flex-col justify-between select-none shrink-0 sticky top-0">
      {/* Brand Header */}
      <div>
        <div className="h-16 flex items-center px-6 border-b border-stone-100">
          <img 
            src="/images/bytecrm-logo.svg" 
            alt="ByteCRM" 
            className="h-8 w-auto"
          />
        </div>

        {/* Nav Links */}
        <nav className="p-4 space-y-1">
          <ul>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.name;

              return (
                <li key={item.name}>
                  <button
                    onClick={() => onTabChange(item.name)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2.5 rounded-btn cursor-pointer transition-all duration-150 text-sm mb-1 focus:outline-none',
                      isActive
                        ? 'bg-orange-50 text-orange-600 font-semibold'
                        : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                    )}
                  >
                    <Icon className={cn('w-4.5 h-4.5', isActive ? 'text-orange-600' : 'text-stone-500')} />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* User Footer Profile */}
      <div className="p-4 border-t border-stone-100 bg-stone-50/50">
        <div className="flex items-center justify-between p-1.5 rounded-lg hover:bg-stone-50 transition-colors">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar name="Jane Doe" size="sm" />
            <div className="text-left min-w-0">
              <p className="text-xs font-semibold text-stone-900 truncate">Jane Doe</p>
              <p className="text-[10px] text-stone-500 truncate">System Admin</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-1.5 text-stone-400 hover:text-stone-600 hover:bg-stone-200/50 rounded-btn transition-colors"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
