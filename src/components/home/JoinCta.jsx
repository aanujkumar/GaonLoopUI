import { Link } from 'react-router-dom';
import SmartImg from '../common/SmartImg';
export default function JoinCta() {
  return (
    <section className="join">
      <div><h3>GaonLoop से जुड़ें</h3><p>अपने गाँव को डिजिटल बनाएं</p><Link className="btn saffron" to="/signup">Register Now →</Link></div>
      <SmartImg src="join" alt="" />
    </section>
  );
}
