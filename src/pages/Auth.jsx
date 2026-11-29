import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { isStaff } from '../utils/helpers';
import Button from '../components/common/Button';
import SmartImg from '../components/common/SmartImg';

const DEMO = [['Admin', 'admin@gaonloop.in', 'admin123'], ['Moderator', 'mod@gaonloop.in', 'mod123'],
  ['Villager', 'villager@gaonloop.in', 'user123'], ['Business', 'business@gaonloop.in', 'biz123']];

export default function Auth({ mode }) {
  const { login, signup, notify, t } = useApp();
  const nav = useNavigate();
  const isLogin = mode === 'login';
  const [f, setF] = useState({ name: '', email: '', password: '', village: 'Tabar' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter a valid email');
    if (f.password.length < 6) return setErr('Password must be at least 6 characters');
    if (!isLogin && f.name.trim().length < 3) return setErr(t('required'));
    let u;
    try { u = isLogin ? await login(f.email, f.password) : await signup(f); } catch (er) { return setErr(er.message); }
    notify(`Welcome ${u.name}`);
    nav(isStaff(u) ? '/admin' : '/profile');
  };
  return (
    <div className="wrap auth">
      <div className="auth-art"><SmartImg src="village" alt="" /><h2>गाँव जुड़ेगा, हर जरूरत पूरी होगी।</h2></div>
      <form className="form auth-card" onSubmit={submit} noValidate>
        <h2>{isLogin ? t('login') : t('signup')}</h2>
        <div className="note">{t('demo')}</div>
        {!isLogin && <label>Name<input value={f.name} onChange={set('name')} /></label>}
        <label>Email<input type="email" value={f.email} onChange={set('email')} /></label>
        <label>Password<input type="password" value={f.password} onChange={set('password')} /></label>
        {!isLogin && <label>Village<input value={f.village} onChange={set('village')} /></label>}
        {err && <span className="err">{err}</span>}
        <Button type="submit">{isLogin ? t('login') : t('signup')}</Button>
        <p className="muted">{isLogin ? <>New here? <Link to="/signup">{t('signup')}</Link></> : <>Have an account? <Link to="/login">{t('login')}</Link></>}</p>
        {isLogin && <div className="demo-accts"><b>Demo accounts (click to fill)</b>
          {DEMO.map(([r, e, p]) => <button type="button" className="chip" key={r} onClick={() => setF({ ...f, email: e, password: p })}>{r}: {e} / {p}</button>)}</div>}
      </form>
    </div>
  );
}
