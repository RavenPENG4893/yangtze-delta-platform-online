import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('请输入用户名和密码');
      return;
    }
    setLoading(true);
    setError('');
    // 模拟网络延迟
    setTimeout(() => {
      const result = login(username.trim(), password);
      if (result.success) {
        navigate('/digital-traffic', { replace: true });
      } else {
        setError(result.message);
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0a1628 0%, #0d2847 40%, #0077B6 100%)' }}>
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-20 w-80 h-80 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #0077B6, transparent)' }} />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 rounded-full opacity-8" style={{ background: 'radial-gradient(circle, #023E8A, transparent)' }} />
        <div className="absolute top-10 right-1/4 w-40 h-40 rounded-full opacity-5" style={{ background: 'radial-gradient(circle, #48CAE4, transparent)' }} />
      </div>

      <div className="relative z-10 w-full max-w-md mx-4">
        {/* 标题 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'linear-gradient(135deg, #0077B6, #023E8A)', boxShadow: '0 8px 32px rgba(0,119,182,0.3)' }}>
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-wide" style={{ fontFamily: 'Noto Serif SC, serif' }}>
            长三角智慧监管平台
          </h1>
          <p className="text-sm text-blue-200/60 mt-2">重型柴油车智慧监管与绿色转型决策平台</p>
        </div>

        {/* 登录卡片 */}
        <div className="backdrop-blur-xl rounded-2xl shadow-2xl" style={{ background: 'rgba(255,255,255,0.08)', padding: '2rem' }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs text-blue-200/80 mb-1.5 font-medium">用户名</label>
              <input
                type="text"
                value={username}
                onChange={e => { setUsername(e.target.value); setError(''); }}
                placeholder="请输入用户名"
                className="w-full px-4 py-3 bg-white/10 border-none rounded-lg text-white placeholder-blue-200/40 text-sm focus:ring-2 focus:ring-blue-400/50 outline-none transition-all overflow-hidden"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-xs text-blue-200/80 mb-1.5 font-medium">密码</label>
              <input
                type="password"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                placeholder="请输入密码"
                className="w-full px-4 py-3 bg-white/10 border-none rounded-lg text-white placeholder-blue-200/40 text-sm focus:ring-2 focus:ring-blue-400/50 outline-none transition-all overflow-hidden"
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-300 text-xs bg-red-500/10 rounded-lg px-4 py-2.5">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg text-white text-sm font-bold transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #0077B6, #023E8A)', boxShadow: '0 4px 16px rgba(0,119,182,0.4)' }}
            >
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> 登录中...</>
              ) : '登 录'}
            </button>
          </form>

          {/* 演示账号提示 */}
          <div className="mt-6 pt-4 border-t border-white/10">
            <div className="text-[10px] text-blue-200/40 mb-2">演示账号（点击快速填入）：</div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { u: 'admin', p: 'admin123', label: '超管' },
                { u: 'zhangwei', p: 'zhang123', label: '研究员' },
                { u: 'liming', p: 'li123', label: '执法' },
                { u: 'chenjing', p: 'chen123', label: '只读' },
              ].map(a => (
                <button
                  key={a.u}
                  type="button"
                  onClick={() => { setUsername(a.u); setPassword(a.p); setError(''); }}
                  className="text-[10px] text-blue-200/50 hover:text-blue-200 bg-white/5 hover:bg-white/10 rounded-lg px-3 py-1.5 transition-colors text-left truncate"
                >
                  <span className="text-blue-300/70 font-medium">{a.label}</span> {a.u}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-[10px] text-blue-200/30 mt-6">
          &copy; 2025 长三角重型柴油车智慧监管与绿色转型决策平台
        </p>
      </div>
    </div>
  );
}
