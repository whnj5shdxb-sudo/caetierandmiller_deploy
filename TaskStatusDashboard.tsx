
/*******************************************************************
 *  src/pages/TaskStatusDashboard.tsx
 *
 *  重构版本：
 *  1. 顶部：任务状态统计卡片 (Dashboard Stats)
 *  2. 底部：最近任务时间轴 (Timeline)
 *  (原 TN 账户导入工具已迁移至 AccountManager)
 *******************************************************************/

import React, { useState, useEffect } from 'react';
import { Card, Typography, Timeline, message } from 'antd';
import { useTranslation } from 'react-i18next';
import api from '../api';
import StatsPanel, { DashboardStats } from '../components/Dashboard/StatsPanel';

const { Title } = Typography;

const TaskStatusDashboard: React.FC = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState<DashboardStats>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
        const res: any = await api.get('/dashboard/stats');
        setStats(res.task);
        setLoading(false);
    } catch (e) {
        console.error(e);
        // message.error('Failed to load stats'); // Optional: Don't spam errors on poll
        setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24, minHeight: '100vh', background: '#f0f2f5' }}>
      
      {/* 1️⃣ Top Section: Task Statistics */}
      <Title level={2} style={{ marginBottom: 24 }}>{t('menu.status')}</Title>
      
      <StatsPanel type="task" stats={stats} loading={loading} />

      {/* 2️⃣ Bottom Section: Recent Activity Timeline */}
      <Card title={t('dashboard.recent_activity')}>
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

export default TaskStatusDashboard;
