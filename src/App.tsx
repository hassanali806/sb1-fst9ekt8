import React, { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { ProductManagement } from './components/ProductManagement';
import { CustomerManagement } from './components/CustomerManagement';
import { SalesTransaction } from './components/SalesTransaction';
import { UdharKhata } from './components/UdharKhata';
import { Reports } from './components/Reports';
import { Navigation } from './components/Navigation';
import { ProductProvider } from './context/ProductContext';
import { CustomerProvider } from './context/CustomerContext';
import { SalesProvider } from './context/SalesContext';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <ProductManagement />;
      case 'customers':
        return <CustomerManagement />;
      case 'sales':
        return <SalesTransaction />;
      case 'udhar':
        return <UdharKhata />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <ProductProvider>
      <CustomerProvider>
        <SalesProvider>
          <div className="min-h-screen bg-gray-50">
            <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
            <main className="container mx-auto px-4 py-4 sm:py-6">
              {renderActiveComponent()}
            </main>
          </div>
        </SalesProvider>
      </CustomerProvider>
    </ProductProvider>
  );
}

export default App;