import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export function AddTransactionForm({ cards, onSuccess }) {
  const [cardId, setCardId] = useState(cards[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Ăn uống');
  const [type, setType] = useState('EXPENSE');
  const [note, setNote] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from('transactions').insert([
      {
        card_id: cardId || cards[0]?.id,
        user_id: user.id,
        amount: Number(amount),
        category: type === 'PAYMENT' ? 'Thanh toán nợ' : category,
        type,
        note,
      },
    ]);

    if (!error) {
      setAmount('');
      setNote('');
      onSuccess(); // Gọi lại hàm fetchCards() và fetchTransactions() ở Dashboard
    } else {
      alert(error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
      <h3 className="font-bold text-lg mb-4">Ghi nhận giao dịch mới</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <select
          value={cardId}
          onChange={(e) => setCardId(e.target.value)}
          className="p-2.5 border rounded-lg"
          required
        >
          <option value="">-- Choose a credit card --</option>
          {cards.map((c) => (
            <option key={c.id} value={c.id}>
              {c.bank_name} (•••• {c.last_4_digits})
            </option>
          ))}
        </select>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="p-2.5 border rounded-lg font-medium"
        >
          <option value="EXPENSE">💸 Expense (-)</option>
          <option value="PAYMENT">💰 Payment (+)</option>
        </select>

        <input
          type="number"
          placeholder="Amount (VNĐ)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="p-2.5 border rounded-lg"
          required
        />

        {type === 'EXPENSE' && (
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="p-2.5 border rounded-lg"
          >
            <option value="Ăn uống">Dining</option>
            <option value="Mua sắm">Shopping</option>
            <option value="Di chuyển">Transportation</option>
            <option value="Hóa đơn & Dịch vụ">Bills & Services</option>
          </select>
        )}
      </div>

      <button className="mt-4 w-full bg-slate-900 text-white py-2.5 rounded-lg font-semibold hover:bg-slate-800">
        Lưu giao dịch
      </button>
    </form>
  );
}

export function SpendingChart({ transactions }) {
  // Gom nhóm tổng tiền chi tiêu theo từng danh mục
  const chartData = Object.values(
    transactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((acc, curr) => {
        if (!acc[curr.category]) acc[curr.category] = { name: curr.category, total: 0 };
        acc[curr.category].total += Number(curr.amount);
        return acc;
      }, {})
  );

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
      <h3 className="font-bold text-lg mb-4">Spending by Category</h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" fontSize={12} />
            <YAxis fontSize={12} tickFormatter={(val) => `${val / 1000}k`} />
            <Tooltip formatter={(value) => `${Number(value).toLocaleString('vi-VN')} đ`} />
            <Bar dataKey="total" fill="#3b82f6" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
