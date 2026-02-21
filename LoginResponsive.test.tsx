import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Login from '../pages/Login';
import * as authUtils from '../utils/auth';

// Mock dependencies
jest.mock('../api', () => ({
  get: jest.fn(() => Promise.resolve({ image: 'test-captcha', captchaId: 'test-id' }))
}));

jest.mock('../utils/auth', () => ({
  setLoginStatus: jest.fn()
}));

jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn()
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'login.welcome': 'Welcome Back',
        'login.subtitle': 'Please sign in to your account',
        'login.username_placeholder': '请输入账号',
        'login.password_placeholder': '请输入密码',
        'login.captcha_placeholder': '请输入验证码',
        'login.submit': '登录',
        'login.footer': '仅限授权人员访问',
        'login.illustration_alt': 'Login Illustration',
        'login.refresh_captcha': 'Click to refresh'
      };
      return translations[key] || key;
    }
  })
}));

// Mock global fetch
global.fetch = jest.fn();

describe('Login Page Responsive Design', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock successful captcha fetch
    (global.fetch as jest.Mock).mockImplementation((url) => {
      if (url === '/api/captcha') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ image: 'test-captcha', captchaId: 'test-id' })
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ token: 'test-token', isStaff: false })
      });
    });
  });

  // 测试全屏显示
  describe('Full Screen Display', () => {
    test('登录容器应占满整个视口高度', () => {
      render(<Login />);
      const container = screen.getByTestId('login-container');
      expect(container).toHaveStyle('min-height: 100vh');
      expect(container).toHaveStyle('min-height: 100dvh');
    });

    test('所有标注文本必须完整显示', async () => {
      render(<Login />);
      
      await waitFor(() => {
        // 检查标题
        expect(screen.getByText('Welcome Back')).toBeVisible();
        expect(screen.getByText('Please sign in to your account')).toBeVisible();
        
        // 检查输入框占位符
        const usernameInput = screen.getByPlaceholderText('请输入账号');
        const passwordInput = screen.getByPlaceholderText('请输入密码');
        const captchaInput = screen.getByPlaceholderText('请输入验证码');
        
        expect(usernameInput).toBeVisible();
        expect(passwordInput).toBeVisible();
        expect(captchaInput).toBeVisible();
        
        // 检查按钮文本
        expect(screen.getByText('登录')).toBeVisible();
        expect(screen.getByText('仅限授权人员访问')).toBeVisible();
      });
    });

    test('输入框图标必须可见', async () => {
      render(<Login />);
      
      await waitFor(() => {
        // 检查图标是否存在
        const icons = document.querySelectorAll('.anticon');
        expect(icons.length).toBeGreaterThan(0);
        
        // 检查图标是否可见
        icons.forEach(icon => {
          expect(icon).toBeVisible();
        });
      });
    });
  });

  // 测试响应式布局
  describe('Responsive Layout', () => {
    test('桌面端显示左右布局', () => {
      // 模拟桌面端屏幕尺寸
      global.innerWidth = 1200;
      global.innerHeight = 800;
      
      render(<Login />);
      
      const content = document.querySelector('.login-content');
      expect(content).toHaveStyle('flex-direction: row');
    });

    test('移动端显示上下布局', () => {
      // 模拟移动端屏幕尺寸
      global.innerWidth = 375;
      global.innerHeight = 667;
      
      render(<Login />);
      
      const content = document.querySelector('.login-content');
      expect(content).toHaveStyle('flex-direction: column');
    });
  });

  // 测试输入框尺寸适配
  describe('Input Field Sizing', () => {
    test('小屏设备输入框宽度为80%-90%', async () => {
      // 模拟小屏设备
      global.innerWidth = 375;
      
      render(<Login />);
      
      await waitFor(() => {
        const inputs = screen.getAllByRole('textbox');
        inputs.forEach(input => {
          const computedStyle = window.getComputedStyle(input);
          const width = parseInt(computedStyle.width);
          const viewportWidth = window.innerWidth;
          const percentage = (width / viewportWidth) * 100;
          
          // 检查宽度是否在80%-90%范围内
          expect(percentage).toBeGreaterThanOrEqual(80);
          expect(percentage).toBeLessThanOrEqual(90);
        });
      });
    });

    test('字体大小不小于14px', async () => {
      render(<Login />);
      
      await waitFor(() => {
        const inputs = screen.getAllByRole('textbox');
        inputs.forEach(input => {
          const computedStyle = window.getComputedStyle(input);
          const fontSize = parseInt(computedStyle.fontSize);
          
          expect(fontSize).toBeGreaterThanOrEqual(14);
        });
      });
    });

    test('行高不小于1.5倍', async () => {
      render(<Login />);
      
      await waitFor(() => {
        const inputs = screen.getAllByRole('textbox');
        inputs.forEach(input => {
          const computedStyle = window.getComputedStyle(input);
          const lineHeight = computedStyle.lineHeight;
          
          // 检查行高
          if (lineHeight !== 'normal') {
            const lineHeightValue = parseFloat(lineHeight);
            expect(lineHeightValue).toBeGreaterThanOrEqual(1.5);
          }
        });
      });
    });
  });

  // 测试极端分辨率
  describe('Extreme Resolutions', () => {
    test('320px最小宽度适配', async () => {
      global.innerWidth = 320;
      global.innerHeight = 568;
      
      render(<Login />);
      
      await waitFor(() => {
        // 检查表单是否完全可见
        const form = document.querySelector('.login-form-section');
        expect(form).toBeVisible();
        
        // 检查输入框是否没有溢出
        const inputs = screen.getAllByRole('textbox');
        inputs.forEach(input => {
          expect(input).toBeVisible();
          const rect = input.getBoundingClientRect();
          expect(rect.right).toBeLessThanOrEqual(window.innerWidth);
        });
      });
    });

    test('1920px大屏适配', async () => {
      global.innerWidth = 1920;
      global.innerHeight = 1080;
      
      render(<Login />);
      
      await waitFor(() => {
        // 检查布局是否正常
        const content = document.querySelector('.login-content');
        expect(content).toBeVisible();
        
        // 检查字体大小是否适配
        const title = screen.getByText('Welcome Back');
        const computedStyle = window.getComputedStyle(title);
        const fontSize = parseInt(computedStyle.fontSize);
        expect(fontSize).toBeGreaterThanOrEqual(32);
      });
    });
  });

  // 测试内容完整性
  describe('Content Integrity', () => {
    test('验证码图片必须完整显示', async () => {
      render(<Login />);
      
      await waitFor(() => {
        const captchaImage = screen.getByAltText('Captcha');
        expect(captchaImage).toBeVisible();
        expect(captchaImage).toHaveAttribute('src', 'test-captcha');
      });
    });

    test('错误提示信息完整显示', async () => {
      render(<Login />);
      
      await waitFor(() => {
        // 模拟表单提交错误
        const submitButton = screen.getByText('登录');
        fireEvent.click(submitButton);
        
        // 检查错误提示是否出现
        setTimeout(() => {
          const errorMessages = screen.queryAllByText(/Please enter/);
          errorMessages.forEach(error => {
            expect(error).toBeVisible();
          });
        }, 100);
      });
    });
  });

  // 测试可访问性
  describe('Accessibility', () => {
    test('所有交互元素可通过键盘访问', async () => {
      render(<Login />);
      
      await waitFor(() => {
        const inputs = screen.getAllByRole('textbox');
        const button = screen.getByRole('button', { name: '登录' });
        
        // 检查tabindex
        inputs.forEach(input => {
          expect(input).toHaveAttribute('tabindex');
        });
        expect(button).toHaveAttribute('tabindex');
      });
    });

    test('输入框标签完整可读', async () => {
      render(<Login />);
      
      await waitFor(() => {
        // 检查ARIA标签
        const inputs = screen.getAllByRole('textbox');
        inputs.forEach(input => {
          expect(input).toHaveAttribute('aria-label');
        });
      });
    });
  });

  // 测试性能
  describe('Performance', () => {
    test('窗口大小改变时响应及时', async () => {
      render(<Login />);
      
      // 模拟窗口大小改变
      const resizeEvent = new Event('resize');
      window.dispatchEvent(resizeEvent);
      
      // 检查布局是否正常
      await waitFor(() => {
        const container = screen.getByTestId('login-container');
        expect(container).toBeVisible();
      });
    });
  });
});