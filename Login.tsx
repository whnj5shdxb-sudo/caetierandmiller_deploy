import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Typography, message, theme } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '../styles/login.css';

const { Title, Text } = Typography;
const { useToken } = theme;

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [captchaUrl, setCaptchaUrl] = useState('');
  const [captchaId, setCaptchaId] = useState('');
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { token } = useToken();
  const [form] = Form.useForm();

  useEffect(() => {
    // Check if user is already logged in
    const isStaff = localStorage.getItem('isStaff') === 'true';
    if (isStaff) {
      navigate('/dashboard');
      return;
    }
    refreshCaptcha();
  }, []);

  const refreshCaptcha = async () => {
    try {
      const response = await fetch(`/api/captcha?t=${new Date().getTime()}`);
      const data = await response.json();
      if (data.image && data.captchaId) {
        setCaptchaUrl(data.image);
        setCaptchaId(data.captchaId);
      }
    } catch (error) {
      console.error('Failed to fetch captcha', error);
      message.error(t('login.captcha_error') || 'Failed to load captcha');
    }
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          captchaId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        message.success(t('login.success') || 'Login successful');
        localStorage.setItem('isLoggedIn', 'true');
        // Store isStaff flag for ProtectedRoute
        if (data.user?.role === 'admin' || data.user?.role === 'staff') {
           localStorage.setItem('isStaff', 'true');
        } else {
           // Fallback if role is not returned or different
           localStorage.setItem('isStaff', 'true');
        }
        
        // Store user info
        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
        }
        
        navigate('/dashboard');
      } else {
        message.error(data.message || t('login.failed') || 'Login failed');
        refreshCaptcha();
        form.resetFields(['captcha']);
      }
    } catch (error) {
      console.error('Login error:', error);
      message.error(t('login.network_error') || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const onFinishFailed = (errorInfo: any) => {
    if (errorInfo.errorFields && errorInfo.errorFields.length > 0) {
      const firstError = errorInfo.errorFields[0].errors[0];
      message.error(firstError);
    }
  };

  return (
    <div className="login-wrapper" data-testid="login-wrapper">
      <div className="login-container" data-testid="login-container">
        <div className="login-header">
          <Title level={2} className="login-title">
            Cartier & Miller
          </Title>
          <div className="login-subtitle">
            <div className="subtitle-line-1">精确理解需求高效驱动交付</div>
            <div className="subtitle-line-2">让客制化如标准软件般可靠</div>
          </div>
        </div>

        <Form
          form={form}
          name="login"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: t('login.username_required') || 'Please enter username' }]}
            className="form-group"
          >
            <Input 
              prefix={<UserOutlined className="form-input-prefix" />} 
              placeholder={t('login.username_placeholder') || '请输入账号'}
              className="form-input"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: t('login.password_required') || 'Please enter password' }]}
            className="form-group"
          >
            <Input.Password 
              prefix={<LockOutlined className="form-input-prefix" />} 
              placeholder={t('login.password_placeholder') || '请输入密码'}
              className="form-input"
            />
          </Form.Item>

          <div className="captcha-group">
            <Form.Item
              name="captcha"
              rules={[{ required: true, message: t('login.captcha_required') || 'Please enter captcha' }]}
              style={{ marginBottom: 0, flex: 1 }}
            >
              <Input 
                placeholder={t('login.captcha_placeholder') || '请输入验证码'}
                className="form-input captcha-input"
              />
            </Form.Item>
            <div 
              className="captcha-image-container"
              onClick={refreshCaptcha}
              title={t('login.refresh_captcha') || "Click to refresh"}
            >
              {captchaUrl && <img src={captchaUrl} alt="Captcha" className="captcha-image" />}
            </div>
          </div>

          <Form.Item style={{ marginBottom: 0, marginTop: '12px' }}>
            <Button 
              type="primary" 
              htmlType="submit" 
              block 
              loading={loading}
              className="submit-button"
            >
              {t('login.submit') || '登录'}
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
};

export default Login;
