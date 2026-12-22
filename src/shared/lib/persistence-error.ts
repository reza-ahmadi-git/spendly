export type PersistenceDomain =
  | "preferences"
  | "transactions"
  | "budgets";
export type PersistenceOperation = "read" | "write" | "remove";

export type PersistenceErrorDetail = {
  domain: PersistenceDomain;
  operation: PersistenceOperation;
  id: number;
};

export const persistenceErrorEvent = "spendly:persistence-error";

const persistenceFailures = new Set<PersistenceDomain>();
const latestPersistenceErrors = new Map<
  PersistenceDomain,
  PersistenceErrorDetail
>();
const notifiedPersistenceErrors = new Map<PersistenceDomain, number>();
let nextPersistenceErrorId = 0;

export function hasPersistenceFailure(domain: PersistenceDomain) {
  return persistenceFailures.has(domain);
}

export function clearPersistenceFailure(domain: PersistenceDomain) {
  persistenceFailures.delete(domain);
}

export function claimLatestPersistenceErrorNotification(
  domain: PersistenceDomain,
) {
  const error = latestPersistenceErrors.get(domain);
  if (!error || notifiedPersistenceErrors.get(domain) === error.id) return null;
  notifiedPersistenceErrors.set(domain, error.id);
  return error;
}

export function claimPersistenceErrorNotification(
  error: PersistenceErrorDetail,
) {
  if (notifiedPersistenceErrors.get(error.domain) === error.id) return false;
  notifiedPersistenceErrors.set(error.domain, error.id);
  return true;
}

export function getPersistenceErrorMessage({
  domain,
  operation,
}: PersistenceErrorDetail) {
  const name =
    domain === "transactions"
      ? "Transactions"
      : domain === "budgets"
        ? "Budgets"
        : "Preferences";
  const action =
    operation === "write"
      ? "could not be saved"
      : operation === "read"
        ? "could not be restored"
        : "could not be removed";

  return `${name} ${action}. Your current session may not persist.`;
}

export function reportPersistenceError(
  domain: PersistenceDomain,
  operation: PersistenceOperation,
  error: unknown,
) {
  console.error(
    `Spendly could not ${operation} ${domain} in local storage.`,
    error,
  );
  persistenceFailures.add(domain);
  const detail: PersistenceErrorDetail = {
    domain,
    operation,
    id: ++nextPersistenceErrorId,
  };
  latestPersistenceErrors.set(domain, detail);

  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent<PersistenceErrorDetail>(persistenceErrorEvent, {
      detail,
    }),
  );
}
