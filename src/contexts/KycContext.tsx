import type { PropsWithChildren } from 'react';
import { createContext, useContext, useState } from 'react';

type KycStatus = 'not_started' | 'capturing' | 'pending';

type KycContextValue = {
  idDocumentUri?: string;
  selfieUri?: string;
  status: KycStatus;
  setIdDocumentUri: (uri: string | undefined) => void;
  setSelfieUri: (uri: string | undefined) => void;
  markPending: () => void;
  reset: () => void;
};

const KycContext = createContext<KycContextValue | undefined>(undefined);

export const KycProvider = ({ children }: PropsWithChildren) => {
  const [idDocumentUri, setIdDocumentUri] = useState<string>();
  const [selfieUri, setSelfieUri] = useState<string>();
  const [status, setStatus] = useState<KycStatus>('not_started');

  const reset = () => {
    setIdDocumentUri(undefined);
    setSelfieUri(undefined);
    setStatus('not_started');
  };

  return (
    <KycContext.Provider
      value={{
        idDocumentUri,
        selfieUri,
        status,
        setIdDocumentUri,
        setSelfieUri,
        markPending: () => setStatus('pending'),
        reset,
      }}
    >
      {children}
    </KycContext.Provider>
  );
};

export const useKyc = () => {
  const ctx = useContext(KycContext);
  if (!ctx) {
    throw new Error('useKyc must be used within a KycProvider');
  }
  return ctx;
};
