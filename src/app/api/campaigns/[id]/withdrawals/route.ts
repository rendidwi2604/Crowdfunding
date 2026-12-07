import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { formatEther } from 'ethers';
import { blockchain, configured, db, queryCampaignEvents } from '@/lib/server';
import { campaignMetadata } from '@/lib/schema';
import type { Withdrawal } from '@/lib/campaigns';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!configured()) return NextResponse.json({ error: 'Sepolia belum dikonfigurasi.' }, { status: 503 });
  const { id } = await context.params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: 'ID tidak valid.' }, { status: 400 });
  try {
    const [row] = await db().select().from(campaignMetadata).where(eq(campaignMetadata.id, id));
    if (!row) return NextResponse.json({ error: 'Kampanye tidak ditemukan.' }, { status: 404 });
    const cursor = new URL(request.url).searchParams.get('cursor');
    if (cursor && !/^\d+$/.test(cursor)) return NextResponse.json({ error: 'Cursor tidak valid.' }, { status: 400 });
    const { contract } = await blockchain();
    const { events, nextCursor } = await queryCampaignEvents('withdrawal', contract.filters.FundsWithdrawn(id), row.creationBlock, cursor);
    const withdrawals: Withdrawal[] = events.map(e => ({ address: String(e.args.creator), amount: formatEther(e.args.amount), totalWithdrawn: formatEther(e.args.totalWithdrawn), hash: e.transactionHash, date: new Date(Number(e.args.timestamp) * 1000).toISOString() }));
    return NextResponse.json({ withdrawals, nextCursor: nextCursor !== null ? String(nextCursor) : null });
  } catch (error) {
    console.error('Withdrawal history failed:', error);
    return NextResponse.json({ error: 'Riwayat pencairan belum dapat dimuat.' }, { status: 503 });
  }
}
