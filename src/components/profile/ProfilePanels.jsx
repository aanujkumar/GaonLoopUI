import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api';
import { useApp } from '../../context/AppContext';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import Button from '../common/Button';
import VerifiedBadges from '../common/VerifiedBadges';
import { useConfirm } from '../common/ConfirmDialog';

const TONE = { pending: 'orange', approved: 'green', rejected: 'red' };

function Completion({ user }) {
  const { tr } = useApp();
  const steps = [[!!user.photoUrl, tr('Add a photo', 'फोटो जोड़ें')], [!!user.village, tr('Add your village', 'गाँव जोड़ें')], [!!user.phone, tr('Add mobile number', 'मोबाइल नंबर जोड़ें')],
    [user.phoneVerified, tr('Verify mobile', 'मोबाइल सत्यापित करें')], [!!user.bio, tr('Write a short bio', 'छोटा परिचय लिखें')]];
  const done = steps.filter(([ok]) => ok).length, pct = Math.round((done / steps.length) * 100);
  return (
    <div className="card-box wide">
      <div className="lrow"><b>{tr('Profile completion', 'प्रोफ़ाइल पूर्णता')}</b><b>{pct}%</b></div>
      <div className="meter"><i style={{ width: `${pct}%` }} /></div>
      {pct < 100 && <small>{tr('To do', 'बाकी')}: {steps.filter(([ok]) => !ok).map(([, l]) => l).join(' · ')}</small>}
    </div>
  );
}

function PhotoBio() {
  const { user, refreshUser, notify, tr } = useApp();
  const [bio, setBio] = useState(user.bio || '');
  const [busy, setBusy] = useState(false);
  const upload = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.size > 3 * 1024 * 1024) return notify(tr('Only JPG, PNG, WEBP or GIF up to 3 MB', 'सिर्फ JPG, PNG, WEBP या GIF (3 MB तक)'));
    const fd = new FormData(); fd.append('image', file); setBusy(true);
    try { await api('/profile/photo', { method: 'POST', form: fd }); await refreshUser(); notify(tr('Photo updated ✓', 'फोटो बदली ✓')); } catch (er) { notify(er.message); }
    setBusy(false);
  };
  const saveBio = async () => { try { await api('/profile/extras', { method: 'PUT', body: { bio, privacy: user.privacy } }); await refreshUser(); notify(tr('Saved ✓', 'सहेजा ✓')); } catch (er) { notify(er.message); } };
  return (
    <div className="card-box wide profile-photo">
      <Avatar name={user.name} photoUrl={user.photoUrl} size={84} />
      <div className="form">
        <label className="btn ghost sm">{busy ? '…' : `📷 ${tr('Change photo', 'फोटो बदलें')}`}<input type="file" hidden accept="image/jpeg,image/png,image/webp,image/gif" onChange={upload} disabled={busy} /></label>
        <label>{tr('About me', 'मेरे बारे में')}<textarea rows={2} maxLength={300} value={bio} onChange={(e) => setBio(e.target.value)} /></label>
        <div><Button className="sm" onClick={saveBio}>{tr('Save', 'सहेजें')}</Button></div>
      </div>
    </div>
  );
}

function Verification() {
  const { user, refreshUser, notify, tr } = useApp();
  const [reqs, setReqs] = useState([]);
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(null);
  const [idForm, setIdForm] = useState(null); // null | {kind, docType, note, file}
  const load = useCallback(() => api('/verify/mine').then(setReqs).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const pend = (k) => reqs.find((x) => x.kind === k && x.status === 'pending');
  const last = (k) => reqs.find((x) => x.kind === k);

  const sendOtp = async () => {
    try { const r = await api('/verify/mobile/request', { method: 'POST' }); setSent(r.channel); notify(r.channel === 'console' ? tr('No SMS provider is configured: the code is printed in the server console.', 'SMS सेवा जुड़ी नहीं है: कोड सर्वर कंसोल में छपा है।') : tr('Code sent ✓', 'कोड भेजा ✓')); }
    catch (e) { notify(e.message); }
  };
  const confirmOtp = async (e) => { e.preventDefault(); try { await api('/verify/mobile/confirm', { method: 'POST', body: { code } }); await refreshUser(); setSent(null); setCode(''); notify(tr('Mobile verified ✓', 'मोबाइल सत्यापित ✓')); } catch (er) { notify(er.message); } };
  const submitDoc = async (e) => {
    e.preventDefault();
    const fd = new FormData(); fd.append('kind', idForm.kind); fd.append('docType', idForm.docType || ''); fd.append('note', idForm.note || '');
    if (idForm.file) fd.append('document', idForm.file);
    try { await api('/verify/request', { method: 'POST', form: fd }); notify(tr('Request sent for review ✓', 'समीक्षा के लिए भेजा ✓')); setIdForm(null); load(); } catch (er) { notify(er.message); }
  };
  const row = (label, ok, extra) => <div className="vrow"><span>{label}</span>{ok ? <Badge tone="green">✔ {tr('Verified', 'सत्यापित')}</Badge> : <Badge tone="gray">{tr('Not verified', 'सत्यापित नहीं')}</Badge>}{extra}</div>;

  return (
    <div className="card-box wide">
      <h3>🛡️ {tr('Verification', 'सत्यापन')}</h3>
      <small>{tr('Three separate badges. ID documents are private: only the admin can see them, and they are deleted after the decision.', 'तीन अलग बैज। पहचान दस्तावेज़ निजी हैं: सिर्फ एडमिन देखता है और फैसले के बाद हटा दिए जाते हैं।')}</small>
      <VerifiedBadges badges={{ mobile: user.phoneVerified, identity: user.identityVerified, provider: user.providerVerified }} />

      {row(`📱 ${tr('Mobile', 'मोबाइल')}`, user.phoneVerified, !user.phoneVerified && (user.phone
        ? (sent ? <form className="inline-form" onSubmit={confirmOtp}><input inputMode="numeric" maxLength={6} placeholder="6 digit code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} /><Button className="sm" type="submit">{tr('Verify', 'सत्यापित')}</Button><Button className="sm" variant="ghost" type="button" onClick={sendOtp}>{tr('Resend', 'दोबारा भेजें')}</Button></form>
          : <Button className="sm" onClick={sendOtp}>{tr('Send code', 'कोड भेजें')}</Button>)
        : <small>{tr('Save your mobile number above first.', 'पहले ऊपर मोबाइल नंबर सहेजें।')}</small>))}

      {row(`🪪 ${tr('Identity', 'पहचान')}`, user.identityVerified, !user.identityVerified && (pend('identity') ? <Badge tone="orange">⏳ {tr('Under review', 'समीक्षा में')}</Badge>
        : <Button className="sm" onClick={() => setIdForm({ kind: 'identity', docType: 'Aadhaar', note: '' })}>{tr('Apply', 'आवेदन')}</Button>))}
      {!user.identityVerified && last('identity')?.status === 'rejected' && <small className="err">{tr('Last request not approved', 'पिछला अनुरोध मंजूर नहीं')}{last('identity').reviewNote && `: ${last('identity').reviewNote}`}</small>}

      {row(`🛠️ ${tr('Service provider', 'सेवा प्रदाता')}`, user.providerVerified, !user.providerVerified && (pend('provider') ? <Badge tone="orange">⏳ {tr('Under review', 'समीक्षा में')}</Badge>
        : <Button className="sm" onClick={() => setIdForm({ kind: 'provider', docType: '', note: '' })}>{tr('Apply', 'आवेदन')}</Button>))}
      {!user.providerVerified && last('provider')?.status === 'rejected' && <small className="err">{tr('Last request not approved', 'पिछला अनुरोध मंजूर नहीं')}{last('provider').reviewNote && `: ${last('provider').reviewNote}`}</small>}
      {user.providerVerified && <small>✔ {tr('You can now list your services (staff approve each listing).', 'अब आप अपनी सेवाएँ जोड़ सकते हैं (हर लिस्टिंग स्टाफ मंजूर करेगा)।')}</small>}

      {idForm && (
        <form className="form verif-form" onSubmit={submitDoc}>
          {idForm.kind === 'identity' ? <>
            <label>{tr('Document type', 'दस्तावेज़ का प्रकार')}<select value={idForm.docType} onChange={(e) => setIdForm({ ...idForm, docType: e.target.value })}>{['Aadhaar', 'Voter ID', 'Driving licence', 'Other government ID'].map((x) => <option key={x}>{x}</option>)}</select></label>
            <label>{tr('Photo or PDF of the document (JPG/PNG/PDF, 5 MB)', 'दस्तावेज़ की फोटो या PDF')}<input type="file" accept="image/jpeg,image/png,application/pdf" onChange={(e) => setIdForm({ ...idForm, file: e.target.files[0] })} /></label>
            <small>{tr('Tip: hide the first 8 digits of your Aadhaar number before uploading.', 'सुझाव: अपलोड से पहले आधार के पहले 8 अंक ढक दें।')}</small></>
            : <>
              <label>{tr('Which services do you provide?', 'आप कौन सी सेवाएँ देते हैं?')}<textarea rows={3} maxLength={500} value={idForm.note} onChange={(e) => setIdForm({ ...idForm, note: e.target.value })} placeholder={tr('e.g. Tractor with rotavator, 8 years, Tabar and nearby', 'जैसे: रोटावेटर के साथ ट्रैक्टर, 8 साल, टबर व आसपास')} /></label>
              <label>{tr('Proof (optional): licence, shop photo, certificate', 'सबूत (वैकल्पिक)')}<input type="file" accept="image/jpeg,image/png,application/pdf" onChange={(e) => setIdForm({ ...idForm, file: e.target.files[0] })} /></label></>}
          <div className="form-actions"><Button variant="ghost" type="button" onClick={() => setIdForm(null)}>{tr('Cancel', 'रद्द करें')}</Button><Button type="submit">{tr('Send for review', 'समीक्षा के लिए भेजें')}</Button></div>
        </form>)}
    </div>
  );
}

function Privacy() {
  const { user, refreshUser, notify, tr } = useApp();
  const [p, setP] = useState(user.privacy);
  const save = async (next) => { setP(next); try { await api('/profile/extras', { method: 'PUT', body: { bio: user.bio, privacy: next } }); await refreshUser(); } catch (er) { notify(er.message); } };
  const opt = (k, en, hi) => <label className="check"><input type="checkbox" checked={p[k]} onChange={(e) => save({ ...p, [k]: e.target.checked })} />{tr(en, hi)}</label>;
  return (
    <div className="card-box wide">
      <h3>🔒 {tr('Privacy', 'गोपनीयता')}</h3>
      {opt('profilePublic', 'Anyone can open my public profile', 'कोई भी मेरी सार्वजनिक प्रोफ़ाइल खोल सकता है')}
      {opt('showVillage', 'Show my village on my profile', 'प्रोफ़ाइल पर मेरा गाँव दिखाएँ')}
      {opt('showBadges', 'Show my verification badges', 'मेरे सत्यापन बैज दिखाएँ')}
      <small>{tr('Your mobile number and ID documents are never public.', 'आपका मोबाइल नंबर और ID दस्तावेज़ कभी सार्वजनिक नहीं होते।')}</small>
    </div>
  );
}

function Security() {
  const { notify, tr } = useApp();
  const [f, setF] = useState({ current: '', next: '' });
  const save = async (e) => { e.preventDefault(); try { await api('/account/password', { method: 'POST', body: f }); setF({ current: '', next: '' }); notify(tr('Password changed ✓', 'पासवर्ड बदला ✓')); } catch (er) { notify(er.message); } };
  return (
    <form className="card-box wide form" onSubmit={save}>
      <h3>🔑 {tr('Change password', 'पासवर्ड बदलें')}</h3>
      <label>{tr('Current password', 'मौजूदा पासवर्ड')}<input type="password" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} /></label>
      <label>{tr('New password (6+)', 'नया पासवर्ड (6+)')}<input type="password" autoComplete="new-password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} /></label>
      <div><Button type="submit" className="sm">{tr('Change', 'बदलें')}</Button></div>
    </form>
  );
}

function Blocked() {
  const { notify, tr } = useApp();
  const [rows, setRows] = useState([]);
  const [confirm, dialog] = useConfirm();
  const load = useCallback(() => api('/blocks').then(setRows).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const unblock = async (u) => { if (!(await confirm(`${tr('Unblock', 'अनब्लॉक')} ${u.name}?`, { danger: false }))) return; try { await api(`/blocks/${u.id}`, { method: 'DELETE' }); load(); } catch (e) { notify(e.message); } };
  return (
    <div className="card-box wide"><h3>🚫 {tr('Blocked users', 'ब्लॉक किए गए लोग')}</h3>
      {!rows.length && <small>{tr('You have not blocked anyone.', 'आपने किसी को ब्लॉक नहीं किया।')}</small>}
      {rows.map((u) => <div className="vrow" key={u.id}><span>{u.name}</span><Button className="sm" variant="ghost" onClick={() => unblock(u)}>{tr('Unblock', 'अनब्लॉक')}</Button></div>)}{dialog}</div>
  );
}

export default function ProfilePanels() {
  const { user } = useApp();
  return <div className="profile-panels"><Completion user={user} /><PhotoBio /><Verification /><Privacy /><Blocked /><Security /></div>;
}
