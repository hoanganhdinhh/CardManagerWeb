import { createClient } from 'https://esm.sh'

Deno.serve(async (req) => {
  // Dùng Service Role Key để bỏ qua RLS và quét toàn bộ thẻ đến hạn
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const today = new Date()
  const currentDay = today.getDate()
  const billingCycle = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`

  // Lấy các thẻ còn dư nợ và có cài đặt Telegram
  const { data: cards } = await supabase
    .from('credit_cards')
    .select('*')
    .gt('current_debt', 0)
    .not('telegram_chat_id', 'is', null)

  for (const card of cards || []) {
    // Tính số ngày còn lại (đơn giản hóa cho cùng tháng)
    const daysLeft = card.due_day - currentDay

    if (daysLeft === 3 || daysLeft === 1) {
      const reminderType = `T-${daysLeft}`

      // Kiểm tra xem tháng này đã nhắc chưa
      const { data: existingLog } = await supabase
        .from('reminder_logs')
        .select('id')
        .eq('card_id', card.id)
        .eq('billing_cycle', billingCycle)
        .eq('reminder_type', reminderType)
        .single()

      if (!existingLog) {
        const message = `⚠️ NHẮC NỢ THẺ TÍN DỤNG\nThẻ ${card.bank_name} (•••• ${card.last_4_digits}) còn ${daysLeft} ngày đến hạn thanh toán.\nDư nợ cần trả: ${Number(card.current_debt).toLocaleString('vi-VN')} đ.`

        await fetch(`https://telegram.org{Deno.env.get('TELEGRAM_BOT_TOKEN')}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: card.telegram_chat_id, text: message }),
        })

        // Lưu log để không gửi trùng
        await supabase.from('reminder_logs').insert({
          card_id: card.id,
          billing_cycle: billingCycle,
          reminder_type: reminderType,
        })
      }
    }
  }

  return new Response(JSON.stringify({ status: 'Done' }), { headers: { 'Content-Type': 'application/json' } })
})
