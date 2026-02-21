import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SystemUpdateModal from '../components/SystemUpdateModal';
import * as authUtils from '../utils/auth';

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock auth utils
jest.mock('../utils/auth', () => ({
  isLoggedIn: jest.fn(),
  hasPrivacyPopupShown: jest.fn(),
  markPrivacyPopupShown: jest.fn(),
}));

describe('SystemUpdateModal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('未登录状态下不显示弹窗', () => {
    (authUtils.isLoggedIn as jest.Mock).mockReturnValue(false);
    (authUtils.hasPrivacyPopupShown as jest.Mock).mockReturnValue(false);

    render(<SystemUpdateModal />);
    
    expect(screen.queryByText('系统更新提示')).not.toBeInTheDocument();
  });

  test('登录后首次进入显示弹窗', async () => {
    (authUtils.isLoggedIn as jest.Mock).mockReturnValue(true);
    (authUtils.hasPrivacyPopupShown as jest.Mock).mockReturnValue(false);

    render(<SystemUpdateModal />);
    
    // 等待延迟计时器
    jest.advanceTimersByTime(1000);
    
    await waitFor(() => {
      expect(screen.getByText('系统更新提示')).toBeInTheDocument();
    });
  });

  test('30天内已显示过则不显示弹窗', () => {
    (authUtils.isLoggedIn as jest.Mock).mockReturnValue(true);
    (authUtils.hasPrivacyPopupShown as jest.Mock).mockReturnValue(true);

    render(<SystemUpdateModal />);
    
    jest.advanceTimersByTime(1000);
    
    expect(screen.queryByText('系统更新提示')).not.toBeInTheDocument();
  });

  test('点击关闭按钮后不再显示', async () => {
    (authUtils.isLoggedIn as jest.Mock).mockReturnValue(true);
    (authUtils.hasPrivacyPopupShown as jest.Mock).mockReturnValue(false);

    render(<SystemUpdateModal />);
    
    jest.advanceTimersByTime(1000);
    
    await waitFor(() => {
      expect(screen.getByText('系统更新提示')).toBeInTheDocument();
    });

    // 点击关闭按钮
    const closeButton = screen.getByRole('button', { hidden: true });
    await userEvent.click(closeButton);

    // 验证markPrivacyPopupShown被调用
    expect(authUtils.markPrivacyPopupShown).toHaveBeenCalled();
    
    // 弹窗应该消失
    await waitFor(() => {
      expect(screen.queryByText('系统更新提示')).not.toBeInTheDocument();
    });
  });

  test('视觉样式与系统更新提示一致', async () => {
    (authUtils.isLoggedIn as jest.Mock).mockReturnValue(true);
    (authUtils.hasPrivacyPopupShown as jest.Mock).mockReturnValue(false);

    const { container } = render(<SystemUpdateModal />);
    
    jest.advanceTimersByTime(1000);
    
    await waitFor(() => {
      expect(screen.getByText('系统更新提示')).toBeInTheDocument();
    });

    // 检查背景遮罩透明度
    const mask = container.querySelector('.ant-modal-mask');
    expect(mask).toHaveStyle('background-color: rgba(0, 0, 0, 0.3)');

    // 检查弹窗样式
    const modal = container.querySelector('.ant-modal-content');
    expect(modal).toHaveStyle('border-radius: 8px');
    expect(modal).toHaveStyle('border: none');

    // 检查字体样式
    const content = screen.getByText('系统更新提示');
    expect(content).toHaveStyle('font-size: 14px');
    expect(content).toHaveStyle('color: #333333');
    expect(content).toHaveStyle('line-height: 1.5');
  });

  test('关闭按钮24x24像素', async () => {
    (authUtils.isLoggedIn as jest.Mock).mockReturnValue(true);
    (authUtils.hasPrivacyPopupShown as jest.Mock).mockReturnValue(false);

    render(<SystemUpdateModal />);
    
    jest.advanceTimersByTime(1000);
    
    await waitFor(() => {
      expect(screen.getByText('系统更新提示')).toBeInTheDocument();
    });

    const closeButton = screen.getByRole('button', { hidden: true });
    expect(closeButton).toHaveStyle('width: 24px');
    expect(closeButton).toHaveStyle('height: 24px');
  });
});