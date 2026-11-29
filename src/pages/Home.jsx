import Hero from '../components/home/Hero';
import Categories from '../components/home/Categories';
import NeedsStrip from '../components/home/NeedsStrip';
import VillagePanel from '../components/home/VillagePanel';
import JobsPanel from '../components/home/JobsPanel';
import HelpPanel from '../components/home/HelpPanel';
import NeedBanner from '../components/home/NeedBanner';
import Businesses from '../components/home/Businesses';
import WhyChoose from '../components/home/WhyChoose';
import ImpactStats from '../components/home/ImpactStats';
import JoinCta from '../components/home/JoinCta';
import FeatureStrip from '../components/home/FeatureStrip';

export default function Home() {
  return (
    <>
      <Hero />
      <div className="wrap">
        <Categories />
        <NeedsStrip />
        <FeatureStrip />
        <div className="grid3"><VillagePanel /><JobsPanel /><HelpPanel /></div>
        <div className="grid2"><NeedBanner /><Businesses /></div>
        <div className="grid3b"><WhyChoose /><ImpactStats /><JoinCta /></div>
      </div>
    </>
  );
}
