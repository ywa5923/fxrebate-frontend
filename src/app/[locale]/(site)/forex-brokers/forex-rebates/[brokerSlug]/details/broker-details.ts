export type FlaggedLabel = {
  label: string;
  country_code: string;
  flag_code?: string;
};

export type BrokerDetails = {
  trading_name: string;
  logo: string | null;
  website_url: string | null;
  available_in: FlaggedLabel[];
  ratings: {
    rank: number;
    rank_total: number;
    overall_score: number;
    overall_rating_text: string;
    user_score: number;
    user_rating_text: string;
    review_count: number;
    forum_posts_count: number;
    categories: {
      key: string;
      label: string;
      score: number;
      count: number;
      rating_text: string;
      weight: number;
    }[];
  };
  broker_profile: {
    founded_year: number;
    legal_name: string;
    categories: string[];
    headquarters: { country: string; coordinates: string }[];
    offices_locations: string[];
  };
  account_currency: string[];
  supported_languages: FlaggedLabel[];
  funding_methods: FlaggedLabel[];
  financial_instruments: string[];
  prohibited_countries: string[];
  services: { label: string; available: boolean }[];
  account_types: {
    columns: string[];
    rows: {
      label: string;
      cells: { col_span?: number; value: string | boolean }[];
    }[];
  };
};
