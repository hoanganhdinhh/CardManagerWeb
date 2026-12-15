import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import CreditCardItem from '../components/CreditCardItem';

export default function CardsManager() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  // Lấy danh sách thẻ của user đang đăng nhập
  const fetchCards = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('credit_cards')
      .select('*')
      .order('due_day', { ascending: true });

    if (!error) setCards(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchCards();
  }, []);

  // Hàm thêm thẻ mới
  const handleAddCard = async (newCard) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase.from('credit_cards').insert([
      {
        ...newCard,
        user_id: user.id,
      },
    ]);

    if (!error) fetchCards(); // Reload lại danh sách
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Danh sách thẻ tín dụng</h1>
      {loading ? (
        <p>Đang tải dữ liệu...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((card) => (
            <CreditCardItem key={card.id} card={card} />
          ))}
        </div>
      )}
    </div>
  );
}
