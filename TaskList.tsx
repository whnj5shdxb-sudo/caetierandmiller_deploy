import React, { useEffect, useState } from 'react';
import { Table, Tag, Button, Space, message, Card, Typography, Tooltip, Input, Select, Popconfirm, Badge, Progress } from 'antd';
import { ReloadOutlined, SearchOutlined, PauseCircleOutlined, PlayCircleOutlined, SyncOutlined, DeleteOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import api from '../api';

const { Text, Title } = Typography;
const { Option } = Select;

const TaskList: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [stats, setStats] = useState({ sent: 0, failed: 0, pending: 0, total: 0 });

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Auto refresh
    return () => clearInterval(interval);
  }, [pagination.current, statusFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/tasks', {
        params: {
          page: pagination.current,
          limit: pagination.pageSize,
          status: statusFilter
        }
      });
      setData(res.items);
      setPagination({ ...pagination, total: res.total });
      
      // Calculate simple stats from current page or fetch separate stats endpoint
      const s = { sent: 0, failed: 0, pending: 0, total: res.total };
      res.items.forEach((i: any) => {
          if (i.status === 'Sent') s.sent++;
          else if (i.status === 'Failed') s.failed++;
          else s.pending++;
      });
      setStats(s);
    } catch (err) {
      message.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleRetryAll = async () => {
    try {
        await api.post('/tasks/retry-all');
        message.success('Retrying all failed tasks');
        fetchData();
    } catch (e) {
        message.error('Operation failed');
    }
  };

  const columns = [
    {
      title: 'Target',
      dataIndex: 'target_phone',
      render: (text: string) => <Text copyable>{text}</Text>,
    },
    {
      title: 'Content',
      dataIndex: 'content',
      ellipsis: true,
      width: '40%'
    },
    {
      title: 'Status',
      dataIndex: 'status',
      width: 120,
      render: (status: string) => {
        let color = 'default';
        let icon = <ClockCircleOutlined />;
        if (status === 'Sent') { color = 'success'; icon = <CheckCircleOutlined />; }
        if (status === 'Failed') { color = 'error'; icon = <CloseCircleOutlined />; }
        if (status === 'Pending') { color = 'processing'; icon = <SyncOutlined spin />; }
        return <Tag icon={icon} color={color} style={{ borderRadius: 12 }}>{status}</Tag>;
      }
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      render: (text: string) => <Text type="secondary" style={{ fontSize: 12 }}>{new Date(text).toLocaleString()}</Text>
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="small">
          {record.status === 'Failed' && (
            <Tooltip title="Retry">
               <Button type="text" icon={<SyncOutlined />} onClick={() => {/* Individual retry logic */}} />
            </Tooltip>
          )}
          <Popconfirm title="Delete?" onConfirm={() => {/* Delete logic */}}>
             <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ marginBottom: 24, display: 'flex', gap: 24 }}>
            <Card style={{ flex: 1, borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <Progress type="circle" percent={Math.round((stats.sent / (stats.total || 1)) * 100)} width={60} strokeColor="#0052D9" />
                    <div>
                        <div style={{ fontSize: 24, fontWeight: 700 }}>{stats.total}</div>
                        <div style={{ color: '#999' }}>Total Tasks</div>
                    </div>
                </div>
            </Card>
            <Card style={{ flex: 1, borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#0052D9' }}>{stats.sent}</div>
                <div style={{ color: '#999' }}>Delivered Successfully</div>
            </Card>
            <Card style={{ flex: 1, borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#ff4d4f' }}>{stats.failed}</div>
                <div style={{ color: '#999' }}>Failed Delivery</div>
            </Card>
        </div>

        <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Title level={4} style={{ margin: 0 }}>Outreach History</Title>
                <Space>
                    <Select
                        defaultValue="All"
                        style={{ width: 120 }}
                        onChange={setStatusFilter}
                        allowClear
                    >
                        <Option value="Pending">Pending</Option>
                        <Option value="Sent">Sent</Option>
                        <Option value="Failed">Failed</Option>
                    </Select>
                    <Button icon={<ReloadOutlined />} onClick={() => fetchData()}>Refresh</Button>
                    <Button danger icon={<SyncOutlined />} onClick={handleRetryAll}>Retry Failed</Button>
                </Space>
            </div>
            
            <Table
                columns={columns}
                dataSource={data}
                rowKey="id"
                loading={loading}
                pagination={pagination}
            />
        </Card>
    </div>
  );
};

import { ClockCircleOutlined } from '@ant-design/icons';
export default TaskList;
