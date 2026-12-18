'use client';

import { useEffect, useState } from 'react';
import { Download, Share } from 'lucide-react';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

export default function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const [showIos, setShowIos] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [android, setAndroid] = useState(false);
  const [showAndroid, setShowAndroid] = useState(false);
  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    setIos(/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
    setAndroid(/Android/i.test(navigator.userAgent));
    const onPrompt = (event: Event) => { event.preventDefault(); setInstallEvent(event as InstallEvent); };
    const onInstalled = () => { setInstalled(true); setInstallEvent(null); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled); };
  }, []);
  if (installed) return null;
  if (!installEvent && !ios && !android) return null;
  const installNow = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const result = await installEvent.userChoice;
    if (result.outcome === 'accepted') setInstalled(true);
    setInstallEvent(null);
  };
  return <>
    <button className="install-option" type="button" onClick={ios ? () => setShowIos(true) : android ? () => setShowAndroid(true) : installNow}>
      {ios ? <Share size={16} /> : <Download size={16} />} <span>Install SafeZone</span>
    </button>
    {showIos && <div className="install-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowIos(false); }}>
      <section className="install-dialog" role="dialog" aria-modal="true" aria-labelledby="install-title"><p className="eyebrow">ADD TO HOME SCREEN</p><h2 id="install-title">Install SafeZone on iPhone</h2><p>In Safari, tap <Share size={15} aria-label="Share" /> <strong>Share</strong>, then choose <strong>Add to Home Screen</strong>. SafeZone will open in its own window.</p><button className="btn" type="button" onClick={() => setShowIos(false)}>Got it</button></section>
    </div>}
    {showAndroid && <div className="install-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAndroid(false); }}>
      <section className="install-dialog" role="dialog" aria-modal="true" aria-labelledby="android-install-title"><p className="eyebrow">ANDROID INSTALL</p><h2 id="android-install-title">Add SafeZone to your home screen</h2><p>In Chrome, choose <strong>Install app</strong> or <strong>Add to Home screen</strong> from the browser menu. If Chrome offers an install prompt, continue below.</p><div className="install-dialog-actions"><button className="btn2" type="button" onClick={() => setShowAndroid(false)}>Close</button>{installEvent && <button className="btn" type="button" onClick={() => { setShowAndroid(false); void installNow(); }}>Continue to install</button>}</div></section>
    </div>}
  </>;
}
