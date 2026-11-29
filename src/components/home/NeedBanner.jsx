import { Link } from 'react-router-dom';
import SmartImg from '../common/SmartImg';
export default function NeedBanner() {
  return (
    <section className="need">
      <SmartImg className="need-img" src="tractor" alt="" />
      <div className="need-in">
        <h2>⭐ Need-to-Solution Network</h2>
        <p>अपनी जरूरत बताएं, और पास के लोगों से तुरंत जुड़ें!</p>
        <ol className="steps"><li>अपनी जरूरत पोस्ट करें</li><li>सही व्यक्ति खोजें</li><li>काम पूरा करें</li></ol>
        <Link className="btn primary" to="/help?new=1">अभी पोस्ट करें →</Link>
      </div>
    </section>
  );
}
