import type { StateStorage } from "zustand/middleware";
import {
  clearPersistenceFailure,
  reportPersistenceError,
  type PersistenceDomain,
} from "./persistence-error";

export function createLocalStorageAdapter(
  domain: PersistenceDomain,
  getItemOverride?: (name: string) => string | null,
  setItemOverride?: (name: string, value: string) => void,
  removeItemOverride?: (name: string) => void,
): StateStorage {
  if (typeof window === "undefined") {
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    };
  }

  return {
    getItem: (name) => {
      try {
        const value =
          getItemOverride?.(name) ?? window.localStorage.getItem(name);
        clearPersistenceFailure(domain);
        return value;
      } catch (error) {
        reportPersistenceError(domain, "read", error);
        return null;
      }
    },
    setItem: (name, value) => {
      try {
        if (setItemOverride) {
          setItemOverride(name, value);
        } else {
          window.localStorage.setItem(name, value);
        }
        clearPersistenceFailure(domain);
      } catch (error) {
        reportPersistenceError(domain, "write", error);
      }
    },
    removeItem: (name) => {
      try {
        if (removeItemOverride) {
          removeItemOverride(name);
        } else {
          window.localStorage.removeItem(name);
        }
        clearPersistenceFailure(domain);
      } catch (error) {
        reportPersistenceError(domain, "remove", error);
      }
    },
  };
}
