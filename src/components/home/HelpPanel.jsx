import { useApp } from '../../context/AppContext';
import Panel from '../common/Panel';
import RowItem from './RowItem';
export default function HelpPanel() {
  const { data } = useApp();
  return (
    <Panel title="📢 जरूरी सहायता अनुरोध" to="/help" color="var(--dark)">
      {data.help.filter((h) => h.status === 'approved').slice(0, 3).map((h) => <RowItem key={h.id} row={h} />)}
    </Panel>
  );
}
