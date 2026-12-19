import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function ensureGsapPlugins(): void {
  if (registered || typeof window === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger, Flip);
  ScrollTrigger.config({
    ignoreMobileResize: true,
  });
  registered = true;
}

ensureGsapPlugins();

export { Flip, gsap, ScrollTrigger };
