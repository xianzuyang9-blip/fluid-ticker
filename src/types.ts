export type TickerTier = 'explorer' | 'spark' | 'build' | 'ship' | 'scale' | 'growth' | 'enterprise';

export interface PriceMeta {
  tier: TickerTier;
  remaining: number;
}

export interface PriceData {
  [currency: string]: number;
}

export interface PriceResponse {
  data: PriceData;
  meta: PriceMeta;
}

export interface BatchPriceResponse {
  data: Record<string, PriceData>;
  meta: PriceMeta;
}

export interface CoinMarket {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  total_volume: number;
  image?: string;
}

export interface MarketsResponse {
  data: CoinMarket[];
  meta: PriceMeta;
}

export interface TrendingCoin {
  item: {
    id: string;
    name: string;
    symbol: string;
    market_cap_rank?: number;
    price_btc?: number;
  };
}

export interface TrendingResponse {
  data: { coins: TrendingCoin[] };
  meta: PriceMeta;
}

export interface SearchResult {
  id: string;
  name: string;
  symbol: string;
  market_cap_rank?: number;
}

export interface SearchResponse {
  data: { coins: SearchResult[] };
  meta: PriceMeta;
}

export interface MarketChart {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
}

export interface ChartResponse {
  data: MarketChart;
  meta: PriceMeta;
}

export interface GlobalData {
  data: {
    total_market_cap?: Record<string, number>;
    total_volume?: Record<string, number>;
    market_cap_percentage?: Record<string, number>;
    active_cryptocurrencies?: number;
  };
}

export interface GlobalResponse {
  data: GlobalData;
  meta: PriceMeta;
}

export interface FluidTickerOptions {
  apiKey?: string;
  baseUrl?: string;
  timeout?: number;
}

export interface FluidTickerError extends Error {
  status: number;
  tier?: string;
  upgradeUrl?: string;
  retryAfterMs?: number;
}
