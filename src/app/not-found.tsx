import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="shell flex min-h-[50vh] flex-col items-start justify-center py-20">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-3xl">This piece is no longer in the maison.</h1>
      <Link href="/collections" className="btn mt-8">Back to the collections</Link>
    </div>
  );
}
