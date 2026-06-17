import { useEffect, useRef, useState } from 'react';

const VIDEO_SOURCES = [
  'https://cdn.coverr.co/videos/coverr-woman-checking-finances-1579/1080p.mp4',
  'https://videos.pexels.com/video-files/6962025/6962025-hd_1920_1080_30fps.mp4',
];

export default function HeroVideoBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const play = () => {
      video.play().catch(() => {
        /* Autoplay may be blocked until user interaction */
      });
    };

    play();
    video.addEventListener('loadeddata', play);
    return () => video.removeEventListener('loadeddata', play);
  }, []);

  return (
    <div className="hero-video-wrap" aria-hidden="true">
      <video
        ref={videoRef}
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onError={() => setVideoFailed(true)}
        style={{ opacity: videoFailed ? 0 : 1 }}
      >
        {VIDEO_SOURCES.map((src) => (
          <source key={src} src={src} type="video/mp4" />
        ))}
      </video>
      <div className="hero-video-overlay" />
    </div>
  );
}
