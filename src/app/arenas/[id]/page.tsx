import { ArenaDetailsClient } from './ArenaDetailsClient';

export function generateStaticParams() {
  return [
    { id: 'greenfield-arena' },
    { id: 'arena-7-hub' },
    { id: 'royal-striker-pitch' },
    { id: 'skyline-sports-hub' },
    { id: 'turf-1795873537083' },
    { id: 'turf-1' },
    { id: 'turf-2' },
    { id: 'turf-3' },
  ];
}

export default function ArenaDetailsPage() {
  return <ArenaDetailsClient />;
}
