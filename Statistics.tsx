import React, { useEffect, useState } from 'react';
import { Card, Col, Row, Statistic, Progress, Empty, List, Typography } from 'antd';
import { Pie, Column } from '@ant-design/charts';
import api from '../api';

const { Title } = Typography;

const Statistics: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const data = await api.get('/metrics');
        setMetrics(data);
      } catch (err) {
        console.error('Failed to fetch statistics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (!metrics) return <Empty description="暂无数据" />;

  const taskData = [
    { type: 'Pending', value: metrics.tasks?.Pending || 0 },
    { type: 'Sent', value: metrics.tasks?.Sent || 0 },
    { type: 'Failed', value: metrics.tasks?.Failed || 0 },
    { type: 'Retry', value: metrics.tasks?.Retry || 0 },
  ];

  const accountData = [
    { type: 'Ready', value: metrics.accounts?.Ready || 0 },
    { type: 'Dead', value: metrics.accounts?.Dead || 0 },
    { type: 'Limited', value: metrics.accounts?.Limited || 0 },
  ];

  const pieConfig = {
    appendPadding: 10,
    data: taskData,
    angleField: 'value',
    colorField: 'type',
    radius: 0.8,
    label: {
      type: 'outer',
      content: '{name} {percentage}',
    },
    interactions: [{ type: 'pie-legend-active' }, { type: 'element-active' }],
  };

  const columnConfig = {
    data: accountData,
    xField: 'type',
    yField: 'value',
    label: {
      position: 'middle',
      style: {
        fill: '#FFFFFF',
        opacity: 0.6,
      },
    },
    xAxis: {
      label: {
        autoHide: true,
        autoRotate: false,
      },
    },
    meta: {
      type: { alias: '状态' },
      value: { alias: '数量' },
    },
  };

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card title="任务状态分布" bordered={false}>
            <Pie {...pieConfig} height={300} />
          </Card>
        </Col>
        <Col span={24}>
          <Card title="账号健康状态" bordered={false}>
            <Column {...columnConfig} height={300} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Statistics;
