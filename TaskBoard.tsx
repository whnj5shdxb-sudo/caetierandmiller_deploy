import React, { useEffect, useState } from 'react';
import { Tag, Button, Typography, Modal, message, Table, Space, Tooltip } from 'antd';
import { io } from 'socket.io-client';
import { useTranslation } from 'react-i18next';
import { PlusOutlined, ReloadOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import api from '../api';
import WorkTaskCreateModal from '../components/WorkTaskCreateModal';

const { Text } = Typography;
// Use relative path for socket.io connection to support custom domains and dev proxy
const socket = io('/'); 

interface Task {
  id: number;
  title: string;
  min_interval?: number;
  max_interval?: number;
  tn_account_ids?: number[]; // Assuming array
  tn_account_id?: number; // Legacy
  status: string;
  created_at: string;
  // Stats
  total_count?: number;
  sent_count?: number;
  failed_count?: number;
}

const TaskBoard: React.FC = () => {
  const { t } = useTranslation();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Cache accounts for display mapping
  const [accountsMap, setAccountsMap] = useState<Record<number, string>>({});

  const fetchAccounts = async () => {
    try {
        const res: any = await api.get('/accounts?limit=1000');
        const map: Record<number, string> = {};
        if (res.items) {
            res.items.forEach((acc: any) => {
                map[acc.id] = acc.phone;
            });
        }
        setAccountsMap(map);
    } catch (e) {}
  };

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/work-tasks');
      // Sort by created_at desc
      const sorted = (res || []).sort((a: Task, b: Task) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setTasks(sorted);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
    fetchTasks();
    
    socket.on('task_updated', () => {
      fetchTasks();
    });

    const reloadHandler = () => fetchTasks();
    window.addEventListener('reload-tasks', reloadHandler);

    const openModalHandler = () => setIsCreateModalOpen(true);
    window.addEventListener('open-work-task-modal', openModalHandler);

    return () => {
      socket.off('task_updated');
      window.removeEventListener('reload-tasks', reloadHandler);
      window.removeEventListener('open-work-task-modal', openModalHandler);
    };
  }, []);

  const handleDelete = async (id: number) => {
    Modal.confirm({
        title: t('common.delete'),
        content: t('common.confirm'),
        onOk: async () => {
            try {
                await api.delete(`/work-tasks/${id}`);
                message.success(t('common.success'));
                fetchTasks();
            } catch (e) {
                message.error(t('common.failed'));
            }
        }
    });
  };

  const columns = [
    {
      title: t('tasks.field_title'), // Added Name column for usability
      dataIndex: 'title',
      key: 'title',
      width: 150,
      ellipsis: true,
    },
    {
      title: t('tasks.column_interval'),
      key: 'interval',
      width: 120,
      render: (_: any, record: Task) => (
        <span>{record.min_interval || 0} - {record.max_interval || 0} (s)</span>
      )
    },
    {
      title: t('tasks.column_tn_account'),
      key: 'account',
      width: 200,
      render: (_: any, record: Task) => {
        if (record.tn_account_ids && record.tn_account_ids.length > 0) {
            if (record.tn_account_ids.length === 1) {
                return accountsMap[record.tn_account_ids[0]] || record.tn_account_ids[0];
            }
            return `${record.tn_account_ids.length} Accounts`;
        }
        if (record.tn_account_id) {
            return accountsMap[record.tn_account_id] || record.tn_account_id;
        }
        return '-';
      }
    },
    {
        title: t('tasks.column_status'),
        dataIndex: 'status',
        key: 'status',
        width: 120,
        render: (status: string) => {
            let color = 'default';
            let label = status;
            switch(status) {
                case 'pending': color = 'orange'; label = t('dashboard.status.pending'); break;
                case 'in_progress':
                case 'sending': color = 'blue'; label = t('dashboard.status.sending'); break;
                case 'completed': color = 'green'; label = t('dashboard.status.completed'); break;
                case 'failed': color = 'red'; label = t('dashboard.status.failed'); break;
            }
            return <Tag color={color}>{label}</Tag>;
        }
    },
    {
        title: t('tasks.column_stats'),
        key: 'stats',
        width: 150,
        render: (_: any, record: Task) => (
            <span>
                <span style={{ color: 'green' }}>{record.sent_count || 0}</span> / 
                <span style={{ color: 'red' }}> {record.failed_count || 0}</span> / 
                <span> {record.total_count || 0}</span>
            </span>
        )
    },
    {
        title: t('tasks.column_created'),
        dataIndex: 'created_at',
        key: 'created_at',
        width: 180,
        render: (text: string) => new Date(text).toLocaleString()
    },
    {
        title: t('tasks.column_action'),
        key: 'action',
        width: 100,
        fixed: 'right' as const,
        render: (_: any, record: Task) => (
            <Space>
                <Button 
                    type="text" 
                    danger 
                    icon={<DeleteOutlined />} 
                    onClick={() => handleDelete(record.id)} 
                />
            </Space>
        )
    }
  ];

  return (
    <div style={{ padding: 24, height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Table */}
        <div style={{ flex: 1, background: '#fff', padding: 0, borderRadius: 8 }}>
            <Table
                columns={columns}
                dataSource={tasks}
                rowKey="id"
                loading={loading}
                pagination={{ pageSize: 10 }}
                locale={{ emptyText: (
                    <div style={{ padding: 40, textAlign: 'center' }}>
                        <div style={{ fontSize: 40, color: '#ddd', marginBottom: 10 }}>🚫</div>
                        <Text type="secondary">{t('tasks.no_data')}</Text>
                        <br/>
                        <Text type="secondary" style={{ fontSize: 12 }}>{t('tasks.no_data_desc')}</Text>
                    </div>
                )}}
            />
        </div>

      <WorkTaskCreateModal 
        open={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        onSuccess={fetchTasks}
      />
    </div>
  );
};

export default TaskBoard;
