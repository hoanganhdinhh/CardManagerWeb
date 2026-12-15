// src/utils/dateHelper.js
export function getDaysUntilDue(dueDay) {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  // Tạo ngày đến hạn trong tháng này
  let dueDate = new Date(currentYear, currentMonth, dueDay);

  // Nếu hôm nay đã qua ngày đến hạn của tháng này, tính cho tháng sau
  if (today.getDate() > dueDay) {
    dueDate = new Date(currentYear, currentMonth + 1, dueDay);
  }

  const diffTime = dueDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}
