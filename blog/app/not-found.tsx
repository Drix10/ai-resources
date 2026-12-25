import Link from 'next/link';
import { Arrow } from '@/components/Marks';

export default function NotFound() {
  return (
    <div className="wrap flex flex-1 flex-col items-start justify-center py-24">
      <h1 className="text-[clamp(2.75rem,8vw,5.5rem)] leading-none tracking-[-0.045em]">That page is not here</h1>
      <p className="mt-6 max-w-[46ch] text-[1.1875rem]">The digest may have been renamed or removed. Search the archive, or browse by topic.</p>
      <p className="mt-9 flex flex-wrap gap-3.5">
        <Link href="/search" className="btn">
          Search all digests <Arrow />
        </Link>
        <Link href="/categories" className="btn btn-dark">
          Browse topics <Arrow />
        </Link>
      </p>
    </div>
  );
}
