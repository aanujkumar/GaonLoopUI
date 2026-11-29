import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Panel from '../common/Panel';
import RowItem from './RowItem';
import RespondModal from '../listings/RespondModal';
export default function JobsPanel() {
  const { data, t } = useApp();
  const [job, setJob] = useState(null);
  const jobs = data.jobs.filter((j) => j.status === 'approved').slice(0, 3);
  return (
    <Panel title="💼 ताजा नौकरी के अवसर" to="/jobs" color="var(--orange)">
      {jobs.map((j) => <RowItem key={j.id} row={j} action={<button className="btn saffron sm" onClick={() => setJob(j)}>{t('apply')}</button>} />)}
      {job && <RespondModal listing={job} onClose={() => setJob(null)} />}
    </Panel>
  );
}
