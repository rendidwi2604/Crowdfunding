import { isAddress, type Eip1193Provider } from 'ethers';

export interface WalletProvider extends Eip1193Provider {
  isMetaMask?: boolean;
  isOkxWallet?: boolean;
  isOKExWallet?: boolean;
  isPhantom?: boolean;
  isRabby?: boolean;
  isBraveWallet?: boolean;
  providers?: WalletProvider[];
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
}

interface Eip6963ProviderDetail {
  info: { rdns?: string; name?: string };
  provider: WalletProvider;
}

let cachedMetaMaskProvider: WalletProvider | null = null;

if (typeof window !== 'undefined') {
  window.addEventListener('eip6963:announceProvider', ((event: CustomEvent<Eip6963ProviderDetail>) => {
    const rdns = event.detail?.info?.rdns || '';
    if (rdns === 'io.metamask' || rdns === 'io.metamask.flask') {
      cachedMetaMaskProvider = event.detail.provider;
    }
  }) as EventListener);
  window.dispatchEvent(new Event('eip6963:requestProvider'));
}

export async function getMetaMaskProvider(): Promise<WalletProvider | undefined> {
  if (typeof window === 'undefined') return undefined;
  if (cachedMetaMaskProvider) return cachedMetaMaskProvider;

  await new Promise<void>(resolve => {
    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        window.removeEventListener('eip6963:announceProvider', onAnnounce as EventListener);
        resolve();
      }
    };
    const onAnnounce = (event: CustomEvent<Eip6963ProviderDetail>) => {
      const rdns = event.detail?.info?.rdns || '';
      if (rdns === 'io.metamask' || rdns === 'io.metamask.flask') {
        cachedMetaMaskProvider = event.detail.provider;
        finish();
      }
    };
    window.addEventListener('eip6963:announceProvider', onAnnounce as EventListener);
    window.dispatchEvent(new Event('eip6963:requestProvider'));
    setTimeout(finish, 120);
  });

  if (cachedMetaMaskProvider) return cachedMetaMaskProvider;

  const eth = (window as Window & { ethereum?: WalletProvider }).ethereum;
  if (eth?.providers?.length) {
    const dedicated = eth.providers.find(
      p => p.isMetaMask && !p.isOkxWallet && !p.isOKExWallet && !p.isPhantom && !p.isRabby && !p.isBraveWallet,
    );
    if (dedicated) return dedicated;
  }
  return eth;
}

// Use eth_requestAccounts for standard connection (resolves immediately if already authorized),
// and wallet_requestPermissions only when explicitly switching accounts.
export async function walletAccount(provider: Eip1193Provider, selectAccount = false): Promise<string> {
  if (selectAccount) {
    await provider.request({ method: 'wallet_requestPermissions', params: [{ eth_accounts: {} }] });
  }
  const accounts: unknown = await provider.request({
    method: selectAccount ? 'eth_accounts' : 'eth_requestAccounts',
  });
  if (!Array.isArray(accounts) || typeof accounts[0] !== 'string' || !isAddress(accounts[0])) {
    throw new Error('Belum ada akun wallet yang terhubung. Klik Hubungkan MetaMask lalu pilih akun yang ingin digunakan.');
  }
  return accounts[0];
}
