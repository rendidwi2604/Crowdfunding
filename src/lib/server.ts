import 'server-only';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { Contract, type DeferredTopicFilter, EventLog, JsonRpcProvider, isAddress } from 'ethers';
import { ABI, CONTRACT_ADDRESS, SEPOLIA_ID } from './contract';
export const databaseConfigured = () => Boolean(process.env.DATABASE_URL);
export const configured = () => Boolean(isAddress(CONTRACT_ADDRESS) && databaseConfigured() && process.env.SEPOLIA_RPC_URL);
let database: ReturnType<typeof drizzle> | undefined;
export function db() {
  if (!process.env.DATABASE_URL) throw new Error('PostgreSQL belum dikonfigurasi.');
  return database ??= drizzle(postgres(process.env.DATABASE_URL, { max: 5, prepare: false }));
}
export async function blockchain() {
  if (!configured()) throw new Error('Integrasi Sepolia belum dikonfigurasi.');
  const provider = new JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  const network = await provider.getNetwork();
  if (network.chainId !== BigInt(SEPOLIA_ID)) throw new Error('RPC harus menggunakan jaringan Sepolia.');
  return { provider, contract: new Contract(CONTRACT_ADDRESS, ABI, provider) };
}

type AssetTransfer = { blockNum: string; value: number | null; category: string };
type AssetTransfersResponse = { transfers?: AssetTransfer[]; pageKey?: string };

function groupBlocksIntoWindows(blocks: number[], maxSpan = 9): Array<[number, number]> {
  if (!blocks.length) return [];
  const sortedDesc = [...new Set(blocks)].sort((a, b) => b - a);
  const windows: Array<[number, number]> = [];
  let high = sortedDesc[0];
  let low = sortedDesc[0];
  for (let i = 1; i < sortedDesc.length; i++) {
    const block = sortedDesc[i];
    if (high - block <= maxSpan) {
      low = block;
    } else {
      windows.push([low, high]);
      high = block;
      low = block;
    }
  }
  windows.push([low, high]);
  return windows;
}

export async function queryCampaignEvents(
  kind: 'donation' | 'withdrawal',
  filter: DeferredTopicFilter,
  creationBlock: number,
  cursor: string | null,
): Promise<{ events: EventLog[]; nextCursor: number | null }> {
  const { contract, provider } = await blockchain();
  const latest = await provider.getBlockNumber();
  const to = Math.min(cursor ? Number(cursor) : latest, latest);
  if (to < creationBlock) return { events: [], nextCursor: null };

  const fromHex = `0x${creationBlock.toString(16)}`;
  const toHex = `0x${to.toString(16)}`;

  try {
    let candidateBlocks: number[] = [];
    let truncatedByPage = false;

    if (kind === 'donation') {
      const incoming = await provider.send('alchemy_getAssetTransfers', [{
        fromBlock: fromHex,
        toBlock: toHex,
        toAddress: CONTRACT_ADDRESS,
        category: ['external', 'internal'],
        excludeZeroValue: true,
        order: 'desc',
        maxCount: '0x3e8',
      }]) as AssetTransfersResponse;
      candidateBlocks = (incoming.transfers ?? []).map(t => Number.parseInt(t.blockNum, 16)).filter(Number.isFinite);
      truncatedByPage = Boolean(incoming.pageKey);
    } else {
      const [directCalls, internalPayouts] = await Promise.all([
        provider.send('alchemy_getAssetTransfers', [{
          fromBlock: fromHex,
          toBlock: toHex,
          toAddress: CONTRACT_ADDRESS,
          category: ['external'],
          excludeZeroValue: false,
          order: 'desc',
          maxCount: '0x3e8',
        }]) as Promise<AssetTransfersResponse>,
        provider.send('alchemy_getAssetTransfers', [{
          fromBlock: fromHex,
          toBlock: toHex,
          fromAddress: CONTRACT_ADDRESS,
          category: ['internal'],
          excludeZeroValue: true,
          order: 'desc',
          maxCount: '0x3e8',
        }]) as Promise<AssetTransfersResponse>,
      ]);
      const zeroValueCallBlocks = (directCalls.transfers ?? [])
        .filter(t => !t.value || Number(t.value) === 0)
        .map(t => Number.parseInt(t.blockNum, 16));
      const payoutBlocks = (internalPayouts.transfers ?? [])
        .map(t => Number.parseInt(t.blockNum, 16));
      candidateBlocks = [...zeroValueCallBlocks, ...payoutBlocks].filter(Number.isFinite);
      truncatedByPage = Boolean(directCalls.pageKey || internalPayouts.pageKey);
    }

    if (!candidateBlocks.length) return { events: [], nextCursor: null };

    const windows = groupBlocksIntoWindows(candidateBlocks, 9);
    const maxWindows = 30;
    const activeWindows = windows.slice(0, maxWindows);
    const windowResults = await Promise.all(
      activeWindows.map(([wFrom, wTo]) => contract.queryFilter(filter, wFrom, wTo)),
    );

    const events: EventLog[] = [];
    for (const logs of windowResults) {
      const parsed = logs.filter((e): e is EventLog => e instanceof EventLog).reverse();
      events.push(...parsed);
    }

    let nextCursor: number | null = null;
    if (windows.length > maxWindows) {
      const oldestScanned = activeWindows[activeWindows.length - 1][0];
      nextCursor = oldestScanned > creationBlock ? oldestScanned - 1 : null;
    } else if (truncatedByPage) {
      const oldestTransferBlock = Math.min(...candidateBlocks);
      nextCursor = oldestTransferBlock > creationBlock ? oldestTransferBlock - 1 : null;
    }
    return { events, nextCursor };
  } catch {
    // Fallback for non-Alchemy RPC endpoints that do not support alchemy_getAssetTransfers
    for (const span of [4999, 999, 9]) {
      try {
        const from = Math.max(creationBlock, to - span);
        const raw = await contract.queryFilter(filter, from, to);
        const events = raw.filter((e): e is EventLog => e instanceof EventLog).reverse();
        return { events, nextCursor: from > creationBlock ? from - 1 : null };
      } catch (err) {
        if (span === 9) throw err;
      }
    }
    return { events: [], nextCursor: null };
  }
}
