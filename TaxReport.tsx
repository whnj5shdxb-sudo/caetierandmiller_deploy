import React, { useState } from 'react';
import { Table, Button, Typography, message } from 'antd';
import { LockOutlined, UnlockOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import api from '../api';

const { Title } = Typography;

const TaxReport: React.FC = () => {
  const { t } = useTranslation();
  const [privacyMode, setPrivacyMode] = useState(false);
  const [loading, setLoading] = useState(false);

  // Mock Data
  const data = [
    { key: '1', taxId: '123456789', accountNo: '9876543210', amount: 12345.67 }
  ];

  const togglePrivacy = async () => {
    const newMode = !privacyMode;
    setLoading(true);
    try {
      await api.post('/audit/privacy', { 
        action: newMode ? 'enable_privacy' : 'disable_privacy',
        userId: 1 // Mock user ID
      });
      setPrivacyMode(newMode);
      message.success(newMode ? t('privacy.mode_on') : 'Privacy Mode Off');
    } catch (e) {
      message.error('Failed to toggle privacy');
    } finally {
      setLoading(false);
    }
  };

  const mask = (text: string | number, type: 'tax' | 'account' | 'amount') => {
    if (!privacyMode) return text;
    const str = String(text);
    if (type === 'tax') return '***' + str.slice(-4);
    if (type === 'account') return '****' + str.slice(-4);
    if (type === 'amount') return '***.00';
    return text;
  };

  const columns = [
    {
      title: t('reports.tax_id'),
      dataIndex: 'taxId',
      key: 'taxId',
      render: (text: string) => <span data-cy="tax-id">{mask(text, 'tax')}</span>
    },
    {
      title: t('reports.account_no'),
      dataIndex: 'accountNo',
      key: 'accountNo',
      render: (text: string) => <span data-cy="account-no">{mask(text, 'account')}</span>
    },
    {
      title: t('reports.amount'),
      dataIndex: 'amount',
      key: 'amount',
      render: (val: number) => <span data-cy="amount">{mask(val, 'amount')}</span>
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4}>{t('menu.tax_report')}</Title>
        <Button 
            id="privacy-toggle"
            data-cy="privacy-toggle"
            type={privacyMode ? 'primary' : 'default'}
            icon={privacyMode ? <LockOutlined /> : <UnlockOutlined />}
            onClick={togglePrivacy}
            loading={loading}
        >
            {t('privacy.toggle_mode')}
        </Button>
      </div>
      <Table columns={columns} dataSource={data} />
    </div>
  );
};

export default TaxReport;
