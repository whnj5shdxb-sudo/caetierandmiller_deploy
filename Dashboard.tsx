import React, { useState, useEffect } from 'react';
import { Card, Typography, Timeline, Row, Col, Statistic, Alert } from 'antd';
import { useTranslation } from 'react-i18next';
import api from '../api';
import StatsPanel, { DashboardStats } from '../components/Dashboard/StatsPanel';

const { Title } = Typography;

const Dashboard: React.FC = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState<DashboardStats>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
        const res: any = await api.get('/dashboard/stats');
        setStats(res.task);
        setError(null);
    } catch (e) {
        console.error(e);
        // Don't set loading to false immediately if we want to show error state?
        // Actually StatsPanel handles error prop.
        setError('Failed to load stats');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div style={{ padding: 12, minHeight: '100vh' }}>
      
      {/* 1️⃣ Top Section: Task Statistics */}
      <Title level={2} style={{ marginBottom: 12, fontSize: '20px' }}>{t('menu.dashboard')}</Title>
      
      <StatsPanel type="task" stats={stats} loading={loading} error={error} />

      {/* 2️⃣ Bottom Section: Recent Activity Timeline */}
      <Card title={t('dashboard.recent_activity')} bordered={false} bodyStyle={{ padding: 12 }}>
        <Timeline
          items={[
            {
              children: 'Task #1234 created 2 hours ago',
              color: 'green',
            },
            {
              children: 'Task #1233 failed due to network error',
              color: 'red',
            },
            {
              children: 'Imported 50 TN accounts successfully',
              color: 'blue',
            },
            {
              children: 'System maintenance scheduled',
              color: 'gray',
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default Dashboard;
