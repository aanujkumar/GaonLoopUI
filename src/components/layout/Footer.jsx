import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
export default function Footer() {
  const { t } = useApp();
  return (
    <footer className="site-footer">
      <div className="cols">
        <div><b>🏡 GaonLoop</b><p>One Network. Every Village. Every Need.<br />गाँव जुड़ेगा, हर जरूरत पूरी होगी।</p></div>
        <div><b>{t('explore')}</b><Link to="/villages">{t('villages')}</Link><Link to="/directory">{t('services')}</Link><Link to="/jobs">{t('jobs')}</Link><Link to="/marketplace">{t('market')}</Link></div>
        <div><b>{t('community')}</b><Link to="/community">Events</Link><Link to="/problems">Problems</Link><Link to="/health">Health</Link><Link to="/education">Education</Link></div>
        <div><b>Account</b><Link to="/login">{t('login')}</Link><Link to="/signup">{t('signup')}</Link><Link to="/admin">{t('admin')}</Link><Link to="/saved">{t('saved')}</Link></div>
      </div>
      <p className="legal">© GaonLoop · {t('demo')}</p>
    </footer>
  );
}
