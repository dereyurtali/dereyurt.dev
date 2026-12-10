import { ogSize, projectOgImage } from '@/lib/og';

export const alt = "A model satellite that lands itself — Ali Dereyurt";
export const size = ogSize;
export const contentType = 'image/png';

export default function OpengraphImage() {
  return projectOgImage({ kicker: "Türksat Model Satellite", title: "A model satellite that lands itself" });
}
