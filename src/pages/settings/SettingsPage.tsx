import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  User, 
  Users, 
  Shield, 
  Bell, 
  Plus, 
  X, 
  Mail, 
  Upload, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { useUsersStore } from '../../stores/usersStore';
import { useAuthStore } from '../../stores/authStore';

// TeamMember interface removed - using User type from usersStore instead

export const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'profile' | 'team' | 'roles' | 'notifications'>('profile');

  // Auth store
  const { user: currentAuthUser } = useAuthStore();

  // Zustand store
  const { 
    users, 
    currentUser, 
    isLoading, 
    // error, // Not used yet
    fetchUsers, 
    fetchCurrentUser, 
    updateProfile, 
    inviteTeamMember,
    // updateUserRole, // Not used yet
    updateNotificationPreferences 
  } = useUsersStore();

  // Get current user ID from auth store
  const currentUserId = currentAuthUser?.id || '';

  // Fetch data on mount
  useEffect(() => {
    if (currentUserId) {
      fetchCurrentUser(currentUserId);
    }
    fetchUsers();
  }, [currentUserId]);

  // Profile Form States
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('');
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Update form when currentUser loads
  useEffect(() => {
    if (currentUser) {
      const nameParts = currentUser.name?.split(' ') || ['', ''];
      setFirstName(nameParts[0] || '');
      setLastName(nameParts.slice(1).join(' ') || '');
      setEmail(currentUser.email || '');
      setTitle((currentUser as any).title || '');
      // Load avatar from database
      if ((currentUser as any).avatar) {
        setAvatarPreview((currentUser as any).avatar);
      }
    }
  }, [currentUser]);

  // Avatar Upload State
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  // Team Member States
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<'admin' | 'manager' | 'agent'>('agent');
  const [inviteError, setInviteError] = useState('');

  // Notification Preferences States
  const [notifPreferences, setNotifPreferences] = useState({
    leadAssign: true,
    slackAlert: false,
    smsReminder: true,
    dailyDigest: true,
    slaWarning: true,
  });
  const [notifSuccess, setNotifSuccess] = useState(false);
  const [isSavingNotif, setIsSavingNotif] = useState(false);

  // Role Permissions matrix (Stateful for visual mock interactions)
  const [permissions, setPermissions] = useState([
    { id: 'perm_1', name: 'Contacts Read/Write', admin: true, manager: true, agent: true },
    { id: 'perm_2', name: 'Scoring & Conversion', admin: true, manager: true, agent: true },
    { id: 'perm_3', name: 'Support Tickets Deletion', admin: true, manager: true, agent: false },
    { id: 'perm_4', name: 'Campaign launch trigger', admin: true, manager: true, agent: false },
    { id: 'perm_5', name: 'Workspace settings control', admin: true, manager: false, agent: false },
  ]);

  // Profile Save handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await updateProfile(currentUserId, {
        name: `${firstName} ${lastName}`.trim(),
        email,
        title,
        avatar: avatarPreview || undefined,
      });
      
      // Update auth store with new user data
      if (currentAuthUser) {
        const updatedUser = {
          ...currentAuthUser,
          name: `${firstName} ${lastName}`.trim(),
          email,
          title,
          avatar: avatarPreview || (currentAuthUser as any).avatar,
        };
        useAuthStore.setState({ user: updatedUser });
      }
      
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Notification Preferences Save handler
  const handleSaveNotifications = async () => {
    setIsSavingNotif(true);
    try {
      await updateNotificationPreferences(currentUserId, notifPreferences);
      setNotifSuccess(true);
      setTimeout(() => setNotifSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to save preferences:', error);
    } finally {
      setIsSavingNotif(false);
    }
  };

  // Add/Invite Team Member handler
  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError('');

    if (!newMemberName.trim()) {
      setInviteError('Please provide the full name of the team member.');
      return;
    }
    if (!newMemberEmail.trim() || !newMemberEmail.includes('@')) {
      setInviteError('Please provide a valid company email address.');
      return;
    }

    try {
      await inviteTeamMember({
        name: newMemberName.trim(),
        email: newMemberEmail.trim(),
        role: newMemberRole,
      });
      setNewMemberName('');
      setNewMemberEmail('');
      setNewMemberRole('agent');
      setIsInviteModalOpen(false);
      // Refresh users list
      fetchUsers();
    } catch (error: any) {
      setInviteError(error.response?.data?.message || 'Failed to invite team member');
    }
  };

  // Avatar selector trigger - convert to base64
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setAvatarPreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  // Toggle roles matrix cell
  const handleTogglePermission = (id: string, role: 'admin' | 'manager' | 'agent') => {
    setPermissions(
      permissions.map((p) =>
        p.id === id ? { ...p, [role]: !p[role] } : p
      )
    );
  };

  return (
    <div className="space-y-6 text-left">
      {/* Page Header */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-3 select-none">
        <SettingsIcon className="w-6 h-6 text-orange-600 animate-spin-slow" />
        <div>
          <h2 className="text-2xl font-heading font-extrabold text-stone-950 tracking-tight">System Settings</h2>
          <p className="text-sm text-stone-500">Configure profile identity details, invite workspace members, align permission roles, and dispatch alerts.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Navigation Tabs (Vertical column on wide, row on small) */}
        <div className="w-full md:w-56 shrink-0 bg-white border border-stone-200 rounded-card p-3 shadow-sm select-none">
          <ul className="flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-visible scrollbar-none">
            <li>
              <button
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-btn cursor-pointer transition-all text-xs font-semibold focus:outline-none ${
                  activeTab === 'profile'
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                }`}
              >
                <User className="w-4 h-4 shrink-0" />
                <span>My Profile</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('team')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-btn cursor-pointer transition-all text-xs font-semibold focus:outline-none ${
                  activeTab === 'team'
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                }`}
              >
                <Users className="w-4 h-4 shrink-0" />
                <span>Team Members</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('roles')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-btn cursor-pointer transition-all text-xs font-semibold focus:outline-none ${
                  activeTab === 'roles'
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                }`}
              >
                <Shield className="w-4 h-4 shrink-0" />
                <span>Roles & Permissions</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('notifications')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-btn cursor-pointer transition-all text-xs font-semibold focus:outline-none ${
                  activeTab === 'notifications'
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                }`}
              >
                <Bell className="w-4 h-4 shrink-0" />
                <span>Notifications</span>
              </button>
            </li>
          </ul>
        </div>

        {/* Dynamic Settings Pane */}
        <div className="flex-1 w-full bg-white border border-stone-200 rounded-card p-6 shadow-sm min-h-[400px]">
          {/* TAB 1: PROFILE */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="border-b border-stone-100 pb-3">
                <h3 className="font-heading font-bold text-stone-900 text-base">Profile Details</h3>
                <p className="text-xs text-stone-500">Configure name title identifiers and upload custom profile pictures.</p>
              </div>

              {profileSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-800 text-xs px-4 py-3 rounded-btn flex items-center gap-2 select-none animate-fadeIn">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Profile parameters successfully compiled and updated.</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-6">
                {/* Avatar upload mock */}
                <div className="flex items-center gap-5 select-none">
                  {avatarPreview ? (
                    <img 
                      src={avatarPreview} 
                      alt="Avatar preview" 
                      className="w-16 h-16 rounded-full border border-stone-200 object-cover" 
                    />
                  ) : (
                    <Avatar name={`${firstName} ${lastName}`} size="lg" />
                  )}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Profile Image</span>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1.5 px-3 py-1.5 border border-stone-200 rounded-btn text-xs text-stone-750 hover:bg-stone-50 cursor-pointer font-semibold shadow-sm">
                        <Upload className="w-3.5 h-3.5" />
                        Upload Logo
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={handleAvatarChange} 
                        />
                      </label>
                      {avatarPreview && (
                        <button
                          type="button"
                          onClick={() => setAvatarPreview(null)}
                          className="text-[10px] font-bold text-red-600 hover:text-red-700 cursor-pointer focus:outline-none"
                        >
                          Remove image
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Form Fields Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-stone-700 select-none">First Name</label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-3 py-2 text-xs text-stone-900 bg-stone-50/50 border border-stone-200 rounded-btn focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-stone-700 select-none">Last Name</label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-3 py-2 text-xs text-stone-900 bg-stone-50/50 border border-stone-200 rounded-btn focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-stone-700 select-none">Job Title</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3 py-2 text-xs text-stone-900 bg-stone-50/50 border border-stone-200 rounded-btn focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-stone-700 select-none">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 text-xs text-stone-900 bg-stone-50/50 border border-stone-200 rounded-btn focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-stone-100 flex justify-end">
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={isSavingProfile}
                  >
                    Save Changes
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: TEAM MEMBERS */}
          {activeTab === 'team' && (
            <div className="space-y-6">
              <div className="border-b border-stone-100 pb-3 flex items-center justify-between select-none">
                <div>
                  <h3 className="font-heading font-bold text-stone-900 text-base">Workspace Directory</h3>
                  <p className="text-xs text-stone-500">Monitor active user registrations or dispatch new email invites.</p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsInviteModalOpen(true)}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  Invite Member
                </Button>
              </div>

              {/* Members Database Table */}
              <div className="border border-stone-200 rounded-card overflow-hidden select-none">
                {isLoading ? (
                  <div className="p-8 text-center text-stone-500">
                    <div className="animate-spin w-6 h-6 border-2 border-orange-600 border-t-transparent rounded-full mx-auto mb-2"></div>
                    <p className="text-xs">Loading team members...</p>
                  </div>
                ) : users.length === 0 ? (
                  <div className="p-8 text-center text-stone-500">
                    <Users className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                    <p className="text-xs font-semibold">No team members found</p>
                  </div>
                ) : (
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                        <th className="py-2.5 px-4">Member Name</th>
                        <th className="py-2.5 px-4">Job Email</th>
                        <th className="py-2.5 px-4">System Role</th>
                        <th className="py-2.5 px-4">Account Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 text-xs">
                      {users.map((member) => (
                        <tr key={member._id} className="hover:bg-stone-50/30">
                          <td className="py-3 px-4 font-semibold text-stone-900 flex items-center gap-2.5">
                            <Avatar name={member.name} size="sm" />
                            {member.name}
                          </td>
                          <td className="py-3 px-4 text-stone-600">{member.email}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 border rounded-full text-[9px] font-bold capitalize ${
                              member.role === 'admin' 
                                ? 'bg-orange-50 border-orange-200 text-orange-700' 
                                : member.role === 'manager'
                                ? 'bg-blue-50 border-blue-200 text-blue-700'
                                : 'bg-stone-50 border-stone-200 text-stone-600'
                            }`}>
                              {member.role}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1 font-bold ${
                              member.isActive ? 'text-green-600' : 'text-amber-500'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                member.isActive ? 'bg-green-600' : 'bg-amber-500'
                              }`} />
                              {member.isActive ? 'Active' : 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ROLES & PERMISSIONS */}
          {activeTab === 'roles' && (
            <div className="space-y-6">
              <div className="border-b border-stone-100 pb-3 select-none">
                <h3 className="font-heading font-bold text-stone-900 text-base">Roles Permissions Matrix</h3>
                <p className="text-xs text-stone-500">Enable or disable function access checks for basic user role classifications.</p>
              </div>

              {/* Permission Matrix Table */}
              <div className="border border-stone-200 rounded-card overflow-hidden select-none">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200 text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                      <th className="py-3 px-5">System Modules Capability</th>
                      <th className="py-3 px-5 text-center">Administrator</th>
                      <th className="py-3 px-5 text-center">Manager</th>
                      <th className="py-3 px-5 text-center">Agent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-150 text-xs">
                    {permissions.map((p) => (
                      <tr key={p.id} className="hover:bg-stone-50/50">
                        <td className="py-3 px-5 font-semibold text-stone-800">{p.name}</td>
                        <td className="py-3 px-5 text-center">
                          <input
                            type="checkbox"
                            checked={p.admin}
                            onChange={() => handleTogglePermission(p.id, 'admin')}
                            className="w-4 h-4 rounded text-orange-600 border-stone-300 focus:ring-orange-500 cursor-pointer"
                          />
                        </td>
                        <td className="py-3 px-5 text-center">
                          <input
                            type="checkbox"
                            checked={p.manager}
                            onChange={() => handleTogglePermission(p.id, 'manager')}
                            className="w-4 h-4 rounded text-orange-600 border-stone-300 focus:ring-orange-500 cursor-pointer"
                          />
                        </td>
                        <td className="py-3 px-5 text-center">
                          <input
                            type="checkbox"
                            checked={p.agent}
                            onChange={() => handleTogglePermission(p.id, 'agent')}
                            className="w-4 h-4 rounded text-orange-600 border-stone-300 focus:ring-orange-500 cursor-pointer"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: NOTIFICATIONS PREFERENCES */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="border-b border-stone-100 pb-3 select-none">
                <h3 className="font-heading font-bold text-stone-900 text-base">Alert Configurations</h3>
                <p className="text-xs text-stone-500">Configure webhook dispatch channels, notifications triggers, and CRM alert rules.</p>
              </div>

              {notifSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-800 text-xs px-4 py-3 rounded-btn flex items-center gap-2 select-none animate-fadeIn">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Preferences saved successfully.</span>
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 hover:bg-stone-50 rounded-btn transition-colors cursor-pointer select-none"
                     onClick={() => setNotifPreferences({ ...notifPreferences, leadAssign: !notifPreferences.leadAssign })}>
                  <input
                    type="checkbox"
                    checked={notifPreferences.leadAssign}
                    onChange={() => {}}
                    className="mt-1 w-4 h-4 rounded text-orange-600 border-stone-300 focus:ring-orange-500 pointer-events-none"
                  />
                  <div>
                    <label className="text-xs font-semibold text-stone-900">Lead Assignment Alerts</label>
                    <p className="text-[10px] text-stone-500 mt-0.5">Receive immediate dashboard alerts when a new hot lead record is routed to your account.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 hover:bg-stone-50 rounded-btn transition-colors cursor-pointer select-none"
                     onClick={() => setNotifPreferences({ ...notifPreferences, slackAlert: !notifPreferences.slackAlert })}>
                  <input
                    type="checkbox"
                    checked={notifPreferences.slackAlert}
                    onChange={() => {}}
                    className="mt-1 w-4 h-4 rounded text-orange-600 border-stone-300 focus:ring-orange-500 pointer-events-none"
                  />
                  <div>
                    <label className="text-xs font-semibold text-stone-900">Slack Webhook Pipeline Integration</label>
                    <p className="text-[10px] text-stone-500 mt-0.5">Post an notification to #deals channel whenever a deal probability climbs above 70%.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 hover:bg-stone-50 rounded-btn transition-colors cursor-pointer select-none"
                     onClick={() => setNotifPreferences({ ...notifPreferences, smsReminder: !notifPreferences.smsReminder })}>
                  <input
                    type="checkbox"
                    checked={notifPreferences.smsReminder}
                    onChange={() => {}}
                    className="mt-1 w-4 h-4 rounded text-orange-600 border-stone-300 focus:ring-orange-500 pointer-events-none"
                  />
                  <div>
                    <label className="text-xs font-semibold text-stone-900">SMS Meeting Alerts</label>
                    <p className="text-[10px] text-stone-500 mt-0.5">Send a mobile SMS alert 30 minutes before high priority tasks and calendar callbacks.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 hover:bg-stone-50 rounded-btn transition-colors cursor-pointer select-none"
                     onClick={() => setNotifPreferences({ ...notifPreferences, dailyDigest: !notifPreferences.dailyDigest })}>
                  <input
                    type="checkbox"
                    checked={notifPreferences.dailyDigest}
                    onChange={() => {}}
                    className="mt-1 w-4 h-4 rounded text-orange-600 border-stone-300 focus:ring-orange-500 pointer-events-none"
                  />
                  <div>
                    <label className="text-xs font-semibold text-stone-900">Daily CRM Digest Feed</label>
                    <p className="text-[10px] text-stone-500 mt-0.5">Compile email reports containing pending pipeline status lists and campaign click-through rates.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 hover:bg-stone-50 rounded-btn transition-colors cursor-pointer select-none"
                     onClick={() => setNotifPreferences({ ...notifPreferences, slaWarning: !notifPreferences.slaWarning })}>
                  <input
                    type="checkbox"
                    checked={notifPreferences.slaWarning}
                    onChange={() => {}}
                    className="mt-1 w-4 h-4 rounded text-orange-600 border-stone-300 focus:ring-orange-500 pointer-events-none"
                  />
                  <div>
                    <label className="text-xs font-semibold text-stone-900">Support Ticket SLA Breach Warnings</label>
                    <p className="text-[10px] text-stone-500 mt-0.5">Flash red indicator bars and notify support managers when an open ticket enters "At Risk" phase.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 flex justify-end select-none">
                <Button
                  variant="primary"
                  onClick={handleSaveNotifications}
                  isLoading={isSavingNotif}
                >
                  Save Preferences
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Invite Member Modal Overlay */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white border border-stone-200 w-full max-w-md rounded-card shadow-2xl overflow-hidden animate-scaleUp">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-stone-100 flex justify-between items-center bg-stone-50">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-orange-600" />
                <h3 className="font-heading font-extrabold text-stone-900 text-sm">Invite Workspace Member</h3>
              </div>
              <button 
                onClick={() => setIsInviteModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 transition-colors focus:outline-none cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body form */}
            <form onSubmit={handleInviteMember} className="p-5 space-y-4 text-left">
              {inviteError && (
                <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3.5 py-2.5 rounded-btn flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{inviteError}</span>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-stone-700">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. John Smith"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  className="px-3.5 py-2 text-xs text-stone-950 placeholder-stone-400 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-stone-700">Company Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. john.smith@bytecrm.com"
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  className="px-3.5 py-2 text-xs text-stone-950 placeholder-stone-400 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-stone-700">System Role Access</label>
                <select
                  value={newMemberRole}
                  onChange={(e) => setNewMemberRole(e.target.value as 'admin' | 'manager' | 'agent')}
                  className="bg-stone-50 border border-stone-200 px-3 py-2 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full"
                >
                  <option value="agent">Agent (Standard permission check)</option>
                  <option value="manager">Manager (Pipeline control + Launch blasters)</option>
                  <option value="admin">Administrator (Complete Workspace owner)</option>
                </select>
              </div>

              {/* Modal footer actions */}
              <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                >
                  Send Invitation
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default SettingsPage;
