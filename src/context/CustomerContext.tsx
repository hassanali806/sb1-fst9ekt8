import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  cnic?: string;
  createdAt: string;
}

interface CustomerContextType {
  customers: Customer[];
  addCustomer: (customer: Customer) => void;
  removeCustomer: (id: string) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export const useCustomers = () => {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error('useCustomers must be used within a CustomerProvider');
  }
  return context;
};

export const CustomerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [customers, setCustomers] = useState<Customer[]>([
    {
      id: '1',
      name: 'Ahmad Khan',
      phone: '+92 300 1234567',
      email: 'ahmad@example.com',
      address: 'Lahore, Punjab',
      cnic: '12345-1234567-1',
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      name: 'Muhammad Ali',
      phone: '+92 301 9876543',
      email: 'ali@example.com',
      address: 'Karachi, Sindh',
      cnic: '54321-9876543-2',
      createdAt: new Date().toISOString()
    },
    {
      id: '3',
      name: 'Fatima Sheikh',
      phone: '+92 302 5555555',
      email: 'fatima@example.com',
      address: 'Islamabad',
      cnic: '11111-5555555-3',
      createdAt: new Date().toISOString()
    }
  ]);

  const addCustomer = (customer: Customer) => {
    setCustomers(prev => [...prev, customer]);
  };

  const removeCustomer = (id: string) => {
    setCustomers(prev => prev.filter(customer => customer.id !== id));
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers(prev =>
      prev.map(customer =>
        customer.id === id ? { ...customer, ...updates } : customer
      )
    );
  };

  return (
    <CustomerContext.Provider value={{
      customers,
      addCustomer,
      removeCustomer,
      updateCustomer
    }}>
      {children}
    </CustomerContext.Provider>
  );
};