import { NextResponse } from 'next/server';
import { formatEther, Interface, verifyMessage } from 'ethers';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { blockchain, configured, db } from '@/lib/server';
import { campaignMetadata, users } from '@/lib/schema';
import { metadataSchema } from '@/lib/campaigns';
import { ABI, CONTRACT_ADDRESS } from '@/lib/contract';
import { metadataMessage } from '@/lib/signature';
export const dynamic = 'force-dynamic';
export async function GET() {
  if (!configured()) return NextResponse.json({ error: 'Integrasi Sepolia belum dikonfigurasi. Isi NEXT_PUBLIC_CONTRACT_ADDRESS, SEPOLIA_RPC_URL, dan DATABASE_URL.' }, { status: 503 });
  try {
    const rows = await db().select({ campaign: campaignMetadata, registeredName: users.name }).from(campaignMetadata).leftJoin(users, eq(campaignMetadata.creatorAddress, users.walletAddress));
    const { contract } = await blockchain();
    const count = Number(await contract.campaignCount());
    const validRows = rows.filter(({ campaign: row }) => /^\d+$/.test(row.id) && Number(row.id) < count);
    const campaigns = await Promise.all(validRows.map(async ({ campaign: row, registeredName }) => {
      const c = await contract.getCampaignDetails(row.id);
      return { id: row.id, title: row.title, description: row.description, category: row.category, image: row.imageUrl, location: row.location, creator: c.creator, organizer: row.organizer, registeredName, target: formatEther(c.target), raised: formatEther(c.raised), withdrawn: formatEther(c.withdrawn), deadline: new Date(Number(c.deadline) * 1000).toISOString(), donations: [], withdrawals: [], creationBlock: row.creationBlock };
    }));
    return NextResponse.json({ campaigns });
  } catch (error) { console.error('Campaign read failed:', error); return NextResponse.json({ error: 'Kampanye belum dapat dimuat dari Sepolia. Coba muat ulang.' }, { status: 503 }); }
}
const requestSchema = z.object({ transactionHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/), signature: z.string().max(500), metadata: metadataSchema });
export async function POST(request: Request) {
  if (!configured()) return NextResponse.json({ error: 'Integrasi Sepolia belum dikonfigurasi.' }, { status: 503 });
  try {
    const maxBytes = 2 * 1024 * 1024;
    const reader = request.body?.getReader();
    const decoder = new TextDecoder();
    let raw = '', size = 0;
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes) {
          await reader.cancel();
          return NextResponse.json({ error: 'Data terlalu besar. Upload gambar maksimal 1 MB.' }, { status: 413 });
        }
        raw += decoder.decode(value, { stream: true });
      }
      raw += decoder.decode();
    }
    const { transactionHash, signature, metadata } = requestSchema.parse(JSON.parse(raw));
    const { provider } = await blockchain();
    let receipt = await provider.getTransactionReceipt(transactionHash);
    for (let attempt = 0; !receipt && attempt < 8; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      receipt = await provider.getTransactionReceipt(transactionHash);
    }
    if (!receipt) return NextResponse.json({ error: 'Transaksi belum terlihat di RPC Sepolia. Tunggu beberapa detik lalu klik "Simpan metadata".' }, { status: 503 });
    if (receipt.status !== 1) return NextResponse.json({ error: 'Transaksi pembuatan kampanye gagal di blockchain.' }, { status: 400 });
    if (receipt.to?.toLowerCase() !== CONTRACT_ADDRESS.toLowerCase()) return NextResponse.json({ error: 'Transaksi ditujukan ke alamat kontrak yang berbeda dari konfigurasi aplikasi.' }, { status: 400 });
    const abi = new Interface(ABI);
    const event = receipt.logs.filter(l => l.address.toLowerCase() === CONTRACT_ADDRESS.toLowerCase()).map(l => { try { return abi.parseLog(l); } catch { return null; } }).find(l => l?.name === 'CampaignCreated');
    if (!event) return NextResponse.json({ error: 'Transaksi bukan pembuatan kampanye.' }, { status: 400 });
    const creator = String(event.args.creator).toLowerCase();
    if (verifyMessage(metadataMessage(transactionHash, metadata, CONTRACT_ADDRESS), signature).toLowerCase() !== creator) return NextResponse.json({ error: 'Tanda tangan harus berasal dari pembuat kampanye.' }, { status: 403 });
    await db().transaction(async tx => {
      await tx.insert(users).values({ walletAddress: creator, name: metadata.organizer }).onConflictDoNothing();
      const values = { id: String(event.args.campaignId), creatorAddress: creator, title: metadata.title, description: metadata.description, imageUrl: metadata.image, category: metadata.category, location: metadata.location, organizer: metadata.organizer, creationBlock: receipt.blockNumber, transactionHash };
      await tx.insert(campaignMetadata).values(values).onConflictDoUpdate({
        target: campaignMetadata.id,
        set: { ...values, createdAt: new Date() },
      });
    });
    return NextResponse.json({ id: String(event.args.campaignId) }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof SyntaxError) return NextResponse.json({ error: 'Metadata kampanye tidak valid.' }, { status: 400 });
    console.error('Metadata save failed:', error);
    return NextResponse.json({ error: 'Metadata belum tersimpan. Transaksi tetap aman; coba simpan metadata kembali.' }, { status: 503 });
  }
}
