import Link from 'next/link';
import { ArrowRight, MapPin, Radio, ShieldCheck } from 'lucide-react';
import Reveal from '@/components/Reveal';
import WebPattern from '@/components/WebPattern';

const F = [
  { icon: MapPin, title: 'Report what needs attention', description: 'Share a hazard in a public place with a clear location, a few details, and an optional photo.' },
  { icon: Radio, title: 'See issues as they develop', description: 'Sample city sensors flag unusual readings so local teams can review emerging risks.' },
  { icon: ShieldCheck, title: 'Follow the work through', description: 'Track your report from review to resolution, with progress updates along the way.' },
];
export default function Home() {
  return <main className="landing-page">
    <header className="landing-header"><Link className="brand-lockup" href="/"><span className="brand-mark"><ShieldCheck size={19} /></span><span>SafeZone</span></Link><div className="landing-actions"><Link className="landing-text-link" href="/login">Authority demo</Link><Link className="btn2" href="/register">Create account</Link><Link className="btn" href="/login">Sign in <ArrowRight size={15} /></Link></div></header>
    <section className="landing-hero"><Reveal className="landing-hero-copy"><p className="eyebrow">A safer city, together</p><h1>Small reports.<br /><span>Safer public spaces.</span></h1><p className="landing-lede">A clear path from spotting a street-level hazard to seeing it resolved. Share what you notice and stay in the loop.</p><div className="landing-actions"><Link className="btn" href="/register">Report a hazard <ArrowRight size={16} /></Link><Link className="landing-secondary-link" href="/login">Explore the citizen demo</Link></div><p className="landing-demo-note"><span className="demo-indicator" /> Demonstration environment · Sample locations in Mysuru</p></Reveal><Reveal className="landing-art-frame" delay={.12}><div className="landing-art" aria-label="SafeZone civic response overview"><div className="art-map"><WebPattern /><div className="map-road road-a" /><div className="map-road road-b" /><div className="map-road road-c" /><span className="map-park park-a" /><span className="map-park park-b" /><span className="map-pin pin-one"><MapPin size={17} /></span><span className="map-pin pin-two"><MapPin size={17} /></span><span className="map-pin pin-three"><MapPin size={17} /></span><div className="art-callout"><span className="callout-icon"><ShieldCheck size={17} /></span><span><strong>Report received</strong><small>KR Circle Bus Stop · just now</small></span><span className="callout-check">✓</span></div><div className="map-caption">MYSURU · SAMPLE AREA</div></div></div></Reveal></section>
    <section className="landing-steps"><div className="landing-section-intro"><p className="eyebrow">From observation to action</p><h2>Clear information helps<br />communities move forward.</h2></div><div className="landing-feature-grid">{F.map(({ icon: Icon, title, description }, i) => <Reveal key={title} delay={i * .06}><article className="landing-feature"><span className="feature-number">0{i + 1}</span><Icon size={20} strokeWidth={1.8} /><h3>{title}</h3><p>{description}</p></article></Reveal>)}</div></section>
    <footer className="landing-footer"><span>SafeZone <span className="footer-separator">/</span> Public space monitoring demo</span><span>Sensor readings and reports are sample data.</span></footer>
  </main>;
}
