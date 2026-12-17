'use client';
import { motion, useReducedMotion } from 'framer-motion';

const paths = ['M0 0 Q240 80 480 0', 'M0 0 Q150 180 280 360', 'M480 0 Q330 180 200 360', 'M0 120 Q240 120 480 120', 'M100 0 Q240 180 380 360'];
export default function WebPattern() {
  const reduceMotion = useReducedMotion();
  return <svg className="web-pattern" viewBox="0 0 480 360" preserveAspectRatio="none" aria-hidden="true">{paths.map((d, index) => <motion.path key={d} d={d} strokeDasharray={600} initial={reduceMotion ? false : { strokeDashoffset: 600, opacity: 0 }} animate={{ strokeDashoffset: 0, opacity: .19 }} transition={{ duration: reduceMotion ? 0 : .7, delay: reduceMotion ? 0 : index * .08, ease: 'easeOut' }} />)}</svg>;
}
