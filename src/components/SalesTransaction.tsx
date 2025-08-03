import React, { useState } from 'react';
import { Plus, Minus, ShoppingCart } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { useCustomers } from '../context/CustomerContext';
import { useSales } from '../context/SalesContext';
import { formatCurrency } from '../utils/currency';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export const SalesTransaction: React.FC = () => {
  const { products, updateProductStock } = useProducts();
  const { customers } = useCustomers();
  const { addSale } = useSales();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');

  const addToCart = (product: any) => {
    if (product.stock <= 0) {
      alert('Product is out of stock!');
      return;
    }

    const existingItem = cart.find(item => item.productId === product.id);
    
    if (existingItem) {
      if (existingItem.quantity >= product.stock) {
        alert('Cannot add more items. Insufficient stock!');
        return;
      }
      setCart(cart.map(item =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: 1
      }]);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const product = products.find(p => p.id === productId);
    if (product && newQuantity > product.stock) {
      alert('Cannot exceed available stock!');
      return;
    }

    setCart(cart.map(item =>
      item.productId === productId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const processSale = () => {
    if (cart.length === 0) {
      alert('Cart is empty!');
      return;
    }

    if (!selectedCustomer) {
      alert('Please select a customer!');
      return;
    }

    const customer = customers.find(c => c.id === selectedCustomer);
    if (!customer) {
      alert('Invalid customer selected!');
      return;
    }

    // Create sale record
    const sale = {
      id: Date.now().toString(),
      customerName: customer.name,
      customerId: customer.id,
      items: cart,
      total: calculateTotal(),
      paymentMethod,
      date: new Date().toISOString()
    };

    // Update stock for each product
    cart.forEach(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        updateProductStock(product.id, product.stock - item.quantity);
      }
    });

    // Add sale
    addSale(sale);

    // Clear cart and form
    setCart([]);
    setSelectedCustomer('');
    setPaymentMethod('cash');

    alert('Sale completed successfully!');
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Sales Transaction</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Products Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Available Products</h3>
          <div className="space-y-3 max-h-80 sm:max-h-96 overflow-y-auto">
            {products.filter(p => p.stock > 0).map((product) => (
              <div key={product.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 space-y-2 sm:space-y-0">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800">{product.name}</h4>
                  <p className="text-sm text-gray-600">{product.brand}</p>
                  <p className="text-sm font-semibold text-green-600">{formatCurrency(product.price)}</p>
                  <p className="text-xs text-gray-500">Stock: {product.stock}</p>
                  {(product.engineNumber || product.chassisNumber) && (
                    <div className="text-xs text-gray-500 mt-1">
                      {product.engineNumber && <span className="mr-2">Engine: {product.engineNumber}</span>}
                      {product.chassisNumber && <span>Chassis: {product.chassisNumber}</span>}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => addToCart(product)}
                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center space-x-1 self-end sm:self-center"
                >
                  <Plus className="h-3 w-3" />
                  <span>Add</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Cart Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <ShoppingCart className="h-5 w-5 mr-2" />
            Shopping Cart
          </h3>

          {cart.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Cart is empty</p>
          ) : (
            <div className="space-y-3 mb-6">
              {cart.map((item) => (
                <div key={item.productId} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border border-gray-200 rounded-lg space-y-2 sm:space-y-0">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800">{item.name}</h4>
                    <p className="text-sm text-green-600">{formatCurrency(item.price)}</p>
                  </div>
                  <div className="flex items-center space-x-2 self-end sm:self-center">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="text-green-600 hover:text-green-800"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="text-red-600 hover:text-red-800 ml-2"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cart.length > 0 && (
            <div className="space-y-4">
              <div className="border-t pt-4">
                <div className="flex justify-between items-center text-lg font-semibold">
                  <span>Total:</span>
                  <span className="text-green-600">{formatCurrency(calculateTotal())}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Customer *
                </label>
                <select
                  value={selectedCustomer}
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Choose a customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} - {customer.phone}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="credit">Credit (Udhar)</option>
                </select>
              </div>

              <button
                onClick={processSale}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold"
              >
                Process Sale
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};