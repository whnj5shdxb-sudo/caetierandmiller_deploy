import React, { useState, useEffect } from 'react';
import { Modal, Typography, Button, Space, Divider, Alert } from 'antd';
import { SafetyCertificateOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import api from '../api';

const { Title, Paragraph, Text, Link } = Typography;

const PrivacyModal: React.FC = () => {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Check cookie
    const match = document.cookie.match(new RegExp('(^| )privacy_consent=([^;]+)'));
    if (!match) {
      setVisible(true);
    }
  }, []);

  const setCookie = (value: string) => {
    const date = new Date();
    date.setTime(date.getTime() + (180 * 24 * 60 * 60 * 1000)); // 6 months
    const isSecure = window.location.protocol === 'https:';
    document.cookie = `privacy_consent=${value}; expires=${date.toUTCString()}; path=/; SameSite=${isSecure ? 'None' : 'Lax'}${isSecure ? '; Secure' : ''}`;
  };

  const handleDecision = async (status: 'accepted' | 'rejected') => {
    setCookie(status);
    setVisible(false);
    
    // Sync with backend (optional)
    try {
        await api.post('/privacy/status', { status });
    } catch (e) {
        // Silent fail
    }
  };

  const handleDoNotSell = () => {
      // Logic for Do Not Sell My Information
      // Typically redirects to a form or settings page
      window.open('/settings/privacy', '_blank');
  };

  return (
    <Modal
      title={null}
      open={visible}
      footer={null}
      closable={false}
      maskClosable={false}
      width={600}
      centered
      zIndex={99999} // Ensure it is on top of everything
      data-testid="privacy-modal"
      bodyStyle={{ padding: 24 }}
    >
      <div data-cy="privacy-modal">
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <SafetyCertificateOutlined style={{ color: '#1890ff', fontSize: 48, marginBottom: 16 }} />
          <Title level={3} style={{ margin: 0 }}>
            {t('privacy.welcome_title') || 'Welcome to Our App!'}
          </Title>
          <Text type="secondary">
            {t('privacy.commitment') || 'Your privacy is our priority. We comply with US laws including CCPA/CPRA.'}
          </Text>
        </div>

        <div style={{ maxHeight: '50vh', overflowY: 'auto', paddingRight: 8, marginBottom: 24 }}>
            <Typography>
                <Title level={5}>We Collect:</Title>
                <ul>
                    <li><Text strong>Basic Info:</Text> Email, usage logs, device ID (for service delivery only).</li>
                    <li><Text strong>Sensitive Data:</Text> Precise location (Encrypted via FIPS 140-2, US Servers).</li>
                    <li><Text strong>Privacy First:</Text> No IP collection. Restricted 3rd-party cookies (Safari ITP 2.0 compliant).</li>
                </ul>

                <Title level={5}>Your Rights:</Title>
                <ul>
                    <li><Text strong>Know & Delete:</Text> Request data info or deletion (15-45 day response).</li>
                    <li><Text strong>Opt-Out:</Text> Right to say "Do Not Sell My Information".</li>
                    <li><Text strong>No Discrimination:</Text> Equal service regardless of privacy choices.</li>
                </ul>

                <Alert
                    message="Third-Party Services"
                    description={
                        <span>
                            We use tools like Google Analytics and Branch.io. 
                            <Link href="https://tools.google.com/dlpage/gaoptout" target="_blank" style={{ marginLeft: 8 }}>
                                Opt-out here
                            </Link>.
                        </span>
                    }
                    type="info"
                    showIcon
                    icon={<InfoCircleOutlined />}
                    style={{ marginBottom: 16 }}
                />

                <Paragraph style={{ fontSize: 12, color: '#999' }}>
                    Full Policy: <Link href="/privacy-policy" target="_blank">View Here</Link> | 
                    Children: <Link href="/children-privacy" target="_blank">Under 13 Policy</Link>
                </Paragraph>
            </Typography>
        </div>

        <Divider style={{ margin: '12px 0 24px' }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Button 
                type="primary" 
                data-cy="privacy-accept" 
                onClick={() => handleDecision('accepted')}
                size="large"
                block
                style={{ height: 48, fontSize: 16 }}
            >
                {t('common.agree_continue') || 'Agree & Continue'}
            </Button>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <Button 
                    onClick={() => window.open('/privacy-policy', '_blank')}
                    block
                >
                    {t('common.learn_more') || 'Learn More'}
                </Button>
                <Button 
                    danger
                    onClick={handleDoNotSell}
                    block
                    style={{ borderColor: '#ff4d4f', color: '#ff4d4f' }}
                >
                    {t('privacy.do_not_sell') || 'Do Not Sell My Info'}
                </Button>
            </div>
        </div>
      </div>
    </Modal>
  );
};

export default PrivacyModal;
