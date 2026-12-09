import { Inter } from 'next/font/google';

/**
 * Inter for the pages built in the AirMed Kumo language (home and /healthtech),
 * the same type the clinic software uses. Older project pages keep Archivo.
 */
export const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});
