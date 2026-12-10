import { ogSize, projectOgImage } from '@/lib/og';

export const alt = "Holding the horizon still — Ali Dereyurt";
export const size = ogSize;
export const contentType = 'image/png';

export default function OpengraphImage() {
  return projectOgImage({ kicker: "NASA CanSat", title: "Holding the horizon still" });
}
