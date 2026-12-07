import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { formatEther } from 'ethers';
import { blockchain, configured, db, queryCampaignEvents } from '@/lib/server';
import { campaignMetadata } from '@/lib/schema';
import type { Donation } from '@/lib/campaigns';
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
    const { events, nextCursor } = await queryCampaignEvents('donation', contract.filters.DonationReceived(id), row.creationBlock, cursor);
    const donations: Donation[] = events.map(e => ({ address: String(e.args.donor), amount: formatEther(e.args.amount), hash: e.transactionHash, date: new Date(Number(e.args.timestamp) * 1000).toISOString() }));
    return NextResponse.json({ donations, nextCursor: nextCursor !== null ? String(nextCursor) : null });
  } catch (error) { console.error('Donation history failed:', error); return NextResponse.json({ error: 'Riwayat transaksi belum dapat dimuat.' }, { status: 503 }); }
}
