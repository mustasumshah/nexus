import React, { useState } from 'react';
import { CreditCard, DollarSign, ArrowUpRight, ArrowDownLeft, Wallet, History, Send } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';

export const PaymentsPage: React.FC = () => {
  const [balance, setBalance] = useState(1250000);
  const [amount, setAmount] = useState('');
  const [transactions, setTransactions] = useState([
    { id: 1, type: 'Deposit', amount: 500000, date: '2024-05-20', status: 'Completed', sender: 'Self', receiver: 'Wallet' },
    { id: 2, type: 'Transfer', amount: 250000, date: '2024-05-18', status: 'Completed', sender: 'Wallet', receiver: 'TechNova Deal' },
    { id: 3, type: 'Withdrawal', amount: 10000, date: '2024-05-10', status: 'Pending', sender: 'Wallet', receiver: 'Bank Account' },
  ]);

  const handleTransaction = (type: string) => {
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) return;
    
    if (type === 'Deposit') {
      setBalance(b => b + val);
    } else if (type === 'Withdrawal' || type === 'Transfer') {
      if (balance < val) {
        alert('Insufficient balance');
        return;
      }
      setBalance(b => b - val);
    }

    setTransactions([{
      id: Date.now(),
      type,
      amount: val,
      date: new Date().toISOString().split('T')[0],
      status: 'Completed',
      sender: type === 'Deposit' ? 'Bank Account' : 'Wallet',
      receiver: type === 'Withdrawal' ? 'Bank Account' : (type === 'Transfer' ? 'Startup Funding' : 'Wallet')
    }, ...transactions]);

    setAmount('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments & Wallet</h1>
          <p className="text-gray-600">Manage your funds and startup deals</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Wallet Balance */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="bg-gradient-to-br from-primary-900 to-primary-800 text-white border-0 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-20">
              <Wallet size={80} />
            </div>
            <CardBody className="p-6 relative z-10">
              <p className="text-primary-100 font-medium mb-1">Total Balance</p>
              <h2 className="text-4xl font-bold mb-6">${balance.toLocaleString()}</h2>
              
              <div className="flex gap-2">
                <Button variant="secondary" className="w-full justify-center bg-white text-primary-900 hover:bg-gray-100 border-0">
                  <ArrowDownLeft size={16} className="mr-2" /> Deposit
                </Button>
                <Button variant="outline" className="w-full justify-center text-white border-white/30 hover:bg-white/10">
                  <ArrowUpRight size={16} className="mr-2" /> Withdraw
                </Button>
              </div>
            </CardBody>
          </Card>

          {/* Quick Transfer Mockup */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-medium text-gray-900">Fund a Deal</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Startup</label>
                <select className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 p-2 border">
                  <option>TechNova (Series A)</option>
                  <option>InnovateX (Seed)</option>
                  <option>GreenEnergy (Pre-Seed)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
                <Input 
                  type="number" 
                  placeholder="100000" 
                  value={amount} 
                  onChange={e => setAmount(e.target.value)}
                  fullWidth
                />
              </div>
              <Button className="w-full justify-center" onClick={() => handleTransaction('Transfer')}>
                <Send size={16} className="mr-2" /> Transfer Funds
              </Button>
            </CardBody>
          </Card>
        </div>

        {/* Transaction History */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader className="flex justify-between items-center border-b">
              <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                <History size={20} className="text-gray-500" />
                Transaction History
              </h3>
              <Button variant="outline" size="sm">Download CSV</Button>
            </CardHeader>
            <CardBody className="p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sender &rarr; Receiver</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {transactions.map(t => (
                      <tr key={t.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {t.type === 'Deposit' ? <ArrowDownLeft size={16} className="text-success-500 mr-2" /> : 
                             t.type === 'Withdrawal' ? <ArrowUpRight size={16} className="text-gray-500 mr-2" /> :
                             <Send size={16} className="text-primary-500 mr-2" />}
                            <span className="text-sm font-medium text-gray-900">{t.type}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`text-sm font-bold ${t.type === 'Deposit' ? 'text-success-600' : 'text-gray-900'}`}>
                            {t.type === 'Deposit' ? '+' : '-'}${t.amount.toLocaleString()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-600">{t.sender} &rarr; {t.receiver}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {t.date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant={t.status === 'Completed' ? 'success' : 'warning'}>{t.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
