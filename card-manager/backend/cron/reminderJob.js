// backend/cron/reminderJob.js
const cron = require('node-cron');
const axios = require('axios');

// Chạy vào 9:00 sáng mỗi ngày
cron.schedule('0 9 * * *', async () => {
  console.log('Đang kiểm tra lịch nhắc nợ thẻ tín dụng...');
  // 1. Query DB lấy danh sách thẻ có current_debt > 0
  // 2. Tính số ngày còn lại đến due_day
  // 3. Nếu còn 3 ngày hoặc 1 ngày (và chưa có trong bảng reminder_logs):
  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = user.telegram_chat_id;
  const message = `⚠️ NHẮC NỢ THẺ TÍN DỤNG\nThẻ ${card.bank_name} (•••• ${card.last_4_digits}) còn 3 ngày nữa đến hạn thanh toán.\nSố tiền cần trả: ${card.current_debt.toLocaleString()} VNĐ.`;

  await axios.post(`https://telegram.org{BOT_TOKEN}/sendMessage`, {
    chat_id: CHAT_ID,
    text: message,
  });
  // 4. Lưu vào bảng reminder_logs để không gửi lại
});
