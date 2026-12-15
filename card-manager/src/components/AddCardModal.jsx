import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { X, CreditCard, Bell } from 'lucide-react';

export default function AddCardModal({ isOpen, onClose, onSuccess }) {
  const [bankName, setBankName] = useState('VPBank');
  const [cardName, setCardName] = useState('');
  const [last4Digits, setLast4Digits] = useState('');
  const [creditLimit, setCreditLimit] = useState('');
  const [statementDay, setStatementDay] = useState(15);
  const [dueDay, setDueDay] = useState(5);
  const [telegramChatId, setTelegramChatId] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (last4Digits.length !== 4 || isNaN(last4Digits)) {
      alert('Please enter the correct last 4 digits of the card!');
      return;
    }

    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from('credit_cards').insert([
      {
        user_id: user.id,
        bank_name: bankName,
        card_name: cardName || `${bankName} Credit`,
        last_4_digits: last4Digits,
        credit_limit: Number(creditLimit),
        statement_day: Number(statementDay),
        due_day: Number(dueDay),
        telegram_chat_id: telegramChatId.trim() || null,
      },
    ]);

    setLoading(false);

    if (error) {
      alert('Error adding card: ' + error.message);
    } else {
      // Reset form và đóng modal
      setCardName('');
      setLast4Digits('');
      setCreditLimit('');
      onSuccess();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100">
          <div className="flex items-center gap-2 text-slate-800">
            <CreditCard className="text-blue-600" size={22} />
            <h3 className="font-bold text-lg">Add New Card</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Bank Name
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="VPBank">VPBank</option>
                <option value="VIB">VIB</option>
                <option value="Techcombank">Techcombank</option>
                <option value="HSBC">HSBC</option>
                <option value="TPBank">TPBank</option>
                <option value="Vietcombank">Vietcombank</option>
                <option value="ACB">ACB</option>
                <option value="Sacombank">Sacombank</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Card Type Name
              </label>
              <input
                type="text"
                placeholder="VD: StepUp, Cash Back..."
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Last 4 Digits (Security)
              </label>
              <input
                type="text"
                maxLength={4}
                placeholder="VD: 8899"
                value={last4Digits}
                onChange={(e) => setLast4Digits(e.target.value.replace(/\D/g, ''))}
                className="w-full p-2.5 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Credit Limit (VNĐ)
              </label>
              <input
                type="number"
                min={1000000}
                step={500000}
                placeholder="VD: 50000000"
                value={creditLimit}
                onChange={(e) => setCreditLimit(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Statement Day (1-31)
              </label>
              <input
                type="number"
                min={1}
                max={31}
                value={statementDay}
                onChange={(e) => setStatementDay(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Due Day (1-31)
              </label>
              <input
                type="number"
                min={1}
                max={31}
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>
          </div>

          {/* Cài đặt nhắc nợ Telegram */}
          <div className="bg-blue-50 p-3.5 rounded-xl border border-blue-100">
            <label className="flex items-center gap-1.5 text-xs font-bold text-blue-800 uppercase mb-1">
              <Bell size={14} /> Telegram Chat ID (Receive automatic payment reminders)
            </label>
            <input
              type="text"
              placeholder="VD: 123456789 (Lấy từ @userinfobot)"
              value={telegramChatId}
              onChange={(e) => setTelegramChatId(e.target.value)}
              className="w-full p-2 bg-white border border-blue-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <p className="text-[11px] text-blue-600 mt-1">
              System will automatically send messages via Telegram Bot before the payment due date: 3 days and 1 day.
            </p>
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Add Card'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
