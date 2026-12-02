import { NextResponse } from "next/server";
import { getWalletSummary, parseAddresses } from "@/lib/hyperliquid";

/**
 * GET /api/balance/:addresses
 * `addresses` is one or more EVM addresses concatenated (0xabc...0xdef...).
 */
export async function GET(
  _req: Request,
  { params }: { params: { address: string } },
) {
  const addresses = parseAddresses(params.address);
  if (addresses.length === 0) {
    return NextResponse.json({ error: "No valid address provided" }, { status: 400 });
  }

  try {
    const balances = await Promise.all(addresses.map(getWalletSummary));
    return NextResponse.json(balances);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
