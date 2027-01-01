import memojiSheet from '../assets/memoji-sheet.png';

// Crop coordinates in the original, unmodified reference artwork (784 × 579).
const portraits: Record<string, readonly [number, number]> = {
  'Mara Voss': [266, 57],
  'Jonah Park': [131, 57],
  'Priya Hale': [266, 328],
  'Ellis Reed': [266, 192],
  'Tess Lin': [536, 57],
  'Noah Finch': [401, 328],
  Winoliya: [536, 192],
  You: [536, 192],
};

export function Avatar({ name, className = '' }: { name: string; className?: string }) {
  const [x, y] = portraits[name] ?? portraits.You;
  return <span className={`person-avatar ${className}`} aria-hidden="true" style={{
    backgroundImage: `url(${memojiSheet})`,
    backgroundPosition: `${x / (784 - 124) * 100}% ${y / (579 - 124) * 100}%`,
  }} />;
}
