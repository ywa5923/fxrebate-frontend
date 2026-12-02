import ChallengeMatrixClient from "./ChallengeMatrixClient";
import { loadMatrixData, type LoadMatrixDataParams } from "./loadMatrixData";

export type MatrixEditorParams = LoadMatrixDataParams & {
  categorySlug: string;
  amountNumber: number; amountCurrency: string; can_edit: boolean;
};

export default async function ChallengeMatrixServer({ matrix, matrixKey }: {
  matrix: MatrixEditorParams; matrixKey: string;
}) {
  const result = await loadMatrixData(matrix);
  if (!result.success) return <p role="alert" className="p-4 text-center">{result.message}</p>;
  return <ChallengeMatrixClient key={matrixKey} {...matrix} initial={result} />;
}
