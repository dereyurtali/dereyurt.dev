import { ogSize, projectOgImage } from '@/lib/og';

export const alt = "Vibration, answered in firmware — Ali Dereyurt";
export const size = ogSize;
export const contentType = 'image/png';

export default function OpengraphImage() {
  return projectOgImage({ kicker: "Research", title: "Vibration, answered in firmware" });
}
