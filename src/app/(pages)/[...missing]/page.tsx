import { notFound } from 'next/navigation';

// Two root layouts means no app-level 404, so unmatched URLs are caught here.
export default function Missing() {
    notFound();
}
