import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Product {
  id: string;
  name: string;
  productCode?: string;
  brand: string;
  category: 'bike' | 'spare';
  engineNumber?: string;
  chassisNumber?: string;
  idCardNumber?: string;
  colorOptions?: string[];
  sizeOptions?: string[];
  gearType?: string;
  frameMaterial?: string;
  price: number;
  costPrice?: number;
  discountPrice?: number;
  taxRate?: number;
  stock: number;
  stockByColor?: string;
  warehouseLocation?: string;
  reorderLevel?: number;
  tags?: string[];
  yearModel?: string;
  warrantyPeriod?: string;
  barcode?: string;
  description?: string;
}

interface ProductContextType {
  products: Product[];
  addProduct: (product: Product) => void;
  removeProduct: (id: string) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  updateProductStock: (id: string, newStock: number) => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};

export const ProductProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([
    {
      id: '1',
      name: 'Honda 125',
      brand: 'Honda',
      category: 'bike',
      price: 285000,
      stock: 5,
      description: 'Popular commuter bike'
    },
    {
      id: '2',
      name: 'Yamaha YBR 125',
      brand: 'Yamaha',
      category: 'bike',
      price: 295000,
      stock: 3,
      description: 'Reliable and fuel efficient'
    },
    {
      id: '3',
      name: 'Mari Honda CD 70',
      brand: 'Mari Honda Motors',
      category: 'bike',
      price: 155000,
      stock: 8,
      description: 'Classic 70cc motorcycle'
    },
    {
      id: '4',
      name: 'Brake Pads Set',
      brand: 'Honda',
      category: 'spare',
      price: 2500,
      stock: 25,
      description: 'Front brake pads for Honda 125'
    },
    {
      id: '5',
      name: 'Engine Oil 1L',
      brand: 'Suzuki',
      category: 'spare',
      price: 850,
      stock: 50,
      description: '10W-40 synthetic engine oil'
    },
    {
      id: '6',
      name: 'Air Filter',
      brand: 'Yamaha',
      category: 'spare',
      price: 450,
      stock: 30,
      description: 'High quality air filter'
    }
  ]);

  const addProduct = (product: Product) => {
    setProducts(prev => [...prev, product]);
  };

  const removeProduct = (id: string) => {
    setProducts(prev => prev.filter(product => product.id !== id));
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev =>
      prev.map(product =>
        product.id === id ? { ...product, ...updates } : product
      )
    );
  };

  const updateProductStock = (id: string, newStock: number) => {
    setProducts(prev =>
      prev.map(product =>
        product.id === id ? { ...product, stock: newStock } : product
      )
    );
  };

  return (
    <ProductContext.Provider value={{
      products,
      addProduct,
      removeProduct,
      updateProduct,
      updateProductStock
    }}>
      {children}
    </ProductContext.Provider>
  );
};