import Link from "next/link";

export default function EditConcertNotFound() {
  return (
    <div className="section-stack">
      <div className="card surface-card">
        <div className="card-body items-center gap-3 py-12 text-center">
          <h2 className="page-title">Concert not found</h2>
          <p className="helper-text max-w-md">
            That concert may have been deleted, or it does not belong to your account.
          </p>
          <Link href="/my-concerts" className="btn btn-primary">
            Back to My Concerts
          </Link>
        </div>
      </div>
    </div>
  );
}
