import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import Panel from '../common/Panel';
import SmartImg from '../common/SmartImg';
export default function VillagePanel() {
  const { data } = useApp();
  const v = data.villages[0];
  return (
    <Panel title="📍 हमारा क्षेत्र – Tabar" to="/villages" color="var(--green)">
      <SmartImg className="panel-img" src={v?.img} alt={v?.name} />
      <div className="panel-pad"><b className="vname">{v?.name} Village</b> <span className="badge green">✔ Demo verified</span>
        <p className="muted">Nakur, Saharanpur · 2.5 km</p></div>
      <div className="mini-stats"><div><b>2.4K</b>लोग</div><div><b>120+</b>सेवाएँ</div><div><b>45+</b>नौकरियाँ</div></div>
      <div className="panel-pad"><Link className="btn primary sm" to={`/village/${v?.id}`}>Explore →</Link></div>
    </Panel>
  );
}
