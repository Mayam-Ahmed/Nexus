import React, { useState } from 'react';
import { 
  DollarSign, ArrowUpRight, ArrowDownLeft, ArrowLeftRight,
  CreditCard, Clock, CheckCircle, XCircle, TrendingUp, Wallet
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';

type TxType = 'deposit' | 'withdraw' | 'transfer';
type TxStatus = 'completed' | 'pending' | 'failed';

interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  sender: string;
  receiver: string;
  status: TxStatus;
  date: string;
  description: string;
}

const INITIAL_TXS: Transaction[] = [
  { id: 't1', type: 'deposit', amount: 50000, sender: 'Bank Account', receiver: 'Nexus Wallet', status: 'completed', date: '2026-03-28', description: 'Initial deposit' },
  { id: 't2', type: 'transfer', amount: 25000, sender: 'Michael Chen', receiver: 'TechWave Inc.', status: 'completed', date: '2026-03-30', description: 'Series A funding – Tranche 1' },
  { id: 't3', type: 'transfer', amount: 10000, sender: 'Sarah Williams', receiver: 'GreenEnergy Co.', status: 'pending', date: '2026-04-01', description: 'Seed funding round' },
  { id: 't4', type: 'withdraw', amount: 5000, sender: 'Nexus Wallet', receiver: 'Bank Account', status: 'completed', date: '2026-04-02', description: 'Withdrawal to bank' },
  { id: 't5', type: 'transfer', amount: 15000, sender: 'David Kim', receiver: 'HealthTech Solutions', status: 'failed', date: '2026-04-03', description: 'Deal funding – insufficient funds' },
];

const STATUS_STYLE: Record<TxStatus, string> = {
  completed: 'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  failed: 'bg-red-100 text-red-700',
};

const STATUS_ICON: Record<TxStatus, React.ReactNode> = {
  completed: <CheckCircle size={14} />,
  pending: <Clock size={14} />,
  failed: <XCircle size={14} />,
};

export const PaymentPage: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TXS);
  const [balance, setBalance] = useState(65000);
  const [activeTab, setActiveTab] = useState<TxType | null>(null);
  const [form, setForm] = useState({ amount: '', receiver: '', description: '' });
  const [processing, setProcessing] = useState(false);
  const [filterType, setFilterType] = useState<TxType | 'all'>('all');

  const handleTransaction = async () => {
    if (!form.amount || !activeTab) return;
    const amt = parseFloat(form.amount);
    if (isNaN(amt) || amt <= 0) return;
    setProcessing(true);

    await new Promise(r => setTimeout(r, 1500));

    const tx: Transaction = {
      id: `t${Date.now()}`,
      type: activeTab,
      amount: amt,
      sender: activeTab === 'deposit' ? 'Bank Account' : (user?.name || 'You'),
      receiver: activeTab === 'withdraw' ? 'Bank Account' : (form.receiver || 'Recipient'),
      status: 'completed',
      date: new Date().toISOString().split('T')[0],
      description: form.description || `${activeTab} transaction`,
    };

    if (activeTab === 'deposit') setBalance(b => b + amt);
    else if (activeTab === 'withdraw') setBalance(b => b - amt);
    else if (activeTab === 'transfer') setBalance(b => b - amt);

    setTransactions(prev => [tx, ...prev]);
    setForm({ amount: '', receiver: '', description: '' });
    setActiveTab(null);
    setProcessing(false);
  };

  const totalIn = transactions.filter(t => t.type === 'deposit' && t.status === 'completed').reduce((s, t) => s + t.amount, 0);
  const totalOut = transactions.filter(t => t.type !== 'deposit' && t.status === 'completed').reduce((s, t) => s + t.amount, 0);
  const filtered = filterType === 'all' ? transactions : transactions.filter(t => t.type === filterType);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Payments & Wallet</h1>
        <p className="text-gray-600">Manage transactions and fund deals</p>
      </div>

      {/* Wallet + stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Main wallet */}
        <Card className="md:col-span-1 bg-gradient-to-br from-primary-600 to-primary-800 text-white border-0">
          <CardBody className="py-6">
            <div className="flex items-center gap-2 mb-4 opacity-80">
              <Wallet size={18} />
              <span className="text-sm font-medium">Nexus Wallet</span>
            </div>
            <p className="text-4xl font-bold">${balance.toLocaleString()}</p>
            <p className="text-sm opacity-70 mt-1">Available Balance</p>
            <div className="flex gap-2 mt-6">
              {(['deposit', 'withdraw', 'transfer'] as TxType[]).map(type => (
                <button key={type} onClick={() => setActiveTab(type)}
                  className="flex-1 bg-white/20 hover:bg-white/30 text-white text-xs font-medium py-1.5 rounded-lg capitalize transition">
                  {type}
                </button>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="py-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <ArrowDownLeft size={22} className="text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Received</p>
              <p className="text-2xl font-bold text-gray-900">${totalIn.toLocaleString()}</p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="py-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <ArrowUpRight size={22} className="text-red-500" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Sent</p>
              <p className="text-2xl font-bold text-gray-900">${totalOut.toLocaleString()}</p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Action form */}
      {activeTab && (
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900 capitalize flex items-center gap-2">
              {activeTab === 'deposit' ? <ArrowDownLeft size={18} className="text-green-600" /> :
               activeTab === 'withdraw' ? <ArrowUpRight size={18} className="text-red-500" /> :
               <ArrowLeftRight size={18} className="text-primary-600" />}
              {activeTab === 'deposit' ? 'Deposit Funds' : activeTab === 'withdraw' ? 'Withdraw Funds' : 'Transfer / Fund Deal'}
            </h3>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (USD)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">$</span>
                  <input type="number" placeholder="0.00" value={form.amount}
                    onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
                    className="w-full pl-7 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              {activeTab !== 'deposit' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {activeTab === 'withdraw' ? 'Bank Account' : 'Recipient / Company'}
                  </label>
                  <input type="text" placeholder={activeTab === 'withdraw' ? 'Account number...' : 'e.g. TechWave Inc.'}
                    value={form.receiver}
                    onChange={e => setForm(p => ({ ...p, receiver: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              )}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
                <input type="text" placeholder="e.g. Series A – Tranche 2"
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <Button onClick={handleTransaction} disabled={processing || !form.amount}
                leftIcon={processing ? undefined : <CreditCard size={16} />}>
                {processing ? 'Processing...' : `Confirm ${activeTab}`}
              </Button>
              <Button variant="outline" onClick={() => setActiveTab(null)}>Cancel</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Transaction history */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <TrendingUp size={18} className="text-primary-600" /> Transaction History
            </h3>
            <div className="flex gap-2">
              {(['all', 'deposit', 'withdraw', 'transfer'] as const).map(f => (
                <button key={f} onClick={() => setFilterType(f)}
                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition ${
                    filterType === f ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}>{f}</button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">From</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">To</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(tx => (
                  <tr key={tx.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium capitalize ${
                        tx.type === 'deposit' ? 'bg-green-100 text-green-700' :
                        tx.type === 'withdraw' ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {tx.type === 'deposit' ? <ArrowDownLeft size={12} /> : tx.type === 'withdraw' ? <ArrowUpRight size={12} /> : <ArrowLeftRight size={12} />}
                        {tx.type}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{tx.description}</td>
                    <td className="px-4 py-3 text-gray-600">{tx.sender}</td>
                    <td className="px-4 py-3 text-gray-600">{tx.receiver}</td>
                    <td className="px-4 py-3">
                      <span className={`font-semibold ${tx.type === 'deposit' ? 'text-green-700' : 'text-gray-900'}`}>
                        {tx.type === 'deposit' ? '+' : '-'}${tx.amount.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{tx.date}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_STYLE[tx.status]}`}>
                        {STATUS_ICON[tx.status]} {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
