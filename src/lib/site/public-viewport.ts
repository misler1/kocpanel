import type { Viewport } from 'next';

/** Public marketing and application information pages permit pinch zoom.
 * The signed-in student/coach/parent portal retains its original viewport. */
export const publicViewport: Viewport = {
  themeColor: '#1B4A8A',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  interactiveWidget: 'resizes-content',
};
