// 登录状态管理工具

const TOKEN_KEY = 'token';
const PRIVACY_POPUP_SHOWN_KEY = 'privacyPopupShown';

// 检查是否已登录
export const isLoggedIn = (): boolean => {
  return !!localStorage.getItem(TOKEN_KEY);
};

// 设置登录状态
export const setLoginStatus = (token: string) => {
  localStorage.setItem(TOKEN_KEY, token);
};

// 清除登录状态
export const clearLoginStatus = () => {
  localStorage.removeItem(TOKEN_KEY);
};

// 检查隐私弹窗是否已显示
export const hasPrivacyPopupShown = (): boolean => {
  const stored = localStorage.getItem(PRIVACY_POPUP_SHOWN_KEY);
  if (!stored) return false;
  
  try {
    const { timestamp, expiry } = JSON.parse(stored);
    const now = Date.now();
    
    // 如果已过期，清除记录并返回false
    if (now > expiry) {
      localStorage.removeItem(PRIVACY_POPUP_SHOWN_KEY);
      return false;
    }
    
    return true;
  } catch {
    // 解析失败时清除记录
    localStorage.removeItem(PRIVACY_POPUP_SHOWN_KEY);
    return false;
  }
};

// 标记隐私弹窗已显示（30天有效期）
export const markPrivacyPopupShown = () => {
  const now = Date.now();
  const expiry = now + (30 * 24 * 60 * 60 * 1000); // 30天后过期
  
  localStorage.setItem(PRIVACY_POPUP_SHOWN_KEY, JSON.stringify({
    timestamp: now,
    expiry: expiry
  }));
};

// 清除隐私弹窗记录（用于测试）
export const clearPrivacyPopupShown = () => {
  localStorage.removeItem(PRIVACY_POPUP_SHOWN_KEY);
};