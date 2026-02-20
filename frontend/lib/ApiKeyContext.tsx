"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

interface ApiKeyContextType {
  openaiKey: string;
  setOpenaiKey: (key: string) => void;
}

const ApiKeyContext = createContext<ApiKeyContextType>({
  openaiKey: "",
  setOpenaiKey: () => {},
});

export function ApiKeyProvider({ children }: { children: ReactNode }) {
  const [openaiKey, setOpenaiKey] = useState("");

  return (
    <ApiKeyContext.Provider value={{ openaiKey, setOpenaiKey }}>
      {children}
    </ApiKeyContext.Provider>
  );
}

export function useApiKey() {
  return useContext(ApiKeyContext);
}
