
import React from 'react';
import { Row, Col, Card, Statistic, Alert, Skeleton } from 'antd';
import {
  FileTextOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  StopOutlined,
  UsergroupAddOutlined,
  ThunderboltOutlined,
  CloseCircleOutlined
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';

export interface DashboardStats {
  totalTasks?: number;
  runningTasks?: number;
  completionRate?: number;
  failedTasks?: number;
  
  totalAccounts?: number;
  onlineAccounts?: number;
  cooldownAccounts?: number;
  todaySent?: number;
  todayFailed?: number;
}

interface StatsPanelProps {
  type: 'task' | 'account';
  stats?: DashboardStats;
  loading?: boolean;
  error?: string | null;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ type, stats, loading, error }) => {
  const { t } = useTranslation();

  // Show Skeleton if loading
  if (loading) {
    return (
        <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
            {[1, 2, 3, 4].map(i => (
                <Col key={i} span={type === 'account' ? (i > 3 ? 6 : 4) : 6}>
                    <Card bordered={false} bodyStyle={{ padding: 12 }}>
                        <Skeleton active paragraph={{ rows: 1 }} />
                    </Card>
                </Col>
            ))}
        </Row>
    );
  }

  // Show Error Alert but keep rendering with 0 values
  const displayError = error ? (
    <Alert 
        message="Failed to load statistics" 
        description={error} 
        type="error" 
        showIcon 
        style={{ marginBottom: 12 }} 
        closable
    />
  ) : null;

  const safeStats = stats || {
      totalTasks: 0, runningTasks: 0, completionRate: 0, failedTasks: 0,
      totalAccounts: 0, onlineAccounts: 0, cooldownAccounts: 0, todaySent: 0, todayFailed: 0
  };

  if (type === 'task') {
    return (
      <>
        {displayError}
        <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
            <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} bodyStyle={{ padding: 12 }}>
                <Statistic
                title={t('dashboard.total_tasks')}
                value={safeStats.totalTasks}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff' }}
                />
            </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} bodyStyle={{ padding: 12 }}>
                <Statistic
                title={t('dashboard.in_progress')}
                value={safeStats.runningTasks}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#faad14' }}
                />
            </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} bodyStyle={{ padding: 12 }}>
                <Statistic
                title={t('dashboard.completion_rate')}
                value={safeStats.completionRate}
                suffix="%"
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
                />
            </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} bodyStyle={{ padding: 12 }}>
                <Statistic
                title={t('dashboard.failed_tasks')}
                value={safeStats.failedTasks}
                prefix={<StopOutlined />}
                valueStyle={{ color: '#ff4d4f' }}
                />
            </Card>
            </Col>
        </Row>
      </>
    );
  }

  if (type === 'account') {
    return (
      <>
        {displayError}
        <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
            <Col flex="1">
                <Card bordered={false} bodyStyle={{ padding: 12 }}>
                    <Statistic title={t('stats.total_accounts')} value={safeStats.totalAccounts ?? 0} prefix={<UsergroupAddOutlined />} />
                </Card>
            </Col>
            <Col flex="1">
                <Card bordered={false} bodyStyle={{ padding: 12 }}>
                    <Statistic title={t('stats.online')} value={safeStats.onlineAccounts ?? 0} valueStyle={{ color: '#52c41a' }} prefix={<CheckCircleOutlined />} />
                </Card>
            </Col>
            <Col flex="1">
                <Card bordered={false} bodyStyle={{ padding: 12 }}>
                    <Statistic title={t('stats.cooldown')} value={safeStats.cooldownAccounts ?? 0} valueStyle={{ color: '#faad14' }} prefix={<ClockCircleOutlined />} />
                </Card>
            </Col>
            <Col flex="1">
                <Card bordered={false} bodyStyle={{ padding: 12 }}>
                    <Statistic title={t('stats.today_sent')} value={safeStats.todaySent ?? 0} prefix={<ThunderboltOutlined />} />
                </Card>
            </Col>
            <Col flex="1">
                <Card bordered={false} bodyStyle={{ padding: 12 }}>
                    <Statistic title={t('stats.today_failed')} value={safeStats.todayFailed ?? 0} valueStyle={{ color: '#ff4d4f' }} prefix={<CloseCircleOutlined />} />
                </Card>
            </Col>
        </Row>
      </>
    );
  }

  return null;
};

export default StatsPanel;
