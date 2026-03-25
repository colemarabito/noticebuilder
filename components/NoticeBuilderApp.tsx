'use client';
import { useState, useEffect } from 'react';

type NoticeType = 'pay-or-quit' | 'termination' | 'violation' | 'entry' | 'rent-increase' | 'non-renewal';
interface LandlordProfile { name: string; company: string; address: string; phone: string; email: string; }
interface NoticeRecord { id: string; type: NoticeType; createdAt: string; tenantName: string; propertyAddress: string; data: Record<string, string>; }
interface NoticeForm { tenantName: string; propertyAddress: string; unit: string; [key: string]: string; }

const PROFILE_KEY = 'nb_profile';
const HISTORY_KEY = 'nb_history';

const NOTICE_TYPES: { type: NoticeType; label: string; statute: string; desc: string; color: string; }[] = [
  { type: 'pay-or-quit', label: '3-Day Notice to Pay or Vacate', statute: 'ORC § 1923.04', desc: 'Demand payment of past-due rent within 3 days', color: 'red' },
  { type: 'termination', label: '30-Day Notice to Terminate', statute: 'ORC § 5321.17', desc: 'End a month-to-month tenancy with 30 days notice', color: 'amber' },
  { type: 'violation', label: 'Notice of Lease Violation', statute: 'ORC § 5321.11', desc: '30-day notice to cure a lease violation', color: 'orange' },
  { type: 'entry', label: 'Notice of Entry', statute: 'ORC § 5321.04(A)(8)', desc: '24-hour advance notice before entering unit', color: 'blue' },
  { type: 'rent-increase', label: 'Rent Increase Notice', statute: 'ORC § 5321.17', desc: '30-day notice of rent increase for month-to-month', color: 'purple' },
  { type: 'non-renewal', label: 'Notice of Non-Renewal', statute: 'ORC § 5321.17', desc: 'Notify tenant lease will not be renewed', color: 'slate' },
];

function getProfile(): LandlordProfile {
  if (typeof window === 'undefined') return { name: '', company: '', address: '', phone: '', email: '' };
  const d = localStorage.getItem(PROFILE_KEY);
  return d ? JSON.parse(d) : { name: '', company: '', address: '', phone: '', email: '' };
}
function getHistory(): NoticeRecord[] {
  if (typeof window === 'undefined') return [];
  const d = localStorage.getItem(HISTORY_KEY);
  return d ? JSON.parse(d) : [];
}

function generateNoticeHtml(type: NoticeType, form: NoticeForm, profile: LandlordProfile): string {
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const addr = `${form.propertyAddress}${form.unit ? `, Unit ${form.unit}` : ''}`;
  const landlordBlock = `${profile.company ? profile.company + '<br>' : ''}${profile.name}<br>${profile.address}<br>${profile.phone}${profile.email ? '<br>' + profile.email : ''}`;

  const styles = `body{font-family:-apple-system,sans-serif;max-width:700px;margin:40px auto;color:#111;font-size:14px;line-height:1.7}@media print{body{margin:20px}}h1{font-size:18px;text-align:center;text-transform:uppercase;letter-spacing:1px}`;

  let body = '';
  switch (type) {
    case 'pay-or-quit':
      const deadline = new Date(); deadline.setDate(deadline.getDate() + 3);
      body = `<h1>Three-Day Notice to Pay Rent or Vacate</h1>
<p style="text-align:right">${date}</p>
<p><strong>To:</strong> ${form.tenantName}<br><strong>Property:</strong> ${addr}</p>
<p>You are hereby notified that you are in default of your rental agreement for the above-referenced premises. As of this date, you owe the following past-due rent:</p>
<table style="width:100%;border-collapse:collapse;margin:16px 0"><tr style="background:#f1f5f9"><th style="text-align:left;padding:8px;border:1px solid #e5e7eb">Period</th><th style="text-align:right;padding:8px;border:1px solid #e5e7eb">Amount</th></tr>
<tr><td style="padding:8px;border:1px solid #e5e7eb">${form.period || 'Current month'}</td><td style="text-align:right;padding:8px;border:1px solid #e5e7eb">${form.amount ? '$' + Number(form.amount).toLocaleString() : '$___'}</td></tr>
${form.lateFees ? `<tr><td style="padding:8px;border:1px solid #e5e7eb">Late fees</td><td style="text-align:right;padding:8px;border:1px solid #e5e7eb">$${Number(form.lateFees).toLocaleString()}</td></tr>` : ''}
</table>
<p><strong>DEMAND IS HEREBY MADE</strong> that you pay the total amount owed within <strong>three (3) days</strong> of service of this notice (by <strong>${deadline.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>), or vacate and surrender possession of the premises.</p>
<p>If you fail to pay or vacate within the three-day period, legal proceedings may be initiated against you to recover possession of the premises, past-due rent, court costs, and attorney fees as permitted under Ohio law.</p>
<p>Pursuant to Ohio Revised Code § 1923.04, this notice serves as the required demand for possession.</p>`;
      break;
    case 'termination':
      const termDate = new Date(); termDate.setDate(termDate.getDate() + 30);
      body = `<h1>Thirty-Day Notice to Terminate Tenancy</h1>
<p style="text-align:right">${date}</p>
<p><strong>To:</strong> ${form.tenantName}<br><strong>Property:</strong> ${addr}</p>
<p>You are hereby notified that your month-to-month tenancy at the above-referenced premises is being terminated.</p>
<p>Pursuant to Ohio Revised Code § 5321.17, you are required to vacate and surrender possession of the premises on or before <strong>${form.terminationDate || termDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>.</p>
<p>Please ensure that:</p>
<ul><li>All personal property is removed from the premises</li><li>The unit is left in clean, broom-swept condition</li><li>All keys are returned to the landlord</li><li>A forwarding address is provided for security deposit return</li></ul>
<p>${form.reason ? `<strong>Reason:</strong> ${form.reason}` : ''}</p>
<p>Your security deposit will be handled in accordance with ORC § 5321.16.</p>`;
      break;
    case 'violation':
      const cureDate = new Date(); cureDate.setDate(cureDate.getDate() + 30);
      body = `<h1>Notice of Lease Violation</h1>
<p style="text-align:right">${date}</p>
<p><strong>To:</strong> ${form.tenantName}<br><strong>Property:</strong> ${addr}</p>
<p>You are hereby notified that you are in violation of the terms of your rental agreement for the above-referenced premises.</p>
<p><strong>Nature of Violation:</strong></p>
<p style="padding:12px;background:#fef2f2;border:1px solid #fecaca;border-radius:6px">${form.violation || '[Description of violation]'}</p>
${form.leaseClause ? `<p><strong>Lease Provision Violated:</strong> ${form.leaseClause}</p>` : ''}
<p>Pursuant to Ohio Revised Code § 5321.11, you have <strong>thirty (30) days</strong> from the date of service of this notice (until <strong>${form.cureDeadline || cureDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>) to remedy this violation.</p>
<p>If the violation is not cured within the 30-day period, the landlord may terminate the rental agreement and initiate legal proceedings to recover possession of the premises.</p>`;
      break;
    case 'entry':
      body = `<h1>Notice of Entry</h1>
<p style="text-align:right">${date}</p>
<p><strong>To:</strong> ${form.tenantName}<br><strong>Property:</strong> ${addr}</p>
<p>Pursuant to Ohio Revised Code § 5321.04(A)(8), this notice is to inform you that the landlord or their authorized agent will need to enter your unit on:</p>
<p style="font-size:18px;font-weight:700;text-align:center;padding:16px;background:#eff6ff;border-radius:8px">${form.entryDate || '[Date]'} at ${form.entryTime || '[Time]'}</p>
<p><strong>Purpose of Entry:</strong> ${form.purpose || '[Purpose]'}</p>
<p>Ohio law requires landlords to provide reasonable notice (minimum 24 hours) before entering a rental unit, except in cases of emergency. Your cooperation is appreciated.</p>
<p>If this time is inconvenient, please contact us to arrange an alternative time.</p>`;
      break;
    case 'rent-increase':
      body = `<h1>Notice of Rent Increase</h1>
<p style="text-align:right">${date}</p>
<p><strong>To:</strong> ${form.tenantName}<br><strong>Property:</strong> ${addr}</p>
<p>This notice is to inform you that your monthly rent will be adjusted as follows:</p>
<table style="width:100%;border-collapse:collapse;margin:16px 0">
<tr><td style="padding:8px;border:1px solid #e5e7eb">Current Monthly Rent</td><td style="text-align:right;padding:8px;border:1px solid #e5e7eb;font-weight:700">${form.currentRent ? '$' + Number(form.currentRent).toLocaleString() : '$___'}</td></tr>
<tr><td style="padding:8px;border:1px solid #e5e7eb">New Monthly Rent</td><td style="text-align:right;padding:8px;border:1px solid #e5e7eb;font-weight:700;color:#7c3aed">${form.newRent ? '$' + Number(form.newRent).toLocaleString() : '$___'}</td></tr>
<tr><td style="padding:8px;border:1px solid #e5e7eb">Effective Date</td><td style="text-align:right;padding:8px;border:1px solid #e5e7eb;font-weight:700">${form.effectiveDate || '[Date]'}</td></tr>
</table>
<p>Pursuant to Ohio Revised Code § 5321.17, this notice is being provided at least 30 days before the effective date of the rent increase.</p>
<p>If you have any questions or would like to discuss this change, please contact us.</p>`;
      break;
    case 'non-renewal':
      body = `<h1>Notice of Non-Renewal of Lease</h1>
<p style="text-align:right">${date}</p>
<p><strong>To:</strong> ${form.tenantName}<br><strong>Property:</strong> ${addr}</p>
<p>This notice is to inform you that your lease for the above-referenced premises, which expires on <strong>${form.leaseEndDate || '[Date]'}</strong>, will <strong>not be renewed</strong>.</p>
<p>You are required to vacate and surrender possession of the premises on or before <strong>${form.moveOutDate || form.leaseEndDate || '[Date]'}</strong>.</p>
<p>Please ensure that:</p>
<ul><li>All personal property is removed from the premises by the move-out date</li><li>The unit is left in clean condition</li><li>All keys, garage remotes, and access devices are returned</li><li>A forwarding address is provided for your security deposit return</li></ul>
<p>Your security deposit will be processed in accordance with ORC § 5321.16 within 30 days of your move-out date.</p>`;
      break;
  }

  return `<!DOCTYPE html><html><head><title>Notice - ${form.tenantName}</title><style>${styles}</style></head><body>
${body}
<div style="margin-top:40px"><p>${landlordBlock}</p></div>
<div style="margin-top:32px;border-top:1px solid #e5e7eb;padding-top:16px">
<p><strong>Proof of Service</strong></p>
<p>Date Served: _________________ &nbsp; Method: ☐ Hand delivery &nbsp; ☐ Posted on door &nbsp; ☐ Certified mail</p>
<p>Served by: _________________________________ &nbsp; Signature: _________________________________</p>
</div>
<p style="font-size:10px;color:#9ca3af;margin-top:40px">Generated by NoticeBuilder. This is a template — consult with an attorney for your specific situation.</p>
</body></html>`;
}

export default function NoticeBuilderApp() {
  const [profile, setProfile] = useState<LandlordProfile>({ name: '', company: '', address: '', phone: '', email: '' });
  const [history, setHistory] = useState<NoticeRecord[]>([]);
  const [selectedType, setSelectedType] = useState<NoticeType | null>(null);
  const [form, setForm] = useState<NoticeForm>({ tenantName: '', propertyAddress: '', unit: '' });
  const [showProfile, setShowProfile] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setProfile(getProfile()); setHistory(getHistory()); setMounted(true); }, []);

  const saveProfile = () => { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); setShowProfile(false); };
  const saveHistory = (h: NoticeRecord[]) => { setHistory(h); localStorage.setItem(HISTORY_KEY, JSON.stringify(h)); };

  const updateForm = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  const generate = () => {
    if (!selectedType) return;
    const html = generateNoticeHtml(selectedType, form, profile);
    const record: NoticeRecord = { id: crypto.randomUUID(), type: selectedType, createdAt: new Date().toISOString(), tenantName: form.tenantName, propertyAddress: form.propertyAddress, data: form };
    saveHistory([record, ...history]);
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); w.setTimeout(() => w.print(), 300); }
  };

  const reprint = (record: NoticeRecord) => {
    const html = generateNoticeHtml(record.type, record.data as unknown as NoticeForm, profile);
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); }
  };

  if (!mounted) return null;

  const typeInfo = selectedType ? NOTICE_TYPES.find(n => n.type === selectedType) : null;

  const fieldInput = (label: string, key: string, type = 'text', hint?: string) => (
    <div key={key}>
      <label className="block text-xs font-medium text-slate-500 mb-1 uppercase">{label}</label>
      {type === 'textarea' ? (
        <textarea className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm h-24" value={form[key] || ''} onChange={e => updateForm(key, e.target.value)} />
      ) : (
        <input type={type} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" value={form[key] || ''} onChange={e => updateForm(key, e.target.value)} />
      )}
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </div>
  );

  const renderFields = () => {
    if (!selectedType) return null;
    const common = [fieldInput('Tenant Name', 'tenantName'), fieldInput('Property Address', 'propertyAddress'), fieldInput('Unit', 'unit')];
    switch (selectedType) {
      case 'pay-or-quit': return [...common, fieldInput('Past Due Period', 'period', 'text', 'e.g., "March 2026"'), fieldInput('Amount Owed', 'amount', 'number'), fieldInput('Late Fees', 'lateFees', 'number')];
      case 'termination': return [...common, fieldInput('Termination Date', 'terminationDate', 'date', 'Must be at least 30 days out and at end of rental period'), fieldInput('Reason (optional)', 'reason', 'textarea')];
      case 'violation': return [...common, fieldInput('Description of Violation', 'violation', 'textarea'), fieldInput('Lease Clause Violated', 'leaseClause'), fieldInput('Cure Deadline', 'cureDeadline', 'date', '30 days from service for most violations')];
      case 'entry': return [...common, fieldInput('Entry Date', 'entryDate', 'date'), fieldInput('Entry Time', 'entryTime', 'time'), fieldInput('Purpose', 'purpose', 'text', 'e.g., Repair, Inspection, Showing')];
      case 'rent-increase': return [...common, fieldInput('Current Monthly Rent', 'currentRent', 'number'), fieldInput('New Monthly Rent', 'newRent', 'number'), fieldInput('Effective Date', 'effectiveDate', 'date', 'Must be at least 30 days from notice for month-to-month')];
      case 'non-renewal': return [...common, fieldInput('Lease End Date', 'leaseEndDate', 'date'), fieldInput('Move-Out Date', 'moveOutDate', 'date')];
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">NoticeBuilder</h1>
            <p className="text-slate-500 text-sm">Ohio-compliant landlord legal notices</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowHistory(!showHistory)} className="text-sm text-slate-600 hover:text-slate-800 border border-slate-300 px-3 py-1.5 rounded-lg">History ({history.length})</button>
            <button onClick={() => setShowProfile(!showProfile)} className="text-sm text-slate-600 hover:text-slate-800 border border-slate-300 px-3 py-1.5 rounded-lg">Profile</button>
          </div>
        </div>

        {showProfile && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
            <h2 className="font-semibold mb-4">Landlord Profile</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="block text-xs font-medium text-slate-500 mb-1 uppercase">Name</label><input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} /></div>
              <div><label className="block text-xs font-medium text-slate-500 mb-1 uppercase">Company</label><input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" value={profile.company} onChange={e => setProfile({...profile, company: e.target.value})} /></div>
              <div><label className="block text-xs font-medium text-slate-500 mb-1 uppercase">Address</label><input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" value={profile.address} onChange={e => setProfile({...profile, address: e.target.value})} /></div>
              <div><label className="block text-xs font-medium text-slate-500 mb-1 uppercase">Phone</label><input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} /></div>
              <div><label className="block text-xs font-medium text-slate-500 mb-1 uppercase">Email</label><input className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} /></div>
            </div>
            <button onClick={saveProfile} className="mt-4 bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-700">Save Profile</button>
          </div>
        )}

        {showHistory && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
            <h2 className="font-semibold mb-4">Notice History</h2>
            {history.length === 0 ? <p className="text-slate-400 text-sm">No notices generated yet.</p> : (
              <div className="space-y-2">
                {history.map(h => (
                  <div key={h.id} className="flex items-center justify-between border border-slate-200 rounded-lg p-3">
                    <div>
                      <p className="font-medium text-sm">{NOTICE_TYPES.find(n => n.type === h.type)?.label}</p>
                      <p className="text-xs text-slate-500">{h.tenantName} &middot; {h.propertyAddress} &middot; {new Date(h.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => reprint(h)} className="text-blue-600 hover:text-blue-700 text-sm">Reprint</button>
                      <button onClick={() => saveHistory(history.filter(x => x.id !== h.id))} className="text-slate-400 hover:text-red-500 text-sm">&times;</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!selectedType ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {NOTICE_TYPES.map(n => (
              <button key={n.type} onClick={() => { setSelectedType(n.type); setForm({ tenantName: '', propertyAddress: '', unit: '' }); }} className="bg-white rounded-xl border border-slate-200 p-6 text-left hover:border-amber-400 hover:shadow-md transition">
                <h3 className="font-semibold text-slate-900 mb-1">{n.label}</h3>
                <p className="text-xs text-amber-700 font-mono mb-2">{n.statute}</p>
                <p className="text-sm text-slate-500">{n.desc}</p>
              </button>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-semibold text-lg">{typeInfo?.label}</h2>
                <p className="text-xs text-amber-700 font-mono">{typeInfo?.statute}</p>
              </div>
              <button onClick={() => setSelectedType(null)} className="text-slate-500 hover:text-slate-800 text-sm">&larr; Back</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {renderFields()}
            </div>
            <div className="flex justify-end mt-6 gap-3">
              <button onClick={() => setSelectedType(null)} className="text-slate-500 hover:text-slate-800 text-sm">Cancel</button>
              <button onClick={generate} className="bg-amber-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-amber-700">Generate & Print</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
