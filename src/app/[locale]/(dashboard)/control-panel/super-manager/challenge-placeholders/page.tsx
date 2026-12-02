import BrokerChallenges from "@/components/ChallengeMatrix/BrokerChallenges";
import type { MatrixSearchParams } from "@/components/ChallengeMatrix/matrix-selection";
import { isSuperAdmin } from "@/lib/auth-actions";
import { notFound } from "next/navigation";
export default async function ChallengePlaceholdersPage({ searchParams }: {
  searchParams: Promise<MatrixSearchParams>;
}) {
  if (!await isSuperAdmin()) notFound();
  return (
    <div className="flex-1 space-y-4">
      <BrokerChallenges
        query={await searchParams}
        type="placeholder"
      />
    </div>
  );
}
