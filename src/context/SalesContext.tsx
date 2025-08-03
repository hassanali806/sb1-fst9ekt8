import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface SaleItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Sale {
  id: string;
  customerName: string;
  customerId: string;
  items: SaleItem[];
  total: number;
  paymentMethod: string;
  date: string;
}

interface SalesContextType {
  sales: Sale[];
  addSale: (sale: Sale) => void;
  removeSale: (id: string) => void;
}

const SalesContext = createContext<SalesContextType | undefined>(undefined);

export const useSales = () => {
  const context = useContext(SalesContext);
  if (!context) {
    throw new Error('useSales must be used within a SalesProvider');
  }
  return context;
};

export const SalesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [sales, setSales] = useState<Sale[]>([]);

  const addSale = (sale: Sale) => {
    setSales(prev => [...prev, sale]);
  };

  const removeSale = (id: string) => {
    setSales(prev => prev.filter(sale => sale.id !== id));
  };

  return (
    <SalesContext.Provider value={{
      sales,
      addSale,
      removeSale
    }}>
      {children}
    </SalesContext.Provider>
  );
};