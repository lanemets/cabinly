import Link from "next/link";
export default function NotFound() {
  return (
    <div className="shell page-space empty">
      <p className="eyebrow">A LITTLE OFF THE TRAIL</p>
      <h1>This place is still undiscovered.</h1>
      <p>We couldn’t find that page. Let’s get you back to the collection.</p>
      <Link className="button" href="/properties">
        Explore stays
      </Link>
    </div>
  );
}
