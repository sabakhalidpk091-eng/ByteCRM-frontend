import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { 
  Bell, 
  HelpCircle, 
  Search, 
  User, 
  AlertCircle, 
  Layers, 
  Clock, 
  Check, 
  Trash2,
  Menu,
  X,
  Settings,
  LogOut,
  ChevronDown
} from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { useNotificationsStore } from '../../stores/notificationsStore';
import { useAuthStore } from '../../stores/authStore';
import { useSearchStore } from '../../stores/searchStore';
import { SearchResults } from '../search/SearchResults';

interface AppLayoutProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  currentTab,
  onTabChange,
  children,
}) => {
  // Map internal tab keys to readable page titles
  const tabTitles: Record<string, string> = {
    dashboard: 'Dashboard',
    contacts: 'Contacts',
    accounts: 'Accounts',
    leads: 'Leads',
    pipeline: 'Pipeline & Opportunities',
    activities: 'Activities & Tasks',
    tickets: 'Support Tickets',
    campaigns: 'Marketing Campaigns',
    reports: 'Reports & Analytics',
    settings: 'Settings',
  };

  const pageTitle = tabTitles[currentTab] || 'ByteCRM';

  // Navigation
  const navigate = useNavigate();

  // Get current user from auth store
  const { user, logout } = useAuthStore();
  const userName = user?.name || 'User';
  const userTitle = (user as any)?.title || user?.role || 'User';
  const userAvatar = (user as any)?.avatar;

  // User menu dropdown state
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Search store
  const { search, clearResults } = useSearchStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Mobile menu state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Notifications State
  const { notifications, markAsRead, markAllAsRead, deleteNotification } = useNotificationsStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [currentTab]);

  // Handle search input change with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim().length >= 2) {
        search(searchQuery);
        setShowSearchResults(true);
      } else {
        clearResults();
        setShowSearchResults(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside to close search results
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Click outside to close user menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle search form submit
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length >= 2) {
      search(searchQuery);
      setShowSearchResults(true);
    }
  };

  // Handle help
  const handleHelp = () => {
    alert('📚 Help Center\n\nHelp documentation coming soon!\n\nFor now, you can:\n• Check the component showcase\n• Review the settings page\n• Contact support at support@bytecrm.com');
  };

  // Click outside detection to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'lead':
        return (
          <div className="w-8 h-8 rounded-full bg-green-50 border border-green-100 flex items-center justify-center text-green-600 shrink-0">
            <User className="w-4 h-4" />
          </div>
        );
      case 'ticket':
        return (
          <div className="w-8 h-8 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-red-600 shrink-0">
            <AlertCircle className="w-4 h-4" />
          </div>
        );
      case 'deal':
        return (
          <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <Layers className="w-4 h-4" />
          </div>
        );
      case 'activity':
        return (
          <div className="w-8 h-8 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 shrink-0">
            <Clock className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-full bg-stone-50 border border-stone-200 flex items-center justify-center text-stone-500 shrink-0">
            <Bell className="w-4 h-4" />
          </div>
        );
    }
  };

  const formatTimeAgo = (dateTimeStr: string) => {
    const diff = Date.now() - new Date(dateTimeStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="flex w-full min-h-screen bg-stone-50 text-stone-900 font-body">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Desktop: Always visible, Mobile: Slide-in */}
      <div className={`
        fixed lg:sticky top-0 h-screen z-50 lg:z-auto
        transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <Sidebar currentTab={currentTab} onTabChange={onTabChange} />
      </div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar - Responsive */}
        <header className="h-14 sm:h-16 bg-white border-b border-stone-200 flex items-center justify-between px-3 sm:px-6 lg:px-8 sticky top-0 z-20 shrink-0 select-none">
          {/* Header Left (Hamburger + Title/Breadcrumbs) */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
            {/* Hamburger Menu - Mobile Only */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 -ml-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <h1 className="text-base sm:text-lg font-heading font-bold text-stone-900 leading-none truncate">
              {pageTitle}
            </h1>
            <span className="text-stone-300 hidden sm:inline">|</span>
            <div className="hidden md:flex items-center gap-1.5 text-xs text-stone-500 font-medium">
              <span className="hover:text-stone-700 cursor-pointer">ByteCRM</span>
              <span className="text-stone-400">/</span>
              <span className="text-stone-900 truncate">{pageTitle}</span>
            </div>
          </div>

          {/* Header Right (Search & Settings Actions) */}
          <div className="flex items-center gap-2 sm:gap-5">
            {/* Search Input Box - Hidden on mobile */}
            <div ref={searchRef} className="relative w-48 lg:w-64 hidden md:block">
              <form onSubmit={handleSearch}>
                <span className="absolute inset-y-0 left-3 flex items-center text-stone-400">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Search everything..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery.length >= 2 && setShowSearchResults(true)}
                  className="w-full bg-stone-50 border border-stone-200 pl-9 pr-3 py-1.5 rounded-btn text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
                />
              </form>
              {showSearchResults && (
                <SearchResults onClose={() => {
                  setShowSearchResults(false);
                  setSearchQuery('');
                  clearResults();
                }} />
              )}
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-1 sm:gap-2">
              {/* Search icon for mobile */}
              <button 
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="md:hidden p-2 text-stone-500 hover:text-stone-700 hover:bg-stone-50 rounded-full transition-colors cursor-pointer"
                title="Search"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Notification Dropdown Trigger wrapper */}
              <div className="relative" ref={dropdownRef}>
                <button 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className={`p-1.5 sm:p-2 text-stone-500 hover:text-stone-700 hover:bg-stone-50 rounded-full transition-colors relative cursor-pointer focus:outline-none ${
                    isDropdownOpen ? 'bg-stone-100 text-stone-800' : ''
                  }`}
                  title="Notifications"
                >
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 bg-orange-600 text-white font-bold text-[7px] sm:text-[8px] w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 rounded-full flex items-center justify-center border-2 border-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown Panel - Responsive */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-[calc(100vw-2rem)] sm:w-[22rem] max-w-md bg-white border border-stone-200 rounded-card shadow-xl z-50 overflow-hidden text-left">
                    {/* Header */}
                    <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="font-heading font-bold text-[11px] sm:text-xs text-stone-900">System Notifications</span>
                        {unreadCount > 0 && (
                          <span className="bg-orange-100 text-orange-700 font-bold text-[8px] sm:text-[9px] px-1.5 py-0.5 rounded-full">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={() => markAllAsRead()}
                          className="text-[9px] sm:text-[10px] font-bold text-orange-600 hover:text-orange-700 flex items-center gap-0.5 cursor-pointer focus:outline-none"
                        >
                          <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                          <span className="hidden sm:inline">Mark all read</span>
                          <span className="sm:hidden">Read all</span>
                        </button>
                      )}
                    </div>

                    {/* Scrollable Alerts Feed */}
                    <div className="divide-y divide-stone-100 max-h-[60vh] sm:max-h-80 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => markAsRead(item.id)}
                            className={`p-2.5 sm:p-3.5 flex items-start gap-2 sm:gap-3 transition-colors cursor-pointer group relative ${
                              item.isRead ? 'bg-white hover:bg-stone-50/50' : 'bg-orange-50/20 hover:bg-orange-50/40'
                            }`}
                          >
                            {/* Unread status dot */}
                            {!item.isRead && (
                              <span className="absolute top-3 sm:top-4 left-1 sm:left-1.5 w-1.5 h-1.5 bg-orange-600 rounded-full" />
                            )}

                            {/* Category Icon */}
                            <div className="shrink-0">
                              {getNotificationIcon(item.type)}
                            </div>

                            {/* Alert Details */}
                            <div className="flex-1 min-w-0 space-y-0.5">
                              <p className={`text-[11px] sm:text-xs leading-snug break-words ${item.isRead ? 'font-medium text-stone-700' : 'font-bold text-stone-950'}`}>
                                {item.title}
                              </p>
                              <p className="text-[9px] sm:text-[10px] text-stone-500 leading-relaxed break-words">
                                {item.description}
                              </p>
                              <p className="text-[8px] sm:text-[9px] text-stone-400 mt-1 flex items-center gap-0.5">
                                <Clock className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                                {formatTimeAgo(item.createdAt)}
                              </p>
                            </div>

                            {/* Deletion Icon */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(item.id);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 text-stone-400 hover:text-red-600 rounded transition-opacity transition-colors cursor-pointer shrink-0"
                              title="Delete notification"
                            >
                              <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="py-6 sm:py-8 px-4 text-center text-stone-400">
                          <Bell className="w-7 h-7 sm:w-8 sm:h-8 text-stone-300 stroke-[1.5] mx-auto mb-2" />
                          <p className="text-[11px] sm:text-xs">No active notification logs.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button 
                onClick={handleHelp}
                className="hidden sm:block p-2 text-stone-500 hover:text-stone-700 hover:bg-stone-50 rounded-full transition-colors cursor-pointer"
                title="Help Center"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Search Modal */}
            {isSearchOpen && (
              <div className="md:hidden fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-50 flex items-start justify-center p-4 pt-20">
                <div className="bg-white rounded-card shadow-xl w-full max-w-md">
                  <form onSubmit={handleSearch} className="p-4">
                    <div className="relative">
                      <span className="absolute inset-y-0 left-3 flex items-center text-stone-400">
                        <Search className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        placeholder="Search everything..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                        className="w-full bg-stone-50 border border-stone-200 pl-9 pr-3 py-2.5 rounded-btn text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                      />
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button
                        type="submit"
                        className="flex-1 px-4 py-2 bg-orange-600 text-white text-xs font-semibold rounded-btn hover:bg-orange-700 transition-colors"
                      >
                        Search
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsSearchOpen(false)}
                        className="px-4 py-2 border border-stone-200 text-stone-700 text-xs font-semibold rounded-btn hover:bg-stone-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <span className="text-stone-200 hidden sm:inline">|</span>

            {/* User Profile with Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className={`flex items-center gap-2 sm:gap-3 p-1.5 rounded-lg hover:bg-stone-50 transition-colors cursor-pointer focus:outline-none ${
                  isUserMenuOpen ? 'bg-stone-100' : ''
                }`}
              >
                {userAvatar ? (
                  <img 
                    src={userAvatar} 
                    alt={userName}
                    className="w-8 h-8 rounded-full object-cover border border-stone-200"
                  />
                ) : (
                  <Avatar name={userName} size="sm" />
                )}
                <div className="hidden lg:block text-left select-none">
                  <p className="text-xs font-semibold text-stone-950 leading-tight">{userName}</p>
                  <p className="text-[10px] text-stone-500">{userTitle}</p>
                </div>
                <ChevronDown className={`w-4 h-4 text-stone-400 hidden sm:block transition-transform ${
                  isUserMenuOpen ? 'rotate-180' : ''
                }`} />
              </button>

              {/* User Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-stone-200 rounded-card shadow-xl z-50 overflow-hidden text-left">
                  {/* User Info Header */}
                  <div className="px-4 py-3 bg-stone-50 border-b border-stone-200">
                    <p className="text-sm font-semibold text-stone-900">{userName}</p>
                    <p className="text-xs text-stone-500">{user?.email || 'user@example.com'}</p>
                    <p className="text-[10px] text-stone-400 mt-0.5">{userTitle}</p>
                  </div>

                  {/* Menu Items */}
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        navigate('/settings');
                      }}
                      className="w-full px-4 py-2.5 flex items-center gap-3 text-sm text-stone-700 hover:bg-stone-50 transition-colors cursor-pointer text-left"
                    >
                      <Settings className="w-4 h-4 text-stone-400" />
                      <span>Settings</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        logout();
                        navigate('/login');
                      }}
                      className="w-full px-4 py-2.5 flex items-center gap-3 text-sm text-red-600 hover:bg-red-50 transition-colors cursor-pointer text-left border-t border-stone-100"
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="font-semibold">Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area - Responsive padding */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
