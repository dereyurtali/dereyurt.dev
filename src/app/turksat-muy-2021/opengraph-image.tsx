import { ogSize, projectOgImage } from '@/lib/og';

export const alt = "Autogyro descent — Ali Dereyurt";
export const size = ogSize;
export const contentType = 'image/png';

export default function OpengraphImage() {
  return projectOgImage({ kicker: "Türksat Model Satellite", title: "Autogyro descent" });
}
