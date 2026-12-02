import type { StaticMatrixCell } from "@/components/ChallengeMatrix/types";
export interface ChallengeStep {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface ChallengeAmount {
  id: number;
  amount: string;
  currency: string;
}

export interface ChallengeCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  steps: ChallengeStep[];
  amounts: ChallengeAmount[];
}

export interface ChallengeCategoriesResponse {
  success: boolean;
  data: ChallengeCategory[];
}


export interface ChallengeMatrixExtraData {
  affiliate_link: ChallengeAffiliateLink;
  assetclass_affiliate_link?: ChallengeAffiliateLink | null;
  evaluation_cost_discount: EvaluationCostDiscount;
  affiliate_master_link: ChallengeAffiliateLink;
}

export interface ChallengeAffiliateLink {
  id?: number;
  url: string;
  public_url: string | null;
  previous_url: string | null;
  is_updated_entry: number | boolean;
  name: string;
  slug?: string;
  zone_id?: number | null;
  placeholder?: string | null;
  has_copied_public_value?: boolean | null;
}

export interface EvaluationCostDiscount {
  id?: number;
  public_value: string;
  value: string;
  previous_value: string;
  is_updated_entry: number; // 1 or 0
  zone_id?: number | null;
  placeholder?: string | null;
  has_copied_public_value?: boolean | null;
}

export interface ChalengeData extends ChallengeMatrixExtraData {
  challenge_id?: number;
  category_id: number;
  step_id: number;
  step_slug?: string;
  broker_id?: number | null;
  is_placeholder: boolean;
  is_published: boolean;
  amount_id?: number | null;
  zone_id?: number | null;
  is_admin?: boolean;
  matrix: StaticMatrixCell[][];
}

export interface ChallengePlaceholders{
  matrix_placeholders_array: Record<string, string> | null;
  affiliate_master_link_placeholder: string | null;
  affiliate_link_placeholder: string | null;
  evaluation_cost_discount_placeholder: string | null;
}

export type DefaultChallengeCategoriesData = {
  default_challenge_categories: ChallengeCategory[];
  amount_currencies: Array<{ value: string; label: string }>;
};
