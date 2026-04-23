import type {
  FluidTickerOptions,
  FluidTickerError,
  PriceResponse,
  BatchPriceResponse,
  MarketsResponse,
  TrendingResponse,
  SearchResponse,
  ChartResponse,
  GlobalResponse,
} from './types.js';

const DEFAULT_BASE_URL = 'https://fluidnative.com';
const DEFAULT_TIMEOUT = 10_000;

export class FluidTicker {
  private readonly apiKey?: string;
  private readonly baseUrl: string;
  private readonly timeout: number;

  constructor(options: FluidTickerOptions = {}) {
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/$/, '');
    this.timeout = options.timeout ?? DEFAULT_TIMEOUT;
  }

  private headers(): Record<string, string> {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.apiKey) h['x-fluid-ticker-key'] = this.apiKey;
    return h;
  }

  private async fetch<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${this.baseUrl}/api/ticker${path}`);
    if (params) {
      Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);

    let res: Response;
    try {
      res = await fetch(url.toString(), {
        headers: this.headers(),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    const body = await res.json() as any;

    if (!res.ok) {
      const err = new Error(body.error ?? `HTTP ${res.status}`) as FluidTickerError;
      err.status = res.status;
      err.tier = body.tier;
      err.upgradeUrl = body.upgrade_url;
      err.retryAfterMs = body.retry_after_ms;
      throw err;
    }

    return body as T;
  }

  /** Spot price for a single coin. Available on all tiers. */
  async getPrice(coinId: string, currency = 'usd'): Promise<PriceResponse> {
    return this.fetch<PriceResponse>(`/price/${coinId}`, { currency });
  }

  /** Spot prices for multiple coins in one call. Available on all tiers. */
  async getPrices(coinIds: string[], currency = 'usd'): Promise<BatchPriceResponse> {
    return this.fetch<BatchPriceResponse>('/prices', { ids: coinIds.join(','), currency });
  }

  /** Paginated market data list. Requires Build tier or higher. */
  async getMarkets(options?: { currency?: string; page?: number; perPage?: number }): Promise<MarketsResponse> {
    return this.fetch<MarketsResponse>('/markets', {
      currency: options?.currency ?? 'usd',
      page: String(options?.page ?? 1),
      per_page: String(options?.perPage ?? 50),
    });
  }

  /** Trending coins. Requires Build tier or higher. */
  async getTrending(): Promise<TrendingResponse> {
    return this.fetch<TrendingResponse>('/trending');
  }

  /** Search coins by name or symbol. Requires Build tier or higher. */
  async search(query: string): Promise<SearchResponse> {
    return this.fetch<SearchResponse>('/search', { q: query });
  }

  /** OHLC / price history chart data. Requires Ship tier or higher. */
  async getMarketChart(coinId: string, days = 7): Promise<ChartResponse> {
    return this.fetch<ChartResponse>(`/chart/${coinId}`, { days: String(days) });
  }

  /** Global crypto market data. Requires Build tier or higher. */
  async getGlobal(): Promise<GlobalResponse> {
    return this.fetch<GlobalResponse>('/global');
  }
}
