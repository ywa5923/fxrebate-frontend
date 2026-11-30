import { generateRandomId } from './utils';
import { SlSocialTwitter, SlSocialInstagram, SlSocialFacebook, SlSocialLinkedin } from 'react-icons/sl';
import { FaTelegramPlane } from 'react-icons/fa';

type NavItem = {
    id: number | string;
    name: string;
    href?: string;
    lightIcon?: string;
    darkIcon?: string;
    external?: boolean;
    localized?: boolean;
    subItems?: {
        id: number | string;
        name: string;
        sectionHeading?: boolean;
        translationKey?: string;
        href?: string;
        localized?: boolean;
        brokerList?: "broker" | "crypto" | "prop_firm";
        external?: boolean;
        itemsList?: { id: string; brokerName: string; brokerLogo: string; href?: string; external?: boolean }[];
        linksList?: {
            id: string;
            name: string;
            href?: string;
            external?: boolean;
            action?: 'newsletter';
            brokerList?: "broker" | "crypto" | "prop_firm";
            linksList?: { id: string; name: string; href: string; external?: boolean }[];
        }[];
    }[];
};

export const navItems: NavItem[] = [
    {
        id: 'home',
        name: 'home',
        href: '/',
        lightIcon: '/assets/icons/homeIcon-light.svg',
        darkIcon: '/assets/icons/homeIcon-dark.svg',
    },
    {
        id: 'rebates',
        name: 'rebates',
        subItems: [
            {
                id: 'forex-broker-rebates',
                name: 'forex_broker_rebates',
                linksList: [
                    { id: 'all-forex-brokers', name: 'all_forex_brokers', brokerList: 'broker' },
                    {
                        id: 'view-all-forex-broker-rebates',
                        name: 'view_all_forex_broker_rebates',
                        href: '/forex-brokers/forex-rebates?broker_type=broker',
                    },
                ],
            },
            {
                id: 'crypto-exchange-rebates',
                name: 'crypto_exchange_rebates',
                linksList: [
                    { id: 'all-crypto-exchanges', name: 'all_crypto_exchanges', brokerList: 'crypto' },
                    {
                        id: 'view-all-crypto-exchange-rebates',
                        name: 'view_all_crypto_exchange_rebates',
                        href: '/forex-brokers/forex-rebates?broker_type=crypto',
                    },
                ],
            },
            {
                id: 'prop-firm-rebates',
                name: 'prop_firm_rebates',
                linksList: [
                    { id: 'all-prop-firms', name: 'all_prop_firms', brokerList: 'prop_firm' },
                    {
                        id: 'view-all-prop-firm-rebates',
                        name: 'view_all_prop_firm_rebates',
                        href: '/forex-brokers/forex-rebates?broker_type=prop_firm',
                    },
                ],
            },
            { id: 'how-rebates-work', name: 'how_rebates_work', href: '#' },
            { id: 'rebate-calculator', name: 'rebate_calculator', href: '#' },
        ],
    },
    {
        id: 'ratings-reviews',
        name: 'ratings_reviews',
        subItems: [
            {
                id: 'forex-broker-ratings',
                name: 'forex_brokers',
                linksList: [
                    {
                        id: 'forex-broker-ratings-reviews',
                        name: 'forex_broker_ratings_reviews',
                        href: '/forex-brokers/compare?broker_type=broker',
                    },
                    { id: 'forex-broker-guides', name: 'forex_broker_guides', href: '#' },
                    { id: 'best-forex-brokers-2026', name: 'best_forex_brokers_2026', href: '#' },
                ],
            },
            {
                id: 'crypto-exchange-ratings',
                name: 'crypto_exchanges',
                linksList: [
                    {
                        id: 'crypto-exchange-ratings-reviews',
                        name: 'crypto_exchange_ratings_reviews',
                        href: '/forex-brokers/compare?broker_type=crypto',
                    },
                    { id: 'crypto-exchange-guides', name: 'crypto_exchange_guides', href: '#' },
                    { id: 'best-crypto-exchanges-2026', name: 'best_crypto_exchanges_2026', href: '#' },
                ],
            },
            {
                id: 'prop-firm-ratings',
                name: 'prop_firms',
                linksList: [
                    {
                        id: 'prop-firm-ratings-reviews',
                        name: 'prop_firm_ratings_reviews',
                        href: '/forex-brokers/compare?broker_type=prop_firm',
                    },
                    { id: 'prop-firm-guides', name: 'prop_firm_guides', href: '#' },
                    { id: 'best-prop-firms-2026', name: 'best_prop_firms_2026', href: '#' },
                ],
            },
            { id: 'submit-a-review', name: 'submit_a_review', href: '/login', localized: true },
        ],
    },
    {
        id: 'promotions-contests',
        name: 'promotions_contests',
        subItems: [
            { id: 'forex-broker-promotions', name: 'forex_broker_promotions', href: '#' },
            { id: 'forex-broker-contests', name: 'forex_broker_contests', href: '#' },
            { id: 'crypto-exchange-promotions', name: 'crypto_exchange_promotions', href: '#' },
            { id: 'crypto-exchange-contests', name: 'crypto_exchange_contests', href: '#' },
            { id: 'prop-firm-discounts-promotions', name: 'prop_firm_discounts_promotions', href: '#' },
            { id: 'prop-firm-contests', name: 'prop_firm_contests', href: '#' },
            { id: 'latest-offers', name: 'latest_offers', href: '#' },
        ],
    },
    {
        id: 'trading-tools',
        name: 'trading_tools',
        subItems: [
            {
                id: 'cashback-cost-tools',
                name: 'cashback_and_cost_tools',
                linksList: [
                    { id: 'rebate-calculator-tools', name: 'rebate_calculator', href: '#' },
                    { id: 'forex-spread-comparison', name: 'forex_spread_comparison', href: '#' },
                    { id: 'forex-swap-comparison', name: 'forex_swap_comparison', href: '#' },
                    { id: 'crypto-exchange-fee-calculator', name: 'crypto_exchange_fee_calculator', href: '#' },
                    { id: 'prop-firm-challenge-cost-calculator', name: 'prop_firm_challenge_cost_calculator', href: '#' },
                ],
            },
            {
                id: 'market-tools',
                name: 'market_tools',
                linksList: [
                    { id: 'economic-calendar', name: 'economic_calendar', href: '#' },
                    { id: 'interest-rate-table', name: 'interest_rate_table', href: '#' },
                    { id: 'market-volatility', name: 'market_volatility', href: '#' },
                    { id: 'market-correlation', name: 'market_correlation', href: '#' },
                    { id: 'currency-converter', name: 'currency_converter', href: '#' },
                ],
            },
            {
                id: 'knowledge-tools',
                name: 'knowledge_tools',
                linksList: [
                    { id: 'position-size-calculator', name: 'position_size_calculator', href: '#' },
                    { id: 'pip-calculator', name: 'pip_calculator', href: '#' },
                    { id: 'margin-calculator', name: 'margin_calculator', href: '#' },
                    { id: 'profit-loss-calculator', name: 'profit_loss_calculator', href: '#' },
                    { id: 'risk-position-calculator', name: 'risk_position_calculator', href: '#' },
                    { id: 'pivot-point-calculator', name: 'pivot_point_calculator', href: '#' },
                    { id: 'fibonacci-calculator', name: 'fibonacci_calculator', href: '#' },
                ],
            },
            { id: 'live-charts', name: 'live_charts', href: '#' },
        ],
    },
    {
        id: 'education',
        name: 'education',
        subItems: [
            {
                id: 'trading-academy',
                name: 'trading_academy',
                linksList: [
                    { id: 'learn-forex-trading', name: 'learn_forex_trading', href: '#' },
                    { id: 'learn-crypto-trading', name: 'learn_crypto_trading', href: '#' },
                    { id: 'learn-prop-trading', name: 'learn_prop_trading', href: '#' },
                ],
            },
            {
                id: 'understand-the-basics',
                name: 'understand_the_basics',
                linksList: [
                    { id: 'what-is-a-forex-broker', name: 'what_is_a_forex_broker', href: '#' },
                    { id: 'what-is-a-crypto-exchange', name: 'what_is_a_crypto_exchange', href: '#' },
                    { id: 'what-is-a-prop-firm', name: 'what_is_a_prop_firm', href: '#' },
                ],
            },
            {
                id: 'how-to-choose',
                name: 'how_to_choose',
                linksList: [
                    { id: 'choose-a-forex-broker', name: 'a_forex_broker', href: '#' },
                    { id: 'choose-a-crypto-exchange', name: 'a_crypto_exchange', href: '#' },
                    { id: 'choose-a-prop-firm', name: 'a_prop_firm', href: '#' },
                ],
            },
        ],
    },
    {
        id: 'community',
        name: 'community',
        subItems: [
            {
                id: 'latest-insights',
                name: 'latest_insights',
                linksList: [
                    { id: 'latest-posts', name: 'latest_posts', href: 'https://blog.fxrebate.eu/', external: true },
                    { id: 'market-insights', name: 'market_insights', href: 'https://blog.fxrebate.eu/?category=market-insights', external: true },
                    { id: 'trading-strategies', name: 'trading_strategies', href: 'https://blog.fxrebate.eu/?category=strategies', external: true },
                ],
            },
            {
                id: 'fxrebate-updates',
                name: 'fxrebate_updates',
                linksList: [
                    { id: 'forex-broker-news', name: 'forex_broker_news', href: 'https://blog.fxrebate.eu/?category=brokers', external: true },
                    { id: 'crypto-exchanges-news', name: 'crypto_exchanges_news', href: 'https://blog.fxrebate.eu/?category=crypto', external: true },
                    { id: 'prop-firm-news', name: 'prop_firm_news', href: 'https://blog.fxrebate.eu/?category=prop-firms', external: true },
                    { id: 'subscribe-newsletter', name: 'subscribe_to_newsletter', action: 'newsletter' },
                ],
            },
            { id: 'join-telegram-community', name: 'join_telegram_community', href: 'https://t.me/fxrebateme', external: true },
        ],
    },
    {
        id: 'affiliate-program',
        name: 'affiliate_program',
        href: '/#affiliate',
        localized: true,
    },
    {
        id: 'support',
        name: 'support',
        subItems: [
            { id: 'help-center', name: 'help_center', href: '#' },
            {
                id: 'support-faqs',
                name: 'faqs',
                linksList: [
                    { id: 'getting-started', name: 'getting_started', href: '#' },
                    { id: 'linking-account', name: 'linking_your_account', href: '#' },
                    { id: 'rebates-eligibility', name: 'rebates_eligibility', href: '#' },
                    { id: 'payments-withdrawals', name: 'payments_withdrawals', href: '#' },
                    { id: 'account-referrals', name: 'account_referrals', href: '#' },
                ],
            },
            { id: 'contact-us', name: 'contact_us', href: '#' },
            { id: 'live-chat', name: 'live_chat', href: '#' },
        ],
    },
    {
        id: 'company',
        name: 'company',
        subItems: [
            { id: 'about-us', name: 'about_us', href: '#' },
            {
                id: 'legal-documents',
                name: 'legal_documents',
                linksList: [
                    { id: 'terms-of-service', name: 'terms_of_service', href: '#' },
                    { id: 'privacy-policy', name: 'privacy_policy', href: '#' },
                    { id: 'cookie-policy', name: 'cookie_policy', href: '#' },
                    { id: 'affiliate-terms-of-service', name: 'affiliate_terms_of_service', href: '#' },
                    { id: 'risk-disclosure', name: 'risk_disclosure', href: '#' },
                ],
            },
            { id: 'careers', name: 'careers', href: '#' },
        ],
    },
];

export const socialItems = [
    {
        id: 1,
        name: 'LinkedIn',
        href: '#',
        icon: <SlSocialLinkedin className="text-xl transition-all duration-200 hover:text-accent" />,
    },
    {
        id: 2,
        name: 'Instagram',
        href: '#',
        icon: <SlSocialInstagram className="text-xl transition-all duration-200 hover:text-accent" />,
    },
    {
        id: 3,
        name: 'Facebook',
        href: '#',
        icon: <SlSocialFacebook className="text-xl transition-all duration-200 hover:text-accent" />,
    },
    {
        id: 4,
        name: 'Twitter',
        href: '#',
        icon: <SlSocialTwitter className="text-xl transition-all duration-200 hover:text-accent" />,
    },
    {
        id: 5,
        name: 'Telegram',
        href: '#',
        icon: <FaTelegramPlane className="text-xl transition-all duration-200 hover:text-accent" />,
    },
];

export const companyStats = {
    title: 'company_stats_title',
    stats: [
        { id: generateRandomId(), num: 10, nextSuffix: 'K+', subheading: 'active_clients' },
        { id: generateRandomId(), num: 20, nextSuffix: '+_years', subheading: 'experience_in_financial_markets' },
        { id: generateRandomId(), num: 10, prevSuffix: '$', nextSuffix: 'million_+', subheading: 'paid_in_rebates' },
        {
            id: generateRandomId(),
            num: 1,
            prevSuffix: '$',
            nextSuffix: 'million_+',
            subheading: 'paid_in_affiliate_commissions',
        },
    ],
};

export const ourPartners = {
    title: 'FXRebate_partners',
    items: [
        { id: generateRandomId(), name: 'FBS', href: '#', lightIcon: '/assets/partners/FBS-light.webp' },
        { id: generateRandomId(), name: 'Fortrade', href: '#', lightIcon: '/assets/partners/Fortrade-light.webp' },
        {
            id: generateRandomId(),
            name: 'LandPrime',
            href: '#',
            lightIcon: '/assets/partners/LandPrime-dark.webp',
            darkIcon: '/assets/partners/LandPrime-light.webp',
        },
        {
            id: generateRandomId(),
            name: 'M4Markets',
            href: '#',
            lightIcon: '/assets/partners/M4Markets-dark.webp',
            darkIcon: '/assets/partners/M4Markets-light.webp',
        },
        { id: generateRandomId(), name: 'TickMill', href: '#', lightIcon: '/assets/partners/TickMill-light.webp' },
        { id: generateRandomId(), name: 'TopFX', href: '#', lightIcon: '/assets/partners/TopFX-light.webp' },
    ],
};

export const ourPaymentMethods = {
    title: 'payment_options',
    methods: [
        { id: generateRandomId(), name: 'Skrill', href: '#', lightIcon: '/assets/payments/skrill.webp' },
        {
            id: generateRandomId(),
            name: 'Bank',
            href: '#',
            lightIcon: '/assets/payments/Bank-dark.webp',
            darkIcon: '/assets/payments/Bank-light.webp',
        },
        {
            id: generateRandomId(),
            name: 'Bitcoin',
            href: '#',
            lightIcon: '/assets/payments/dark-bitcoin.webp',
            darkIcon: '/assets/payments/light-bitcoin.webp',
        },
        {
            id: generateRandomId(),
            name: 'Ethereum',
            href: '#',
            lightIcon: '/assets/payments/Ethereum-dark.webp',
            darkIcon: '/assets/payments/Ethereum-light.webp',
        },
        { id: generateRandomId(), name: 'PayPal', href: '#', lightIcon: '/assets/payments/paypal.webp' },
        {
            id: generateRandomId(),
            name: 'Revolut',
            href: '#',
            lightIcon: '/assets/payments/revolut-light.svg',
            darkIcon: '/assets/payments/revolut-dark.svg',
        },
        {
            id: generateRandomId(),
            name: 'Wise',
            href: '#',
            lightIcon: '/assets/payments/wise-light.svg',
            darkIcon: '/assets/payments/wise-dark.svg',
        },
        { id: generateRandomId(), name: 'Tether', href: '#', lightIcon: '/assets/payments/Tether-light.webp' },
    ],
};

export const whyUs = {
    title: 'why_us',
    description:'why_us_header',

    features: [
        {
            id: generateRandomId(),
            darkBgImage: '/assets/whyUs/dark-cup.webp',
            lightBgImage: '/assets/whyUs/light-cup.webp',
            title: 'why_us_t',
            description: 'why_us_d',
        },
        {
            id: generateRandomId(),
            darkBgImage: '/assets/whyUs/dark-stairs.webp',
            lightBgImage: '/assets/whyUs/light-stairs.webp',
            title: 'why_us_t1',
            description:'why_us_d1',
        },
        {
            id: generateRandomId(),
            darkBgImage: '/assets/whyUs/dark-hand.webp',
            lightBgImage: '/assets/whyUs/light-hand.webp',
            title: 'why_us_t2',
            description: 'why_us_d2',

        },
        {
            id: generateRandomId(),
            darkBgImage: '/assets/whyUs/dark-shield.webp',
            lightBgImage: '/assets/whyUs/light-shield.webp',
            title: 'why_us_t3',
            description: 'why_us_d3',
        },
    ],
};

export const whyJoinUs = [
    {
        id: generateRandomId(),
        title: 'why_join_us_t1',
        description:'why_join_us_d1',
        className: 'dark:text-white dark:bg-black text-black bg-white',
        tagContent:'why_join_us'
    },
    {
        id: generateRandomId(),
        title: 'why_join_us_t2',
        description:'why_join_us_d2',
        className: 'dark:text-white dark:bg-dark-green-200 text-black bg-white-200',
    },
    {
        id: generateRandomId(),
        title: 'why_join_us_t3',
        description:'why_join_us_d3',
        className: 'dark:bg-white text-black bg-[#FBFBFB]',
        button: {
            text: 'btn_join_the_aff_network',
            iconImage: '/assets/icons/arrow-right.svg',
            href: '#',
        },
    },
    {
        id: generateRandomId(),
        title: 'why_join_us_t4',
        description: 'why_join_us_d4',
        className: 'dark:text-white dark:bg-black text-black bg-white-200',
        button: {
            text: 'btn_view_all_tools',
            iconImage: '/assets/icons/arrow-right.svg',
            href: '#',
        },
    },
    {
        id: generateRandomId(),
        title: 'why_join_us_t5',
        description:'why_join_us_d5',
        className: 'dark:bg-white text-black bg-[#FBFBFB]',
        button: {
            text: 'btn_contact_us',
            iconImage: '/assets/icons/arrow-right.svg',
            href: '#',
        },
    },
];

export const testimonials = {
    title: 'testimonials_title',
    items: [
        {
            id: generateRandomId(),
            name: 'John Doe',
            videoSrc: '/',
            userImage: '/assets/users/user.webp',
            date: '12 Dec, 2024',
            rating: '5.0 Review',
            quote: 'Lorem ipsum dolor sit amet consectetur. Commodo lobortis quam dignissim massa venenatis. Auctor molestie sit orci id ipsum. Pharetra tincidunt imperdiet pellentesque amet. Duis ultrices dui pharetra arcu. Tortor ante vestibulum auctor lacus dictum enim.',
        },
        {
            id: generateRandomId(),
            name: 'Emily Clark',
            videoSrc: '/',
            userImage: '/assets/users/user.webp',
            date: '12 Dec, 2024',
            rating: '5.0 Review',
            quote: 'Sit etiam quam lorem dui tortor facilisis. Amet mi velit dui cursus quis in vitae quisque non.',
        },
        {
            id: generateRandomId(),
            name: 'Alice Smith',
            videoSrc: '/',
            userImage: '/assets/users/user.webp',
            date: '12 Dec, 2024',
            rating: '5.0 Review',
            quote: 'Lorem ipsum dolor sit amet consectetur. Commodo lobortis quam dignissim massa venenatis. Auctor molestie sit orci id ipsum. Pharetra tincidunt imperdiet pellentesque amet. Duis ultrices dui pharetra arcu. Tortor ante vestibulum auctor lacus dictum enim.',
        },
        {
            id: generateRandomId(),
            name: 'Bob Johnson',
            videoSrc: '/',
            userImage: '/assets/users/user.webp',
            date: '12 Dec, 2024',
            rating: '5.0 Review',
            quote: 'Sit etiam quam lorem dui tortor facilisis. Amet mi velit dui cursus quis in vitae quisque non.',
        },
        {
            id: generateRandomId(),
            name: 'Charlie Brown',
            videoSrc: '/',
            userImage: '/assets/users/user.webp',
            date: '12 Dec, 2024',
            rating: '5.0 Review',
            quote: 'Lorem ipsum dolor sit amet consectetur. Commodo lobortis quam dignissim massa venenatis. Auctor molestie sit orci id ipsum. Pharetra tincidunt imperdiet pellentesque amet. Duis ultrices dui pharetra arcu. Tortor ante vestibulum auctor lacus dictum enim.',
        },
        {
            id: generateRandomId(),
            name: 'Diana Prince',
            videoSrc: '/',
            userImage: '/assets/users/user.webp',
            date: '12 Dec, 2024',
            rating: '5.0 Review',
            quote: 'Sit etiam quam lorem dui tortor facilisis. Amet mi velit dui cursus quis in vitae quisque non.',
        },
    ],
};

export const footerContent = {
    disclaimer:
        'It is possible that you can lose all of the money you deposit, and in some circumstance you may even be required to deposit additional sums to cover you loses. By undertaking these types of high risk trades you acknowledge that you are trading with your available risk capital and any losses you may incur will not adversely affect your lifestyle. The high degree of leverage can work against you as well as for you. You must be aware of the risks of investing in forex, futures, and options and be willing to accept them in order to trade in these markets. Forex trading involves substantial risk of loss and is not suitable for all investors. Please do not trade with borrowed money or money you cannot afford to lose. This website is neither a solicitation nor an offer to Buy or Sell currencies, futures, or options. No representation is being made that any account will or is likely to achieve profits or losses similar to those discussed on this website. Any opinions, news, research, analysis, prices, or other information contained on this website is provided as general market commentary and does not constitute investment advice. Website owners and affiliates will not accept liability for any loss or damage, including without limitation to, any loss of profit, which may arise directly or indirectly from the use of or reliance on such information. Please remember that the past performance of any trading system or methodology is not necessarily indicative of future results. Trading foreign exchange, commodity futures, options, precious metals and other over-the-counter or no-exchange products carries a high level of risk and may not be suitable for all investors.',
    navItems: [
        {
            title: 'Main',
            items: [
                { name: 'Forex Brokers', href: '#' },
                { name: 'Crypto Exchanges', href: '#' },
                { name: 'Prop Firms', href: '#' },
                { name: 'Affiliate Program', href: '#' },
            ],
        },
        {
            title: 'Tools & Education',
            items: [
                { name: 'Trading Academy', href: '#' },
                { name: 'Trading Tools', href: '#' },
                { name: 'Charts', href: '#' },
                { name: 'Blog', href: '#' },
                { name: 'Telegram', href: '#' },
            ],
        },
        {
            title: 'Company information',
            items: [
                { name: 'About us', href: '#' },
                { name: 'Contact', href: '#' },
                { name: 'Help Center', href: '#' },
                { name: 'Terms of Service', href: '#' },
                { name: 'Privacy Policy', href: '#' },
            ],
        },
    ],
};
