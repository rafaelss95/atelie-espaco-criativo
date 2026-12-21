import { prefersReducedMotion } from '#shop/shop-elements.ts';

export function startVideos(): void {
  for (const video of document.querySelectorAll('video')) {
    if (prefersReducedMotion()) {
      video.removeAttribute('autoplay');
      video.pause();
      continue;
    }
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    void playVideo(video);
  }
}

async function playVideo(video: HTMLVideoElement): Promise<void> {
  try {
    await video.play();
  } catch {
    video.pause();
  }
}
