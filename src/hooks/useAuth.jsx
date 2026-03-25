import { createContext, useContext, useState, useCallback } from 'react';

const STORAGE_KEY = 'auth-user';

// 演示账号
const DEMO_USERS = [
  { username: 'admin',    password: 'admin123', role: '超级管理员', modules: 'all' },
  { username: 'zhangwei', password: 'zhang123', role: '研究员',     modules: ['digital-traffic','carbon-pollution','environment','smart-scene','smart-office'] },
  { username: 'liming',   password: 'li123',    role: '执法人员',   modules: ['clue-push','smart-office'] },
  { username: 'wangfang', password: 'wang123',  role: '区域管理员', modules: ['digital-traffic','carbon-pollution','environment','clue-push'] },
  { username: 'chenjing', password: 'chen123',  role: '只读访客',   modules: ['digital-traffic','carbon-pollution','environment'] },
];

function loadUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);

  const login = useCallback((username, password) => {
    const found = DEMO_USERS.find(u => u.username === username && u.password === password);
    if (!found) return { success: false, message: '用户名或密码错误' };
    const userData = { username: found.username, role: found.role, modules: found.modules };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const hasAccess = useCallback((moduleId) => {
    if (!user) return false;
    if (user.modules === 'all') return true;
    return user.modules.includes(moduleId);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, login, logout, hasAccess }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
