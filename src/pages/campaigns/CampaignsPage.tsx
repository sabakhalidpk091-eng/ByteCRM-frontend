import React, { useState, useMemo, useEffect } from 'react';
import { useCampaignsStore, type Campaign, type DripStep } from '../../stores/campaignsStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import api from '../../services/api';
import {
  Megaphone, Plus, BarChart3, Mail, Smartphone, Trash2, Play,
  Clock, ArrowLeft, Layers, Save, Check, AlertCircle,
} from 'lucide-react';

export const CampaignsPage: React.FC = () => {
  const { campaigns, fetchCampaigns, addCampaign, deleteCampaign, launchCampaign } = useCampaignsStore();

  const [viewMode, setViewMode] = useState<'list' | 'build'>('list');
  const [name, setName] = useState('');
  const [type, setType] = useState<'Email' | 'SMS'>('Email');
  const [senderEmail, setSenderEmail] = useState('');
  const [audienceFilter, setAudienceFilter] = useState('All Contacts');
  const [scheduleDate, setScheduleDate] = useState('');
  const [dripSteps, setDripSteps] = useState<DripStep[]>([]);
  const [validationError, setValidationError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const stats = useMemo(() => {
    const total = campaigns.length;
    const sent = campaigns.filter((c) => c.status === 'Sent');
    const totalSentCount = campaigns.reduce((acc, c) => acc + (c.sentCount || 0), 0);
    
    // ✅ FIXED: Safe calculation with fallback
    const avgOpen = sent.length > 0
      ? (sent.reduce((acc, c) => acc + (c.openRate || 0), 0) / sent.length).toFixed(1)
      : '0.0';
    
    const avgClick = sent.length > 0
      ? (sent.reduce((acc, c) => acc + (c.clickRate || 0), 0) / sent.length).toFixed(1)
      : '0.0';
    
    return { total, totalSentCount, avgOpen, avgClick };
  }, [campaigns]);

  const handleCreateNewClick = () => {
    setName('');
    setType('Email');
    setSenderEmail('');
    setAudienceFilter('All Contacts');
    setScheduleDate('');
    setDripSteps([]);
    setValidationError('');
    setViewMode('build');
  };

  const handleAddEmailStep = () => {
    setDripSteps((prev) => [
      ...prev,
      { id: `stp_local_${Date.now()}`, type: 'Email', subject: '', content: '' },
    ]);
  };

  const handleAddDelayStep = () => {
    setDripSteps((prev) => [
      ...prev,
      { id: `stp_local_${Date.now()}`, type: 'Delay', delayDays: 1 },
    ]);
  };

  const handleRemoveStep = (id: string) => {
    setDripSteps((prev) => prev.filter((s) => s.id !== id));
  };

  const handleStepChange = (id: string, updatedFields: Partial<DripStep>) => {
    setDripSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...updatedFields } : s)));
  };

  const handleSaveCampaign = async (isLaunch: boolean) => {
    if (!name.trim()) {
      setValidationError('Campaign Name is required.');
      return;
    }

    if (type === 'Email' && dripSteps.length === 0 && isLaunch) {
      setValidationError('At least one Email Step is required to launch a campaign.');
      return;
    }

    if (type === 'Email' && dripSteps.length > 0) {
      const emptyStep = dripSteps.find((s) => {
        if (s.type === 'Email' && (!s.subject?.trim() || !s.content?.trim())) return true;
        if (s.type === 'Delay' && (!s.delayDays || s.delayDays <= 0)) return true;
        return false;
      });
      if (emptyStep) {
        setValidationError('Please configure all fields inside your drip sequence stages.');
        return;
      }
    }

    setIsSaving(true);
    setValidationError('');

    try {
      const firstEmailStep = dripSteps.find((s) => s.type === 'Email');

      // Step 1: Campaign create karo
      const campaignId = await addCampaign({
        name: name.trim(),
        type,
        status: 'Draft',
        audience: {},  // Send empty object - backend will fetch all active contacts
        audienceFilter,
        scheduleDate: scheduleDate || undefined,
        senderEmail: senderEmail || undefined,
        sentCount: 0,
        openRate: 0,
        clickRate: 0,
        dripSteps: [],
        subject: firstEmailStep?.subject || '',
        body: firstEmailStep?.content || '',
      } as any);

      // Step 2: Sare steps save karo (Email + Delay dono)
      let order = 1;
      for (const step of dripSteps) {
        if (step.type === 'Email') {
          await api.post(`/api/campaigns/${campaignId}/steps`, {
            order: order++,
            delayDays: 0,
            subject: step.subject,
            body: step.content,
          });
        } else if (step.type === 'Delay') {
          await api.post(`/api/campaigns/${campaignId}/steps`, {
            order: order++,
            delayDays: step.delayDays || 1,
            subject: null,
            body: null,
          });
        }
      }

      // Step 3: Sab steps save hone ke BAAD launch karo
      if (isLaunch) {
        await launchCampaign(campaignId);
        alert('Campaign launched! Emails are being sent.');
      }

      await fetchCampaigns();
      setViewMode('list');
    } catch (error: any) {
      setValidationError(
        error?.response?.data?.message || error?.message || 'Failed to save campaign.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleLaunchDraftNow = async (id: string) => {
    try {
      await launchCampaign(id);
      alert('Campaign launched! Emails are being sent.');
      await fetchCampaigns();
    } catch (error: any) {
      alert(error?.response?.data?.message || error?.message || 'Failed to launch campaign.');
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this campaign?')) {
      deleteCampaign(id);
    }
  };

  const getStatusBadge = (status: Campaign['status']) => {
    switch (status) {
      case 'Draft': return 'bg-stone-100 text-stone-600 border-stone-200';
      case 'Scheduled': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Sending': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Sent': return 'bg-green-50 text-green-700 border-green-100';
      default: return 'bg-stone-50 text-stone-600 border-stone-200';
    }
  };

  return (
    <div className="space-y-6 text-left select-none">
      {viewMode === 'list' ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-heading font-extrabold text-stone-950 tracking-tight flex items-center gap-2">
                <Megaphone className="w-6 h-6 text-orange-600" />
                Marketing Campaigns
              </h2>
              <p className="text-sm text-stone-500">
                Manage contact drip newsletters, SMS campaign blasts, and review customer click rates.
              </p>
            </div>
            <Button variant="primary" onClick={handleCreateNewClick} leftIcon={<Plus className="w-4 h-4" />}>
              Create Campaign
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-stone-200 rounded-card p-5 shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 border border-orange-100/50 flex items-center justify-center shrink-0">
                <Megaphone className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Total Campaigns</p>
                <p className="text-xl font-extrabold text-stone-900 mt-0.5">{stats.total}</p>
              </div>
            </div>
            <div className="bg-white border border-stone-200 rounded-card p-5 shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 border border-blue-100/50 flex items-center justify-center shrink-0">
                <Play className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Total Sent Blasts</p>
                <p className="text-xl font-extrabold text-stone-900 mt-0.5">{stats.totalSentCount.toLocaleString()}</p>
              </div>
            </div>
            <div className="bg-white border border-stone-200 rounded-card p-5 shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-green-50 text-green-600 border border-green-100/50 flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Avg Open Rate</p>
                <p className="text-xl font-extrabold text-stone-900 mt-0.5">{stats.avgOpen}%</p>
              </div>
            </div>
            <div className="bg-white border border-stone-200 rounded-card p-5 shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 border border-purple-100/50 flex items-center justify-center shrink-0">
                <Plus className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Avg Click Rate</p>
                <p className="text-xl font-extrabold text-stone-900 mt-0.5">{stats.avgClick}%</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-card shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                    <th className="py-3 px-5">Campaign Details</th>
                    <th className="py-3 px-5">Channel</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5">Audience Segment</th>
                    <th className="py-3 px-5">Delivered</th>
                    <th className="py-3 px-5">Open Rate</th>
                    <th className="py-3 px-5">Click Rate</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {campaigns.map((c) => (
                    <tr key={c.id} className="hover:bg-stone-50/30 transition-colors">
                      <td className="py-4 px-5">
                        <div>
                          <p className="font-semibold text-stone-900 text-xs sm:text-sm">{c.name}</p>
                          <p className="text-[10px] text-stone-400 mt-0.5">
                            Created {new Date(c.createdAt).toLocaleDateString()} •{' '}
                            {(c.dripSteps?.length || 0)} sequence steps
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <span className="flex items-center gap-1.5 text-xs text-stone-700 font-semibold">
                          {c.type === 'Email' ? (
                            <><Mail className="w-3.5 h-3.5 text-orange-500" />Email</>
                          ) : (
                            <><Smartphone className="w-3.5 h-3.5 text-blue-500" />SMS</>
                          )}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <span className={`px-2 py-0.5 border rounded text-[9px] font-bold uppercase tracking-wider ${getStatusBadge(c.status)}`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <span className="text-xs font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded border border-stone-200/50">
                          {c.audienceFilter}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <span className="text-xs text-stone-850 font-bold">
                          {(c.sentCount || 0).toLocaleString()}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        {c.status === 'Sent' ? (
                          <div className="w-full flex items-center gap-2">
                            <span className="text-xs font-bold text-stone-800">{c.openRate}%</span>
                            <div className="w-12 bg-stone-100 h-1.5 rounded-full overflow-hidden border border-stone-200">
                              <div className="bg-green-500 h-full" style={{ width: `${c.openRate}%` }} />
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-stone-400">—</span>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        {c.status === 'Sent' ? (
                          <div className="w-full flex items-center gap-2">
                            <span className="text-xs font-bold text-stone-800">{c.clickRate}%</span>
                            <div className="w-12 bg-stone-100 h-1.5 rounded-full overflow-hidden border border-stone-200">
                              <div className="bg-blue-500 h-full" style={{ width: `${c.clickRate}%` }} />
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-stone-400">—</span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <div className="flex justify-end gap-1.5">
                          {(c.status === 'Draft' || c.status === 'Scheduled') && (
                            <button
                              onClick={() => handleLaunchDraftNow(c.id)}
                              className="p-1 hover:bg-orange-50 rounded text-orange-600 hover:text-orange-700 transition-colors"
                              title="Launch campaign now"
                            >
                              <Play className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(c.id)}
                            className="p-1 hover:bg-red-50 rounded text-stone-400 hover:text-red-600 transition-colors"
                            title="Delete campaign"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white border border-stone-200 rounded-card p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
            <button
              onClick={() => setViewMode('list')}
              className="p-2 border border-stone-200 hover:bg-stone-50 text-stone-600 hover:text-stone-900 rounded-btn transition-colors cursor-pointer focus:outline-none"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">
                Campaign Creator Wizard
              </span>
              <h3 className="text-xl font-heading font-extrabold text-stone-950 tracking-tight leading-snug">
                Configure Marketing Blast Sequence
              </h3>
            </div>
          </div>

          <div className="space-y-5 text-left max-w-4xl">
            {validationError && (
              <div className="bg-red-50 border border-red-150 p-3 rounded-card text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                {validationError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Input
                label="Campaign Name"
                placeholder="e.g. Q3 Cloud Upgrade Special Discount Newsletter"
                isRequired
                value={name}
                onChange={(e) => { setName(e.target.value); setValidationError(''); }}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-stone-700">Campaign Channel</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                >
                  <option value="Email">📧 Drip Email Campaign</option>
                  <option value="SMS">💬 SMS Blast</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Input
                label="Sender Email Address"
                type="email"
                placeholder="e.g. noreply@company.com"
                value={senderEmail}
                onChange={(e) => { setSenderEmail(e.target.value); setValidationError(''); }}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-stone-700">Target Audience Segment</label>
                <select
                  value={audienceFilter}
                  onChange={(e) => setAudienceFilter(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                >
                  <option value="All Contacts">All Contacts</option>
                  <option value="Hot Leads">Hot Leads (Score &gt;= 70)</option>
                  <option value="Cold Leads">Cold Leads (Score &lt; 40)</option>
                  <option value="Enterprise Accounts">Enterprise Accounts</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-stone-700">
                  Schedule Launch Time (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                />
                <span className="text-[10px] text-stone-400 font-medium">
                  Leave blank to launch instantly on submit.
                </span>
              </div>
            </div>

            {type === 'Email' ? (
              <div className="pt-4 border-t border-stone-100 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-orange-600" />
                      Drip Sequence Workflow
                    </h4>
                    <p className="text-[10px] text-stone-400">
                      Configure automated delay wait periods and follow-up templates.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={handleAddEmailStep} leftIcon={<Plus className="w-3.5 h-3.5" />}>
                      Add Email Step
                    </Button>
                    <Button variant="secondary" size="sm" onClick={handleAddDelayStep} leftIcon={<Clock className="w-3.5 h-3.5" />}>
                      Add Delay Wait
                    </Button>
                  </div>
                </div>

                <div className="space-y-4 bg-stone-50 border border-stone-200/60 p-5 rounded-card">
                  {dripSteps.length > 0 ? (
                    dripSteps.map((step, idx) => (
                      <div
                        key={step.id}
                        className="bg-white border border-stone-200 rounded-card p-4 shadow-sm relative group flex items-start gap-4 text-left"
                      >
                        <button
                          onClick={() => handleRemoveStep(step.id)}
                          className="absolute top-4 right-4 text-stone-400 hover:text-red-600 p-1 hover:bg-red-50 rounded-btn transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <div className="w-8 h-8 rounded-full bg-stone-100 text-stone-700 font-bold text-xs flex items-center justify-center shrink-0 border">
                          {idx + 1}
                        </div>
                        {step.type === 'Email' ? (
                          <div className="flex-1 space-y-3 min-w-0 pr-6">
                            <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded border border-orange-100 uppercase tracking-wider">
                              Email Step
                            </span>
                            <div className="space-y-3">
                              <input
                                type="text"
                                placeholder="Email Subject Line"
                                value={step.subject || ''}
                                onChange={(e) => handleStepChange(step.id, { subject: e.target.value })}
                                className="w-full bg-white border border-stone-200 px-3.5 py-1.5 rounded-btn text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-orange-500"
                              />
                              <textarea
                                rows={3}
                                placeholder="Compose message body..."
                                value={step.content || ''}
                                onChange={(e) => handleStepChange(step.id, { content: e.target.value })}
                                className="w-full bg-white border border-stone-200 px-3.5 py-1.5 rounded-btn text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 resize-none"
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="flex-1 space-y-2 min-w-0 pr-6">
                            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 uppercase tracking-wider">
                              Delay Wait Period
                            </span>
                            <div className="flex items-center gap-3.5">
                              <span className="text-xs text-stone-500">Wait for</span>
                              <input
                                type="number"
                                min={1}
                                value={step.delayDays || 1}
                                onChange={(e) =>
                                  handleStepChange(step.id, { delayDays: Math.max(1, parseInt(e.target.value) || 1) })
                                }
                                className="w-20 bg-white border border-stone-200 px-3 py-1 rounded-btn text-xs text-stone-900 focus:outline-none focus:border-orange-500 text-center"
                              />
                              <span className="text-xs text-stone-500">days before continuing sequence execution.</span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 text-stone-400">
                      <Layers className="w-10 h-10 text-stone-300 stroke-[1.5] mx-auto mb-2" />
                      <p className="text-xs">No sequence stages built yet. Click "Add Email Step" to start.</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 bg-orange-50/50 border border-orange-100 rounded-card flex gap-3 text-xs text-stone-700">
                <Megaphone className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">SMS Blast Channel Selected</p>
                  <p className="text-stone-500 mt-1">
                    SMS blasts do not support multi-step drip scheduling. The target audience will
                    receive a single text alert at the scheduled launch time.
                  </p>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-stone-150 flex justify-between select-none">
              <Button variant="secondary" onClick={() => setViewMode('list')}>
                Cancel
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => handleSaveCampaign(false)}
                  leftIcon={<Save className="w-4 h-4" />}
                  disabled={isSaving}
                >
                  Save as Draft
                </Button>
                <Button
                  variant="primary"
                  onClick={() => handleSaveCampaign(true)}
                  leftIcon={<Check className="w-4 h-4" />}
                  disabled={isSaving}
                >
                  {isSaving ? 'Launching...' : scheduleDate ? 'Schedule Launch' : 'Launch Campaign'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CampaignsPage;