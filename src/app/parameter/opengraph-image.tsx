import { ogSize, projectOgImage } from '@/lib/og';

export const alt = "Print parameters, solved — Ali Dereyurt";
export const size = ogSize;
export const contentType = 'image/png';

export default function OpengraphImage() {
  return projectOgImage({ kicker: "Printimize", title: "Print parameters, solved" });
}
