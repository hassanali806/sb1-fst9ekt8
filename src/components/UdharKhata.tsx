import React, { useState } from 'react';
import { Plus, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { useCustomers } from '../context/CustomerContext';
import { useSales } from '../context/SalesContext';
import { formatCurrency } from '../utils/currency';

interface CreditRecord {
  id: string;
  customerId: string;
  customerName: string;
  amount: number;
  description: string;
  date: string;
  dueDate: string;
  status: 'pending' | 'partial' | 'paid';
  paidAmount: number;
}

export const UdharKhata: React.FC = () => {
  const { customers } = useCustomers();
  const { sales } = useSales();
  const [creditRecords, setCreditRecords] = useState<CreditRecord[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    customerId: '',
    amount: '',
    description: '',
    dueDate: ''
  });

  // Get credit sales from regular sales
  const creditSales = sales.filter(sale => sale.paymentMethod === 'credit');

  const addCreditRecord = (e: React.FormEvent) => {
    e.preventDefault();
    
    const customer = customers.find(c => c.id === formData.customerId);
    if (!customer) return;

    const record: CreditRecord = {
      id: Date.now().toString(),
      customerId: formData.customerId,
      customerName: customer.name,
      amount: parseFloat(formData.amount),
      description: formData.description,
      date: new Date().toISOString(),
      dueDate: formData.dueDate,
      status: 'pending',
      paidAmount: 0
    };

    setCreditRecords([...creditRecords, record]);
    setFormData({ customerId: '', amount: '', description: '', dueDate: '' });
    setShowAddForm(false);
  };

  const updatePayment = (recordId: string, paidAmount: number) => {
    setCreditRecords(records =>
      records.map(record => {
        if (record.id === recordId) {
          const newPaidAmount = record.paidAmount + paidAmount;
          const newStatus = newPaidAmount >= record.amount ? 'paid' : 
                           newPaidAmount > 0 ? 'partial' : 'pending';
          
          return {
            ...record,
            paidAmount: newPaidAmount,
            status: newStatus
          };
        }
        return record;
      })
    );
  };

  const getTotalCredit = () => {
    const salesCredit = creditSales.reduce((sum, sale) => sum + sale.total, 0);
    const recordsCredit = creditRecords
      .filter(record => record.status !== 'paid')
      .reduce((sum, record) => sum + (record.amount - record.paidAmount), 0);
    return salesCredit + recordsCredit;
  };

  const getOverdueAmount = () => {
    const today = new Date();
    return creditRecords
      .filter(record => 
        record.status !== 'paid' && 
        new Date(record.dueDate) < today
      )
      .reduce((sum, record) => sum + (record.amount - record.paidAmount), 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-800">Udhar Khata (Credit Records)</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Credit</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Outstanding</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(getTotalCredit())}</p>
            </div>
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overdue Amount</p>
              <p className="text-2xl font-bold text-orange-600">{formatCurrency(getOverdueAmount())}</p>
            </div>
            <Clock className="h-8 w-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Records</p>
              <p className="text-2xl font-bold text-blue-600">{creditRecords.length + creditSales.length}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Credit Sales from POS */}
      {creditSales.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Credit Sales</h3>
          <div className="space-y-3">
            {creditSales.map((sale) => (
              <div key={sale.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-800">{sale.customerName}</h4>
                    <p className="text-sm text-gray-600">Sale #{sale.id.slice(-6)}</p>
                    <p className="text-xs text-gray-500">{new Date(sale.date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-red-600">{formatCurrency(sale.total)}</p>
                    <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Pending</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Manual Credit Records */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Credit Records</h3>
        
        {creditRecords.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No credit records found</p>
        ) : (
          <div className="space-y-4">
            {creditRecords.map((record) => (
              <div key={record.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800">{record.customerName}</h4>
                    <p className="text-sm text-gray-600">{record.description}</p>
                    <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                      <span>Date: {new Date(record.date).toLocaleDateString()}</span>
                      <span>Due: {new Date(record.dueDate).toLocaleDateString()}</span>
                    </div>
                    <div className="mt-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        record.status === 'paid' ? 'bg-green-100 text-green-800' :
                        record.status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-800">{formatCurrency(record.amount)}</p>
                    {record.paidAmount > 0 && (
                      <p className="text-sm text-green-600">Paid: {formatCurrency(record.paidAmount)}</p>
                    )}
                    <p className="text-sm text-red-600">
                      Due: {formatCurrency(record.amount - record.paidAmount)}
                    </p>
                    {record.status !== 'paid' && (
                      <button
                        onClick={() => {
                          const amount = prompt('Enter payment amount:');
                          if (amount && !isNaN(parseFloat(amount))) {
                            updatePayment(record.id, parseFloat(amount));
                          }
                        }}
                        className="mt-2 text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                      >
                        Add Payment
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Credit Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800">Add Credit Record</h3>
            </div>
            <form onSubmit={addCreditRecord} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Customer *</label>
                <select
                  value={formData.customerId}
                  onChange={(e) => setFormData({...formData, customerId: e.target.value})}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Select Customer</option>
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>{customer.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount (PKR) *</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="What is this credit for?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Due Date *</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Add Credit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};