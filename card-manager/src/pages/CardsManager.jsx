import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import CreditCardItem from '../components/CreditCardItem';

export default function CardsManager() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  // Function to fetch cards from Supabase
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

  // Function to handle adding a new card
  const handleAddCard = async (newCard) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase.from('credit_cards').insert([
      {
        ...newCard,
        user_id: user.id,
      },
    ]);

    if (!error) fetchCards(); // Reload the cards after adding a new one
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">List of Credit Cards</h1>
      {loading ? (
        <p>Loading...</p>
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
