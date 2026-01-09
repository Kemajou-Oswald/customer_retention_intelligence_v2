import { createContext, useContext, useState, ReactNode } from 'react';

type TimeHorizon = 30 | 60 | 90;

interface TimeHorizonContextType {
  horizon: TimeHorizon;
  setHorizon: (horizon: TimeHorizon) => void;
}

const TimeHorizonContext = createContext<TimeHorizonContextType | undefined>(undefined);

export function TimeHorizonProvider({ children }: { children: ReactNode }) {
  const [horizon, setHorizon] = useState<TimeHorizon>(30);

  return (
    <TimeHorizonContext.Provider value={{ horizon, setHorizon }}>
      {children}
    </TimeHorizonContext.Provider>
  );
}

export function useTimeHorizon() {
  const context = useContext(TimeHorizonContext);
  if (!context) {
    throw new Error('useTimeHorizon must be used within TimeHorizonProvider');
  }
  return context;
}
