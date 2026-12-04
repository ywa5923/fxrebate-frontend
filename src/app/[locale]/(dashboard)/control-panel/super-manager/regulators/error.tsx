'use client';

import { useEffect } from 'react';
import logger from '@/lib/logger';

export default function RegulatorsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.child('regulators-error').error('Regulators list error', {
      message: error.message,
      digest: error.digest,
      stack: error.stack,
    });
  }, [error]);

  return (
    <div className="rounded-md border border-red-200 bg-red-50 p-4">
      <h2 className="font-semibold text-red-700">Error loading regulators</h2>
      <p className="mt-1 text-sm text-red-600">{error.message || 'Unexpected error'}</p>
      <button
        onClick={() => reset()}
        className="mt-3 rounded bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
      >
        Try again
      </button>
    </div>
  );
}
