import React from 'react';
import { 
  TrendingUp, 
  Package, 
  Users, 
  AlertTriangle,
  DollarSign,
  Bike,
  Wrench
} from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { useCustomers } from '../context/CustomerContext';
import { useSales } from '../context/SalesContext';
import { formatCurrency } from '../utils/currency';

export const Dashboard: React.FC = () => {
  const { products } = useProducts();
  const { customers } = useCustomers();
  const { sales } = useSales();

  const bikes = products.filter(p => p.category === 'bike');
  const spares = products.filter(p => p.category === 'spare');
  const lowStockItems = products.filter(p => p.stock <= 5);
  
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const monthlyRevenue = sales
    .filter(sale => {
      const saleDate = new Date(sale.date);
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      return saleDate.getMonth() === currentMonth && saleDate.getFullYear() === currentYear;
    })
    .reduce((sum, sale) => sum + sale.total, 0);

  const stats = [
    {
      title: 'Monthly Revenue',
      value: formatCurrency(monthlyRevenue),
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Total Bikes',
      value: bikes.length.toString(),
      icon: Bike,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Spare Parts',
      value: spares.length.toString(),
      icon: Wrench,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: 'Total Customers',
      value: customers.length.toString(),
      icon: Users,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100'
    },
    {
      title: 'Low Stock Items',
      value: lowStockItems.length.toString(),
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    },
    {
      title: 'Total Sales',
      value: sales.length.toString(),
      icon: TrendingUp,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-800">Dashboard</h2>
        <div className="text-sm text-gray-600">
          {new Date().toLocaleDateString('en-PK', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {lowStockItems.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
            Low Stock Alert
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lowStockItems.map((item) => (
              <div key={item.id} className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-800">{item.name}</h4>
                <p className="text-sm text-gray-600">{item.brand}</p>
                <p className="text-sm text-red-600 font-medium">Stock: {item.stock} units</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Activity</h3>
        {sales.length > 0 ? (
          <div className="space-y-3">
            {sales.slice(-5).reverse().map((sale) => (
              <div key={sale.id} className="flex flex-col sm:flex-row sm:items-center justify-between py-3 border-b border-gray-100 last:border-b-0 space-y-2 sm:space-y-0">
                <div>
                  <p className="font-medium text-gray-800">Sale #{sale.id.slice(-6)}</p>
                  <p className="text-sm text-gray-600">{sale.customerName}</p>
                  {sale.items.length > 0 && sale.items[0] && (
                    <div className="text-xs text-gray-500 mt-1">
                      {/* Show engine/chassis numbers if available */}
                      {products.find(p => p.id === sale.items[0].productId)?.engineNumber && (
                        <span className="mr-3">
                          Engine: {products.find(p => p.id === sale.items[0].productId)?.engineNumber}
                        </span>
                      )}
                      {products.find(p => p.id === sale.items[0].productId)?.chassisNumber && (
                        <span>
                          Chassis: {products.find(p => p.id === sale.items[0].productId)?.chassisNumber}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">{formatCurrency(sale.total)}</p>
                  <p className="text-xs text-gray-500">{new Date(sale.date).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No sales recorded yet</p>
        )}
      </div>
    </div>
  );
};