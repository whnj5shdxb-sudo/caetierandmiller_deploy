import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Typography, message, theme } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api';
import { setLoginStatus } from '../utils/auth';
import '../styles/login.css';

const { Title, Text } = Typography;

const Login: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [captchaUrl, setCaptchaUrl] = useState<string>('');
  const [captchaId, setCaptchaId] = useState<string>('');
  const [form] = Form.useForm();

  const fetchCaptcha = async () => {
    try {
      const res: any = await api.get('/captcha');
      if (res.image && res.captchaId) {
        setCaptchaUrl(res.image);
        setCaptchaId(res.captchaId);
      }
    } catch (error) {
      console.error('Failed to fetch captcha', error);
      message.error('验证码加载失败');
    }
  };

  useEffect(() => {
    fetchCaptcha();
  }, []);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      console.log('Customer login:', values);
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(values)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        message.success('Welcome back, ' + values.username);
        setLoginStatus(data.token || 'dummy-token');
        if (data.isStaff) {
          localStorage.setItem('isStaff', 'true');
          navigate('/dashboard');
        } else {
          navigate('/');
        }
      } else {
        message.error(data.error || 'Login failed');
        fetchCaptcha(); // 刷新验证码
        form.resetFields(['captcha']);
      }
    } catch (error) {
      message.error('Login failed');
      fetchCaptcha(); // 刷新验证码
      form.resetFields(['captcha']);
    } finally {
      setLoading(false);
    }
  };

  const refreshCaptcha = () => {
    fetchCaptcha();
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-content">
          {/* 左侧插画区域 */}
          <div className="login-illustration">
            <img 
              src="https://gw.alipayobjects.com/zos/rmsportal/FfdJeJRQWjEeGTpqgBKj.png" 
              alt={t('login.illustration_alt') || "Login Illustration"} 
              className="illustration-image"
            />
          </div>

          {/* 右侧表单区域 */}
          <div className="login-form-section">
            <div className="login-header">
              <Title level={1} className="login-title">
                {t('login.welcome') || 'Welcome Back'}
              </Title>
              <Text className="login-subtitle">让每一份需求都能被精确理解与高效交付，让个性化服务像使用标准软件一样简单可靠。</Text>
            </div>

            <Form
              form={form}
              name="login"
              initialValues={{ remember: true }}
              onFinish={onFinish}
              layout="vertical"
              size="large"
            >
              <Form.Item
                name="email"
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
                  <img src={captchaUrl} alt="Captcha" className="captcha-image" />
                </div>
              </div>

              <Form.Item style={{ marginBottom: 0, marginTop: '40px' }}>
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
            
            <div className="login-footer">
              <Text className="footer-text">
                {t('login.footer') || '仅限授权人员访问'}
              </Text>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
