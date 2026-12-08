import { BrowserProvider, Contract } from 'ethers';
import { getMetaMaskProvider, walletAccount, type WalletProvider } from './wallet';
export type { WalletProvider };
export const SEPOLIA_ID = 11155111;
export const CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '').trim();
export const ABI = [
  'function campaignCount() view returns (uint256)',
  'function createCampaign(uint256 target, uint256 deadline) returns (uint256)',
  'function donateToCampaign(uint256 campaignId) payable',
  'function withdrawFunds(uint256 campaignId, uint256 amount)',
  'function getCampaignDetails(uint256 campaignId) view returns (address creator, uint256 target, uint256 deadline, uint256 raised, uint256 withdrawn)',
  'event CampaignCreated(uint256 indexed campaignId, address indexed creator, uint256 target, uint256 deadline)',
  'event DonationReceived(uint256 indexed campaignId, address indexed donor, uint256 amount, uint256 timestamp)',
  'event FundsWithdrawn(uint256 indexed campaignId, address indexed creator, uint256 amount, uint256 totalWithdrawn, uint256 timestamp)',
];
declare global { interface Window { ethereum?: WalletProvider } }
export async function connectWallet({ selectAccount = false }: { selectAccount?: boolean } = {}) {
  const ethereum = await getMetaMaskProvider();
  if (!ethereum) throw new Error('MetaMask belum ditemukan. Instal ekstensi MetaMask atau buka melalui browser MetaMask.');
  const address = await walletAccount(ethereum, selectAccount);
  const chain = await ethereum.request({ method: 'eth_chainId' });
  if (String(chain).toLowerCase() !== '0xaa36a7') {
    await ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0xaa36a7' }] });
  }
  const provider = new BrowserProvider(ethereum);
  const signer = await provider.getSigner(address);
  return { ethereum, provider, signer, address: await signer.getAddress() };
}
export async function writeContract(expectedAddress: string) {
  if (!CONTRACT_ADDRESS) throw new Error('Kontrak Sepolia belum dikonfigurasi. Isi NEXT_PUBLIC_CONTRACT_ADDRESS dengan alamat kontrak di Sepolia.');
  const connection = await connectWallet();
  if (connection.address.toLowerCase() !== expectedAddress.toLowerCase()) throw new Error('Akun MetaMask berubah. Hubungkan ulang dompet Anda.');
  return { ...connection, contract: new Contract(CONTRACT_ADDRESS, ABI, connection.signer) };
}
export const friendlyError = (error: unknown): string => {
  const e = error as { code?: string | number; reason?: string; shortMessage?: string; message?: string };
  if (e.code === 'ACTION_REJECTED' || e.code === 4001) return 'Permintaan dibatalkan di dompet. Anda dapat mencoba lagi.';
  if (e.code === 'INSUFFICIENT_FUNDS') return 'Saldo Sepolia ETH belum cukup untuk jumlah donasi dan gas.';
  if (e.code === -32002) return 'Ada permintaan MetaMask yang masih menunggu. Buka MetaMask dan selesaikan permintaan tersebut.';
  if (e.code === 4200 || e.code === -32601) return 'Wallet ini belum mendukung pemilihan akun. Buka MetaMask dan hubungkan akun yang diinginkan melalui izin situs.';
  const raw = `${e.reason || ''} ${e.shortMessage || ''} ${e.message || ''}`;
  if (raw.includes('Funding still active')) return 'Kontrak Sepolia yang terpasang masih memakai versi lama yang mengunci pencairan hingga target atau batas waktu berakhir. Deploy ulang contracts/Crowdfunding.sol versi terbaru untuk mencairkan kapan saja.';
  return e.shortMessage || e.message || 'Terjadi kesalahan. Silakan coba lagi.';
};
