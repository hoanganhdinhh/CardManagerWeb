import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import AddCardModal from './components/AddCardModal';
import { supabase } from './lib/supabaseClient';
import Auth from './pages/Auth';
import CreditCardItem from './components/CreditCardItem';
import { AddTransactionForm, SpendingChart } from './components/TransactionAndChart';
import './App.css';

export default function App() {
  const [session, setSession] = useState(null);
  const [cards, setCards] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  const loadDashboardData = async () => {
    const { data: cardsData } = await supabase.from('credit_cards').select('*').order('due_day');
    const { data: txData } = await supabase
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false });

    if (cardsData) setCards(cardsData);
    if (txData) setTransactions(txData);
  };

  useEffect(() => {
    if (session) loadDashboardData();
  }, [session]);

  if (!session) return <Auth />;

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        {/* <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm">
          <h1 className="text-xl font-bold text-slate-800">💳 Credit Card & Debt Manager</h1>
          <button
            onClick={() => supabase.auth.signOut()}
            className="text-sm text-rose-600 font-semibold hover:underline"
          >
            Đăng xuất ({session.user.email})
          </button>
        </div> */}
        <div className="flex flex-wrap justify-between items-center gap-4 bg-white p-4 rounded-2xl shadow-sm">
          <h1 className="text-xl font-bold text-slate-800">💳 Credit Card & Debt Manager</h1>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
            >
              <Plus size={18} /> Thêm thẻ mới
            </button>

            <button
              onClick={() => supabase.auth.signOut()}
              className="text-sm text-rose-600 font-semibold hover:underline"
            >
              Đăng xuất
            </button>
          </div>
        </div>

        {/* Danh sách thẻ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cards.map((card) => (
            <CreditCardItem key={card.id} card={card} />
          ))}
        </div>

        {/* Form giao dịch & Biểu đồ */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AddTransactionForm cards={cards} onSuccess={loadDashboardData} />
          <SpendingChart transactions={transactions} />
        </div>
      </div>
      <AddCardModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadDashboardData}
      />
    </div>
  );
}
