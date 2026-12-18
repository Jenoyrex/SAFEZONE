'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, RefreshCw, Trash2, X } from 'lucide-react';

const MAX_IMAGE_BYTES = 1024 * 1024;
const MAX_SOURCE_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export type ReportPhoto = { dataUrl: string; mimeType: string; sizeBytes: number; fileName: string };

function readAsDataUrl(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read this image.'));
    reader.onerror = () => reject(new Error('Could not read this image. Try another file.'));
    reader.readAsDataURL(file);
  });
}

async function compressImage(file: File): Promise<File> {
  if (file.size <= MAX_IMAGE_BYTES) return file;
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1920 / Math.max(image.naturalWidth, image.naturalHeight));
    let width = Math.max(1, Math.round(image.naturalWidth * scale));
    let height = Math.max(1, Math.round(image.naturalHeight * scale));
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image compression is not available in this browser.');
      context.fillStyle = '#fff';
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      const quality = [0.86, 0.76, 0.66, 0.56, 0.48, 0.42][attempt];
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error('Could not compress this image.')), 'image/jpeg', quality));
      if (blob.size <= MAX_IMAGE_BYTES) return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg', lastModified: Date.now() });
      width = Math.max(480, Math.round(width * 0.82));
      height = Math.max(480, Math.round(height * 0.82));
    }
    throw new Error('This image is still too large after compression. Choose a smaller photo.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

function cameraMessage(error: unknown) {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'Camera permission was denied. Allow camera access in your browser settings, or upload a photo instead.';
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return 'No camera was found. You can upload a photo from this device.';
  if (name === 'NotReadableError' || name === 'TrackStartError') return 'The camera is busy or unavailable. Close other camera apps and try again, or upload a photo.';
  if (name === 'OverconstrainedError') return 'This camera cannot use the requested settings. Try another camera or upload a photo.';
  return 'The camera could not be opened. Check browser permissions and try uploading a photo.';
}

export default function ReportPhotoCapture({ onChange }: { onChange: (photo: ReportPhoto | null) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const deviceCameraRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestRef = useRef(0);
  const [photo, setPhoto] = useState<ReportPhoto | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [captured, setCaptured] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [deviceCameraFallback, setDeviceCameraFallback] = useState(false);

  const bindVideo = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video;
    if (!video || !stream) return;
    video.srcObject = stream;
    void video.play().catch(() => setError('Camera is ready, but the preview could not start. Close and reopen the camera.'));
  }, [stream]);

  useEffect(() => {
    setVideoReady(false);
    if (!stream || !videoRef.current) return;
    videoRef.current.srcObject = stream;
    void videoRef.current.play().catch(() => setError('Camera is ready, but the preview could not start. Close and reopen the camera.'));
  }, [stream]);

  useEffect(() => () => {
    if (captured) URL.revokeObjectURL(captured);
  }, [captured]);

  useEffect(() => () => {
    requestRef.current += 1;
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  function closeCamera() {
    requestRef.current += 1;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setStream(null);
    setCaptured(null);
    setCameraOpen(false);
    setOpening(false);
  }

  async function openCamera() {
    setError('');
    setNotice('');
    setCaptured(null);
    if (!window.isSecureContext) {
      setError('Camera access requires a secure connection. On a physical phone, open SafeZone over HTTPS; localhost is permitted for local testing.');
      setDeviceCameraFallback(true);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('This browser does not support direct camera access. Upload a photo from your device instead.');
      setDeviceCameraFallback(true);
      return;
    }
    const requestId = ++requestRef.current;
    setCameraOpen(true);
    setOpening(true);
    setVideoReady(false);
    try {
      let nextStream: MediaStream;
      try {
        nextStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      } catch (cause) {
        const name = cause instanceof DOMException ? cause.name : '';
        if (name !== 'OverconstrainedError' && name !== 'TypeError') throw cause;
        nextStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      if (requestId !== requestRef.current) {
        nextStream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = nextStream;
      setStream(nextStream);
      setDeviceCameraFallback(false);
    } catch (cause) {
      if (requestId === requestRef.current) { setError(cameraMessage(cause)); setDeviceCameraFallback(true); }
    } finally {
      if (requestId === requestRef.current) setOpening(false);
    }
  }

  async function preparePhoto(file: File) {
    setError('');
    setNotice('');
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Choose a JPG, PNG or WebP image.');
      return false;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      setError('This image is over 10 MB. Choose a smaller file.');
      return false;
    }
    setProcessing(true);
    try {
      const prepared = await compressImage(file);
      const selection = { dataUrl: await readAsDataUrl(prepared), mimeType: prepared.type, sizeBytes: prepared.size, fileName: prepared.name };
      setPhoto(selection);
      onChange(selection);
      setNotice(prepared !== file ? 'Photo compressed to fit the report.' : 'Photo ready to attach.');
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not prepare this photo.');
      return false;
    } finally {
      setProcessing(false);
    }
  }

  async function captureFrame() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setError('The camera preview is not ready yet. Wait a moment and try again.');
      return;
    }
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1920 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext('2d');
    if (!context) {
      setError('Photo capture is not available in this browser.');
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (blob) {
        setCaptured(URL.createObjectURL(blob));
        setError('');
      } else setError('The camera could not capture a photo. Try again.');
    }, 'image/jpeg', 0.86);
  }

  async function acceptCapturedPhoto() {
    if (!captured) return;
    const response = await fetch(captured);
    const blob = await response.blob();
    const accepted = await preparePhoto(new File([blob], `safezone-${Date.now()}.jpg`, { type: 'image/jpeg' }));
    if (accepted) closeCamera();
  }

  function removePhoto() {
    setPhoto(null);
    onChange(null);
    setNotice('Photo removed.');
    if (inputRef.current) inputRef.current.value = '';
  }

  function choosePhoto(file: File | undefined) {
    if (file) void preparePhoto(file);
  }

  return <section className="report-media" aria-label="Report photo">
    <div className="report-media-heading"><div><h3>Attach a photo</h3><p>Optional · JPG, PNG or WebP · up to 10 MB before compression</p><p>Camera permission is requested only after you tap Open Camera.</p></div>{photo && <span className="media-ready">PHOTO READY</span>}</div>
    {photo ? <div className="media-selected"><img src={photo.dataUrl} alt="Selected hazard photo preview" /><div className="media-selected-copy"><strong>{photo.fileName}</strong><span>{(photo.sizeBytes / 1024).toFixed(0)} KB · {photo.mimeType}</span><div className="media-actions"><button type="button" className="btn2" onClick={() => void openCamera()}><Camera size={15} /> Replace with camera</button><button type="button" className="btn2" onClick={() => inputRef.current?.click()}><ImagePlus size={15} /> Choose another</button><button type="button" className="btn2 media-remove" onClick={removePhoto}><Trash2 size={15} /> Remove</button></div></div></div> : <div className="media-actions"><button type="button" className="btn" onClick={() => void openCamera()} disabled={processing}><Camera size={16} /> Open Camera</button><button type="button" className="btn2" onClick={() => inputRef.current?.click()} disabled={processing}><ImagePlus size={16} /> Upload from Device / Gallery</button></div>}
    <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Upload a photo from your device or gallery" onChange={(event) => { choosePhoto(event.target.files?.[0]); event.target.value = ''; }} />
    <input ref={deviceCameraRef} type="file" accept="image/*" capture="environment" className="sr-only" aria-label="Take a photo with the device camera" onChange={(event) => { choosePhoto(event.target.files?.[0]); event.target.value = ''; }} />
    {(cameraOpen || opening) && <div className="camera-capture" aria-label="Camera capture interface">
      <div className="camera-capture-top" aria-live="polite"><div><strong>CAMERA PREVIEW</strong><span>{opening ? 'Requesting camera access…' : captured ? 'Captured image preview' : 'Camera is active only while this panel is open'}</span></div><button type="button" className="icon-button camera-close" onClick={closeCamera} aria-label="Close camera"><X size={18} /></button></div>
      {opening && <div className="camera-loading" role="status">Waiting for camera permission and hardware…</div>}
      {cameraOpen && !opening && stream && <div className="camera-frame">{captured ? <img src={captured} alt="Captured photo preview" /> : <video ref={bindVideo} onLoadedMetadata={() => setVideoReady(true)} onCanPlay={() => setVideoReady(true)} autoPlay playsInline muted aria-label="Live camera preview" />}</div>}
      {cameraOpen && !opening && stream && !captured && !videoReady && <p className="camera-loading" role="status">Starting live preview…</p>}
      {captured ? <div className="media-actions camera-actions"><button type="button" className="btn2" onClick={() => { setCaptured(null); setError(''); }}><RefreshCw size={15} /> Retake</button><button type="button" className="btn" onClick={() => void acceptCapturedPhoto()} disabled={processing}>{processing ? 'Preparing photo…' : 'Use Photo'} <Camera size={15} /></button></div> : cameraOpen && !opening && stream && <button type="button" className="btn camera-capture-button" onClick={() => void captureFrame()} disabled={!videoReady}><Camera size={17} /> {videoReady ? 'Capture' : 'Waiting for camera'}</button>}
    </div>}
    {processing && <p role="status" className="media-status">Preparing photo for the report…</p>}
    {notice && <p role="status" className="media-success">{notice}</p>}
    {error && <div className="media-error" role="alert"><p>{error}</p>{deviceCameraFallback && <button type="button" className="btn2" onClick={() => deviceCameraRef.current?.click()}><Camera size={15} /> Use device camera</button>}</div>}
    <p className="media-privacy-note">{photo ? 'This photo will be attached to your report. ' : 'A photo is optional. '}The demo keeps it in server memory; production media should use object storage.</p>
  </section>;
}
