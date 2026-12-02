const HYPERLIQUID_INFO_URL = "https://api.hyperliquid.xyz/info";

const ADDRESS_REGEX = /0x[a-fA-F0-9]{40}/g;

export interface Position {
  asset: string;
  positionValue: string;
  marginUsed: string;
  leverage: number;
  entryPx: string;
  liquidationPx: string | null;
  unrealizedPnl: string;
}

export interface WalletSummary {
  address: string;
  totalRawUsd: string | undefined;
  positions: Position[];
  portfolioValue: string;
  lastPnl: string;
}

type PortfolioPeriod = "day" | "week" | "month" | "allTime";

interface PortfolioData {
  vlm: string;
  pnlHistory: [number, string][];
}

/** Extracts every valid EVM address from a string (e.g. a concatenated URL segment). */
export function parseAddresses(input: string): string[] {
  return input.match(ADDRESS_REGEX) ?? [];
}

async function postInfo<T>(body: Record<string, unknown>): Promise<T> {
  const response = await fetch(HYPERLIQUID_INFO_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-cache",
  });

  if (!response.ok) {
    throw new Error(`Hyperliquid API responded with status: ${response.status}`);
  }

  return response.json();
}

function fetchClearinghouseState(address: string) {
  return postInfo<any>({ type: "clearinghouseState", user: address });
}

/** The portfolio endpoint returns a list of [period, data] tuples. */
async function fetchPortfolio(
  address: string,
  period: PortfolioPeriod = "allTime",
): Promise<PortfolioData> {
  const periods = await postInfo<[string, PortfolioData][]>({
    type: "portfolio",
    user: address,
  });
  const entry = periods.find(([name]) => name === period);
  if (!entry) {
    throw new Error(`Portfolio period "${period}" not found`);
  }
  return entry[1];
}

export async function getWalletSummary(address: string): Promise<WalletSummary> {
  const [state, portfolio] = await Promise.all([
    fetchClearinghouseState(address),
    fetchPortfolio(address),
  ]);

  const positions: Position[] = (state?.assetPositions ?? []).map(
    ({ position }: any) => ({
      asset: position.coin,
      positionValue: position.positionValue,
      marginUsed: position.marginUsed,
      leverage: position.leverage.value,
      entryPx: position.entryPx,
      liquidationPx: position.liquidationPx,
      unrealizedPnl: position.unrealizedPnl,
    }),
  );

  const { pnlHistory, vlm } = portfolio;
  const lastPnl = pnlHistory.length > 0 ? pnlHistory[pnlHistory.length - 1][1] : "0";

  return {
    address,
    totalRawUsd: state?.crossMarginSummary?.totalRawUsd,
    positions,
    portfolioValue: vlm,
    lastPnl,
  };
}
