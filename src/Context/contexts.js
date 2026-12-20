import { createContext, useContext } from "react";

export const AuthContext = createContext(null);
export const LibraryContext = createContext(null);
export const ToastContext = createContext(null);

const missing = (name) => {
  throw new Error(`${name} must be used inside its provider`);
};

export function useAuth() {
  return useContext(AuthContext) ?? missing("useAuth");
}

export function useLibrary() {
  return useContext(LibraryContext) ?? missing("useLibrary");
}

export function useToast() {
  return useContext(ToastContext) ?? missing("useToast");
}
