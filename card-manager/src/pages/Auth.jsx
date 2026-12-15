import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [retrySeconds, setRetrySeconds] = useState(0);

  useEffect(() => {
    if (!retrySeconds) return undefined;

    const timer = window.setInterval(() => {
      setRetrySeconds((seconds) => (seconds <= 1 ? 0 : seconds - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [retrySeconds]);

  const handleAuth = async (e) => {
    e.preventDefault();
    if (loading || (!isLogin && retrySeconds > 0)) return;

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    const { error } = isLogin
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

    if (error) {
      const isEmailRateLimit = error.message.toLowerCase().includes('rate limit');
      setErrorMessage(
        isEmailRateLimit
          ? 'Email xác nhận đang bị giới hạn. Vui lòng chờ 60 giây rồi thử lại, hoặc tắt Email Confirm trong Supabase khi phát triển.'
          : error.message,
      );
      if (isEmailRateLimit) setRetrySeconds(60);
    } else if (!isLogin) {
      setSuccessMessage(
        'Đăng ký thành công. Nếu Email Confirm đang bật, hãy kiểm tra email trước khi đăng nhập.',
      );
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <form onSubmit={handleAuth} className="bg-white p-8 rounded-2xl shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">
          {isLogin ? 'Đăng nhập Hệ thống' : 'Tạo tài khoản mới'}
        </h2>

        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-600 mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-600 mb-1">Mật khẩu</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <button
          disabled={loading || (!isLogin && retrySeconds > 0)}
          className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          {loading
            ? 'Đang xử lý...'
            : !isLogin && retrySeconds > 0
              ? `Thử lại sau ${retrySeconds}s`
              : isLogin
                ? 'Đăng nhập'
                : 'Đăng ký'}
        </button>

        {errorMessage && (
          <p role="alert" className="text-sm text-center text-rose-600 mt-4">
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p role="status" className="text-sm text-center text-emerald-600 mt-4">
            {successMessage}
          </p>
        )}

        <p className="text-sm text-center text-slate-500 mt-4">
          {isLogin ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}{' '}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setErrorMessage('');
              setSuccessMessage('');
            }}
            className="text-blue-600 font-semibold hover:underline"
          >
            {isLogin ? 'Đăng ký ngay' : 'Đăng nhập'}
          </button>
        </p>
      </form>
    </div>
  );
}
