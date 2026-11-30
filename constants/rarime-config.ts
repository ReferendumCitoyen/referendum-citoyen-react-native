/**
 * Centralised Rarime / FreedomTool configuration for both "Mainnet" and
 * Q-Testnet (chainId 7369, https://rpc.qtestnet.org).
 *
 * "Mainnet" is Rarimo's deployment on Gnosis Chain (chainId 100) since
 * November 2026. Until then it was Rarimo's own L2 (chainId 7368,
 * https://l2.rarimo.com). The move changed the chain, every contract address
 * and the backend host (one host, https://do.rarimo.com, for both relayers
 * and for IPFS). The contracts, their selectors, the circuits and the
 * verification keys are the same: each Gnosis verifier's bytecode differs
 * from its L2 counterpart only by the compiler's metadata hash (read on
 * 2026-11-16). Source: Rarimo's migration guide of 2026-11-16.
 *
 * Older comments across the code base still quote the L2 addresses
 * (Registration2 `0x11BB4B14AA…`, CertificatesSMT `0xA8b350d6…`, …) where
 * they record what was observed there; they are history, not configuration.
 *
 * Why two networks live side-by-side:
 * - Mainnet is where the rarime-app's own French-passport identity
 *   registration succeeded — the on-chain `registerViaNoir(...)` path on
 *   Registration2 `0x11BB4B14AA…`. CSCA chain for HSM_DS_1 is already
 *   permanently in `CertificatesSMT` `0xA8b350d6…` (block 2329) so any
 *   French passport using HSM_DS_1 can register here.
 * - Q-Testnet still hosts the legacy `RegistrationSimple` light-registrator
 *   flow that the @rarimo/rarime-rn-sdk implements. TD3 passports return 400
 *   from the light-registrator endpoint there (Noir-base64 vs Groth16-JSON
 *   schema mismatch) — see HANDOFF-FRENCH-PASSPORT.md. Kept as a fallback /
 *   playground for the light path while the heavy Noir circuit lands.
 *
 * The active network is chosen via NetworkContext (persisted to
 * AsyncStorage); the home screen, voting flow and Step 7 all read through
 * `getRarimeConfig(network)` / `getFreedomToolConfig(network)` so a switch
 * in Settings propagates without prop drilling.
 */

import { BUNDLED_PROPOSAL_METADATA } from './bundled-proposal-metadata';

export type Network = 'testnet' | 'mainnet';

/** Default for fresh installs. Switched to Mainnet on 2026-05-22 once the
 * CNIe registration + voting paths were verified end-to-end. Settings → Dev
 * tools still lets the user flip to Testnet for debugging. */
export const DEFAULT_NETWORK: Network = 'mainnet';

// ---------------------------------------------------------------------------
// Q-Testnet (chainId 7369, light-registrator flow — currently broken for TD3)
// ---------------------------------------------------------------------------
export const RARIME_TESTNET_CONFIG = {
  contractsConfiguration: {
    stateKeeperAddress: '0x12883d5F530AF7EC2adD7cEC29Cf84215efCf4D8',
    registerSimpleContractAddress:
      '0x1b6ae4b80F0f26DC53731D1d7aA31fc3996B513B',
    poseidonSmtAddress: '0xb8bAac4C443097d697F87CC35C5d6B06dDe64D60',
  },
  apiConfiguration: {
    jsonRpcEvmUrl: 'https://rpc.qtestnet.org',
    rarimeApiUrl: 'https://api.orgs.app.stage.rarime.com',
  },
};

export const FREEDOM_TOOL_TESTNET_CONFIG = {
  contracts: {
    proposalStateAddress: '0x4C61d7454653720DAb9e26Ca25dc7B8a5cf7065b',
  },
  api: {
    ipfsUrl: 'https://ipfs.rarimo.com',
    votingRelayerUrl: 'https://api.stage.freedomtool.org',
    votingRpcUrl: 'https://rpc.qtestnet.org',
  },
};

// ---------------------------------------------------------------------------
// Mainnet = Gnosis Chain (chainId 100) — the Noir / registerViaNoir flow.
// Addresses from Rarimo's migration guide (2026-11-16), each read live that
// day: code at every address, Registration2.stateKeeper(),
// StateKeeper.registrationSmt() / certificatesSmt() and
// IDCardVoting.proposalsState() all point at the values below, and
// StateKeeper.icaoMasterTreeMerkleRoot() is the same root as on the L2.
// ---------------------------------------------------------------------------
export const RARIME_MAINNET_CONFIG = {
  contractsConfiguration: {
    stateKeeperAddress: '0x5228826C38D322302470463346dc60341F52b6b9',
    // RegistrationSimple — the target of the SDK's light registerIdentity()
    // path (`registerSimpleViaNoir(...)`). Gnosis has none: the guide lists
    // no such contract and do.rarimo.com serves no light registrator (404).
    // The zero address rather than the L2 one (0x497D6957…), so that a call
    // that somehow got this far goes nowhere instead of to an unrelated
    // address. The store app never takes that path (Step7 throws first);
    // registration is the heavy registerViaNoir path on Registration2,
    // MAINNET_REGISTRATION_CONTRACT_ADDRESS below.
    registerSimpleContractAddress:
      '0x0000000000000000000000000000000000000000',
    // RegistrationSMT (the guide's name; RegistrationPoseidonSMT in the SDK)
    // — used for SMT-based identity inclusion proofs at vote time.
    // CertificatesSMT (the CSCA tree) is separate (see below).
    poseidonSmtAddress: '0xF8432966Cc9e34673f707F85cB30789d227FCF2a',
  },
  apiConfiguration: {
    // Public Gnosis RPC. The guide names it as the public fallback and
    // leaves the primary "to be decided": replace it here when Rarimo names
    // one. One URL only — the app has no RPC failover.
    jsonRpcEvmUrl: 'https://rpc.gnosischain.com',
    // The relayer base. Serves
    //   /integrations/registration-relayer/v1/register — submits any signed
    //     calldata (heavy path), 20 req/min per IP, body ≤ 256 KB
    // and, unlike api.app.rarime.com on the L2, no light registrator.
    rarimeApiUrl: 'https://do.rarimo.com',
  },
};

export const FREEDOM_TOOL_MAINNET_CONFIG = {
  contracts: {
    proposalStateAddress: '0xa85352098017095e3e0B21B3c4864967A9cf44E3',
  },
  api: {
    // The SDK appends `/ipfs/<cid>`.
    ipfsUrl: 'https://do.rarimo.com',
    // On Gnosis the proof-verification-relayer shares the registration
    // relayer's host (on the L2 they were two domains, api.freedomtool.org
    // and api.app.rarime.com). It serves /v3/vote — what the SDK posts the
    // ID-card vote to — and no /v2/vote (404).
    votingRelayerUrl: 'https://do.rarimo.com',
    votingRpcUrl: 'https://rpc.gnosischain.com',
  },
  // Used by the patched FreedomTool.getProposalInfo when IPFS fails, so an
  // open question never disappears from the list (constants/bundled-proposal-metadata.ts).
  fallbackMetadata: BUNDLED_PROPOSAL_METADATA,
};

// ---------------------------------------------------------------------------
// Mainnet-only constants used by the registerViaNoir path (utils/register-via-noir.ts).
// On testnet we don't have a working heavy-path equivalent yet — the helper
// throws on testnet rather than silently switching.
// ---------------------------------------------------------------------------
export const MAINNET_REGISTRATION_CONTRACT_ADDRESS =
  '0x31002550646F755A5BCcC2b45150524fC9675e34'; // Registration2
export const MAINNET_CERT_POSEIDON_SMT_ADDRESS =
  '0x1CF1D4f237e2b92E8EC1eC705b556e6841125dC4'; // CertificatesSMT (CSCA tree root)
/** ProposalsState — the proposal registry. Holds each proposal's config, its
 *  event id and the address of its own SparseMerkleTree of spent vote
 *  nullifiers. Read by utils/mainnet-vote-flow.ts at vote time and by
 *  utils/vote-nullifier.ts for the "already voted" checks that run earlier. */
export const MAINNET_PROPOSALS_STATE_ADDRESS =
  '0xa85352098017095e3e0B21B3c4864967A9cf44E3';
/** The registration relayer's own sender on Gnosis, read off the three
 *  transactions it had sent to Registration2 by 2026-11-16 (two
 *  registerCertificate, one registerViaNoir, blocks 49080807–49115227). Only
 *  ever the `from` of an eth_call dry run (utils/relayer-simulation.ts), so
 *  a would-be revert is observed from the address the real transaction would
 *  come from. Public infrastructure, not a user. */
export const MAINNET_REGISTRATION_RELAYER_EOA =
  '0xB03f13412c28b788cFC2CFD895AA2Df486fa84A7';

// ---------------------------------------------------------------------------
// Per-network getters. These are the only things callers should reach for —
// the *_CONFIG constants above are implementation detail.
// ---------------------------------------------------------------------------
export const getRarimeConfig = (network: Network) =>
  network === 'mainnet' ? RARIME_MAINNET_CONFIG : RARIME_TESTNET_CONFIG;

export const getFreedomToolConfig = (network: Network) =>
  network === 'mainnet' ? FREEDOM_TOOL_MAINNET_CONFIG : FREEDOM_TOOL_TESTNET_CONFIG;

/** Block explorer base URL for the active network — used to deep-link a tx
 * hash in the verifier tab and in success screens. */
export const getExplorerTxBaseUrl = (network: Network) =>
  network === 'mainnet'
    ? 'https://gnosisscan.io/tx/'
    : 'https://scan.qtestnet.org/tx/';

/** Default proposal to load on the home screen when no specific one is
 * requested. Mainnet & testnet maintain independent proposal-id spaces; the
 * testnet id `236` was the QA one, mainnet's value comes from the FreedomTool
 * deployment. Either side may be overridden by a deep link param. */
export const getDefaultProposalId = (network: Network) =>
  network === 'mainnet' ? '1' : '236';

// Kept for legacy callers that still import the old name. New code should use
// getDefaultProposalId(network).
export const DEFAULT_PROPOSAL_ID = '236';

// Legacy alias kept so existing imports don't break in this PR — points to
// testnet. New code should use getExplorerTxBaseUrl(network).
export const EXPLORER_TX_BASE_URL = 'https://scan.qtestnet.org/tx/';

// Legacy alias for the testnet FreedomTool config (kept until call sites are
// migrated to getFreedomToolConfig(network)).
export const FREEDOM_TOOL_CONFIG = FREEDOM_TOOL_TESTNET_CONFIG;

export const PRIVATE_KEY_STORAGE_KEY = 'rarime_bjj_private_key';

/**
 * Retry wrapper for flaky RPC calls.
 * Retries up to `maxRetries` times with `delayMs` between attempts.
 *
 * `attemptTimeoutMs` bounds EACH attempt (dossier 2.0.2, AV1 / plan D2): a
 * read that never settles counts as a failed attempt, rejected with
 * `timeoutMessage`, and the next attempt starts. The hung call itself cannot
 * be cancelled; its late result is ignored. Only for reads: a call that
 * writes must never be retried this way.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  { maxRetries = 2, delayMs = 3000, label = 'RPC call', onRetry, attemptTimeoutMs, timeoutMessage }: {
    maxRetries?: number;
    delayMs?: number;
    label?: string;
    onRetry?: (attempt: number, maxAttempts: number, error: unknown) => void;
    attemptTimeoutMs?: number;
    timeoutMessage?: string;
  } = {}
): Promise<T> {
  const once = (): Promise<T> => {
    if (!attemptTimeoutMs) return fn();
    let timer: ReturnType<typeof setTimeout> | undefined;
    return Promise.race([
      Promise.resolve().then(fn),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(timeoutMessage ?? `${label} did not answer within ${attemptTimeoutMs / 1000} s`)),
          attemptTimeoutMs,
        );
      }),
    ]).finally(() => clearTimeout(timer));
  };
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await once();
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        console.warn(
          `[withRetry] ${label} failed (attempt ${attempt + 1}/${maxRetries + 1}), retrying in ${delayMs}ms...`,
          err
        );
        onRetry?.(attempt + 1, maxRetries + 1, err);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
  throw lastError;
}

/**
 * Formats an unknown error into a user-facing message.
 */
export function formatRpcError(err: unknown): string {
  // Lazy-require i18n so this file stays safe to import in test contexts
  // where i18next isn't initialised. Each branch supplies a defaultValue
  // so the result is still correct if the key is missing or i18n isn't up.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const i18nMod = require('i18next');
  const i18n = i18nMod.default ?? i18nMod;
  // An i18next instance that is not initialised answers `undefined`, and a
  // key that resolves to an empty string answers ''. Both used to travel back
  // to the caller as the "message": Step 7 then stored a falsy errorMessage
  // and stayed on its spinner (QA Android 2.0.2, item 4.3). Never return
  // anything but a non-empty sentence.
  const t = (key: string, defaultValue: string) => {
    const translated = typeof i18n?.t === 'function' ? i18n.t(key, { defaultValue }) : undefined;
    return typeof translated === 'string' && translated.trim() ? translated : defaultValue;
  };
  if (err instanceof Error) {
    const msg = err.message.toLowerCase();
    if (msg.includes('network') || msg.includes('fetch') || msg.includes('timeout')) {
      return t('voting.errors.network', 'Erreur réseau — vérifiez votre connexion et réessayez.');
    }
    if (msg.includes('already registered') || msg.includes('duplicate')) {
      return t('voting.errors.alreadyRegistered', 'Identité déjà enregistrée.');
    }
    if (msg.includes('already voted')) {
      return t('voting.errors.alreadyVoted', 'Vous avez déjà voté pour cette proposition.');
    }
    if (msg.includes('403') || msg.includes('forbidden')) {
      return t('voting.errors.forbidden', 'Accès refusé par le serveur. Réessayez plus tard.');
    }
    if (msg.includes('revert') || msg.includes('invalid_proof')) {
      return t('voting.errors.verificationFailed', 'La vérification a échoué. Veuillez rescanner votre carte et réessayer.');
    }
    return t('voting.errors.generic', 'Une erreur est survenue. Veuillez réessayer.');
  }
  return t('voting.errors.unexpected', 'Une erreur inattendue est survenue. Veuillez réessayer.');
}
