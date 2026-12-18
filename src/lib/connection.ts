export interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

export interface HeroMediaEnvironment {
  connection?: NetworkInformationLike | null;
  prefersReducedMotion?: boolean;
}

export const LOW_CONNECTION_EFFECTIVE_TYPES = new Set([
  "slow-2g",
  "2g",
  "3g",
]);

/**
 * Determines whether the client should lazily fetch and play the animated hero video.
 * Returns `false` (strictly keeping only the lightweight static `<picture>`) when:
 * - Data Saver is enabled (`navigator.connection?.saveData === true`)
 * - Effective network type is slow (`slow-2g`, `2g`, or `3g`)
 * - User prefers reduced motion (`prefers-reduced-motion: reduce`)
 */
export function shouldLoadAnimatedHero(env: HeroMediaEnvironment): boolean {
  if (env.prefersReducedMotion === true) {
    return false;
  }

  if (env.connection?.saveData === true) {
    return false;
  }

  const effectiveType = env.connection?.effectiveType?.toLowerCase();
  if (effectiveType && LOW_CONNECTION_EFFECTIVE_TYPES.has(effectiveType)) {
    return false;
  }

  return true;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
}

export function readBrowserHeroEnvironment(): HeroMediaEnvironment {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return { connection: null, prefersReducedMotion: true };
  }

  const nav = navigator as NavigatorWithConnection;
  const prefersReducedMotion =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  return {
    connection: nav.connection ?? null,
    prefersReducedMotion,
  };
}
