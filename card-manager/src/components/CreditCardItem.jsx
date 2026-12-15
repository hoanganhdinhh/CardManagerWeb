import React from 'react';
import { getDaysUntilDue } from '../utils/dateHelper';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function CreditCardItem({ card }) {
  const daysLeft = getDaysUntilDue(card.due_day);
  const utilization = Math.round((card.current_debt / card.credit_limit) * 100);

  // Đổi màu cảnh báo dựa trên số ngày còn lại
  const isUrgent = daysLeft <= 3 && card.current_debt > 0;

  return (
    <div className="p-5 rounded-2xl bg-slate-900 text-white shadow-lg border border-slate-700">
      <div className="flex justify-between items-center mb-4">
        <div>
          <p className="text-xs text-slate-400 uppercase">{card.bank_name}</p>
          <h3 className="text-lg font-bold">{card.card_name}</h3>
        </div>
        <span className="font-mono text-sm bg-slate-800 px-3 py-1 rounded-full">
          •••• {card.last_4_digits}
        </span>
      </div>

      {/* Information about the card */}
      <div className="mb-4">
        <p className="text-xs text-slate-400">Current Debt</p>
        <p className="text-2xl font-bold text-rose-400">
          {card.current_debt.toLocaleString('vi-VN')} đ
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Credit Limit: {card.credit_limit.toLocaleString('vi-VN')} đ ({utilization}%)
        </p>
        {/* Progress bar */}
        <div className="w-full bg-slate-700 h-2 rounded-full mt-2 overflow-hidden">
          <div
            className={`h-full ${utilization > 70 ? 'bg-rose-500' : 'bg-emerald-400'}`}
            style={{ width: `${Math.min(utilization, 100)}%` }}
          />
        </div>
      </div>

      {/* Status message */}
      <div className={`flex items-center gap-2 text-sm p-2.5 rounded-lg ${
        isUrgent ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-slate-300'
      }`}>
        {isUrgent ? <AlertCircle size={18} /> : <CheckCircle2 size={18} className="text-emerald-400" />}
        <span>
          {card.current_debt === 0
            ? 'No debt, you are good to go!'
            : `There are ${daysLeft} days left until the due date (Date: ${card.due_day})`}
        </span>
      </div>
    </div>
  );
}
