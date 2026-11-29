import Link from "next/link";

export default function NotFound() {
  return (
    <div className="pt-40 pb-24 px-6 text-center bg-espresso min-h-screen">
      <p className="text-gold text-5xl mb-6">⌂</p>
      <h1 className="display text-4xl mb-4">Room not found</h1>
      <p className="text-cream/60 mb-8">This page seems to be behind another door.</p>
      <Link href="/" className="btn btn-gold">Return Home</Link>
    </div>
  );
}
