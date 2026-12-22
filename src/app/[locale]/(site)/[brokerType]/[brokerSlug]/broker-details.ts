export type BrokerDetailOption = {
  value: string;
  label: string;
  icon_url: string | null;
};

export type BrokerHeadquartersLocation = BrokerDetailOption & {
  latitude: number | null;
  longitude: number | null;
};

export type BrokerRatingValue = {
  rating_type: string;
  label: string;
  rating: number;
  weight: number | null;
};

export type BrokerAccountType = {
  id: number;
  name: string;
  options: Record<string, string | number | boolean | null>;
  mobile_platforms: string[];
  trading_platforms: string[];
};

export type BrokerDetailsApiData = {
  head_quarters: BrokerHeadquartersLocation[];
  offices_location: BrokerDetailOption[];
  deposit_methods: BrokerDetailOption[];
  withdrawal_methods: BrokerDetailOption[];
  fiat_account_currencies: BrokerDetailOption[];
  crypto_account_currencies: BrokerDetailOption[];
  supported_languages: BrokerDetailOption[];
  financial_instrument_classes: BrokerDetailOption[];
  prohibited_countries: BrokerDetailOption[];
  services: Record<string, boolean>;
  account_types: BrokerAccountType[];
  ratings: BrokerRatingValue[];
};

export type BrokerDetails = BrokerDetailsApiData & {
  trading_name: string;
  logo: string | null;
  website_url: string | null;
};
