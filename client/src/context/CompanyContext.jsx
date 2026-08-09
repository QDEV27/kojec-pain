import { createContext, useContext, useState, useEffect } from 'react';
import { getCompanyInfo } from '../services/api';

const CompanyContext = createContext(null);

export function CompanyProvider({ children }) {
  const [company, setCompany] = useState(null);

  useEffect(() => {
    getCompanyInfo().then(setCompany).catch(console.error);
  }, []);

  return (
    <CompanyContext.Provider value={{ company, setCompany }}>
      {children}
    </CompanyContext.Provider>
  );
}

export const useCompany = () => useContext(CompanyContext);
