import React, { useEffect, useState } from 'react';
import { 
  Table, Tag, Button, Space, message, Card, Typography, Input, 
  Select, Modal, Upload, Divider, Tabs, Progress, Form, InputNumber, 
  Badge, Drawer, Switch, Row, Col, Statistic, List, Avatar, Descriptions, theme 
} from 'antd';
import { 
  ReloadOutlined, SearchOutlined, UploadOutlined, DownloadOutlined, 
  UsergroupAddOutlined, ThunderboltOutlined, EditOutlined, 
  CheckCircleOutlined, CloseCircleOutlined, ClockCircleOutlined, 
  StopOutlined, GlobalOutlined, PictureOutlined, MessageOutlined, 
  MobileOutlined, SwapOutlined, CodeOutlined, FileTextOutlined
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import api from '../api';

import ImportWizard from '../components/AccountImport/Wizard';

import StatsPanel, { DashboardStats } from '../components/Dashboard/StatsPanel';
import StatusTag from '../components/Common/StatusTag';
import { AccountStatus } from '../types/status-enums';

const { Text, Title, Paragraph } = Typography;
const { useToken } = theme;

const AccountManager: React.FC = () => {
  const { t } = useTranslation();
  const { token } = useToken();
  const [activeTab, setActiveTab] = useState('accounts');

  // --- Stats State ---
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>();
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);

  // --- Accounts Tab State ---
  const [accounts, setAccounts] = useState<any[]>([]);
  const [accLoading, setAccLoading] = useState(false);
  const [accPagination, setAccPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [searchText, setSearchText] = useState('');

  // --- Drawer State for Account Config ---
  const [selectedAccount, setSelectedAccount] = useState<any>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // --- Sub-accounts Tab State ---
  const [subAccounts, setSubAccounts] = useState<any[]>([]);
  const [subLoading, setSubLoading] = useState(false);
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [subForm] = Form.useForm();

  // --- Import State ---
  const [isImportWizardOpen, setIsImportWizardOpen] = useState(false);

  // --- Distribution State ---
  const [isDistributeModalOpen, setIsDistributeModalOpen] = useState(false);
  const [distributeJob, setDistributeJob] = useState<any>(null);
  const [perSubAccount, setPerSubAccount] = useState(10);

  useEffect(() => {
    fetchStats();
    if (activeTab === 'accounts') fetchAccounts();
    else if (activeTab === 'subaccounts') fetchSubAccounts();
  }, [activeTab, accPagination.current, searchText]);

  const fetchStats = async () => {
      setStatsError(null);
      try {
          const res: any = await api.get('/dashboard/stats');
          setDashboardStats(res.account);
      } catch (e: any) {
          console.error(e);
          setStatsError(e.message || 'Failed to load stats');
      } finally {
          setStatsLoading(false);
      }
  };


  // Polling for jobs
  useEffect(() => {
    let interval: any;
    if (distributeJob && distributeJob.status !== 'COMPLETED' && distributeJob.status !== 'FAILED') {
        interval = setInterval(() => checkJobStatus(distributeJob.id, setDistributeJob), 1000);
    }
    return () => clearInterval(interval);
  }, [distributeJob]);


  const checkJobStatus = async (jobId: string, setter: any) => {
      try {
          const res: any = await api.get(`/jobs/${jobId}`);
          setter(res);
      } catch (e) {
          console.error(e);
      }
  };

  const fetchAccounts = async () => {
    setAccLoading(true);
    try {
      const res: any = await api.get('/accounts', {
        params: { page: accPagination.current, limit: accPagination.pageSize, search: searchText }
      });
      setAccounts(res.items);
      setAccPagination({ ...accPagination, total: res.total });
    } catch (err) {
      message.error('Failed to load accounts');
    } finally {
      setAccLoading(false);
    }
  };

  const fetchSubAccounts = async () => {
      setSubLoading(true);
      try {
          const res: any = await api.get('/subaccounts');
          setSubAccounts(res);
      } catch (e) {
          message.error('Failed to load sub-accounts');
      } finally {
          setSubLoading(false);
      }
  };

  const handleCreateSubAccount = async (values: any) => {
      try {
          const { name_prefix, password_prefix, count, quota_limit } = values;
          
          try {
              const res: any = await api.post('/subaccounts/batch', {
                  baseName: name_prefix,
                  password: password_prefix,
                  count: Number(count || 1),
                  quota_limit: quota_limit || 10
              });
              
              message.success(`Successfully created ${res.created} sub-accounts`);
              setIsSubModalOpen(false);
              subForm.resetFields();
              fetchSubAccounts();
          } catch (err: any) {
              console.error('Batch create error:', err);
              if (err.response && err.response.status === 409) {
                  message.error(err.response.data.error || 'Usernames conflict');
              } else {
                  message.error(err.response?.data?.error || 'Failed to create sub-accounts');
              }
          }
      } catch (e) {
          message.error('An unexpected error occurred');
          console.error(e);
      }
  };
  
  const handleDistribute = async () => {
      try {
          const res: any = await api.post('/distribution/auto', { per_sub_account: perSubAccount });
          setDistributeJob({ id: res.jobId, status: 'PENDING', progress: 0 });
          message.success('Distribution job started');
      } catch (e) {
          message.error('Distribution failed to start');
      }
  };

  const handleEdit = (record: any) => {
    setSelectedAccount(record);
    setIsDrawerOpen(true);
  };


  // --- Render Helpers ---

  const renderCooldown = (record: any) => {
    // Logic for cooldown display based on real status
    const isCool = record.status === 'Cooldown'; 
    if (isCool) {
      return (
        <Space>
          <Badge status="error" />
          <Text type="danger">Cooling Down</Text>
        </Space>
      );
    }
    return (
      <Space>
        <Badge status="success" />
        <Text type="secondary">Ready</Text>
      </Space>
    );
  };

  const accountColumns = [
    { 
      title: t('accounts.resource_id'), 
      dataIndex: 'phone', 
      width: 180,
      render: (text: string, record: any) => (
        <Space direction="vertical" size={0}>
          <Text strong>{text}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>ID: {record.id}</Text>
        </Space>
      ) 
    },
    { 
      title: t('accounts.status'), 
      dataIndex: 'status', 
      width: 120,
      render: (status: string) => <StatusTag status={status} type="account" /> 
    },
    { 
      title: 'Cooldown', 
      key: 'cooldown', 
      width: 150,
      render: (_: any, record: any) => renderCooldown(record) 
    },
    { 
      title: 'Daily Sent', 
      key: 'daily', 
      width: 200,
      render: () => {
        const sent = Math.floor(Math.random() * 50);
        const limit = 50;
        const percent = Math.floor((sent / limit) * 100);
        return (
            <div style={{ width: 160 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text style={{ fontSize: 12 }}>{sent}/{limit}</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>{percent}%</Text>
                </div>
                <Progress percent={percent} showInfo={false} size="small" strokeColor={token.colorPrimary} />
            </div>
        );
      }
    },
    { 
      title: 'Total Sent', 
      key: 'total', 
      width: 120,
      render: () => <Text>{Math.floor(Math.random() * 5000)}</Text> 
    },
    {
      title: t('common.action'),
      key: 'action',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, record: any) => (
        <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
          Edit
        </Button>
      ),
    },
  ];

  const handleReplenish = async (subAccount: any) => {
      try {
          message.loading({ content: 'Checking account status...', key: 'replenish' });
          // 1. Get assigned accounts to find dead ones
          const res: any = await api.get(`/subaccounts/${subAccount.id}/accounts?limit=100`);
          const deadAccounts = res.items.filter((a: any) => a.status === 'Dead' || a.status === 'Banned');
          
          if (deadAccounts.length === 0) {
              message.info({ content: 'No dead accounts found to replace.', key: 'replenish' });
              return;
          }

          const deadIds = deadAccounts.map((a: any) => a.id);
          
          // 2. Call Replenish
          await api.post('/distribution/replenish', {
              subAccountId: subAccount.id,
              taskId: 0, // Generic
              deadAccountIds: deadIds
          });
          message.success({ content: `Replenished ${deadIds.length} accounts.`, key: 'replenish' });
          fetchSubAccounts();
      } catch (e) {
          console.error(e);
          message.error({ content: 'Replenishment failed', key: 'replenish' });
      }
  };

  const subAccountColumns = [
      { title: t('accounts.name'), dataIndex: 'name', key: 'name', render: (text: string) => <Text strong>{text}</Text> },
      { title: t('accounts.parent'), dataIndex: 'parent_username', key: 'parent' },
      { title: t('accounts.status'), dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s==='ACTIVE'?'green':'red'}>{s}</Tag> },
      { title: t('accounts.quota'), dataIndex: 'quota_limit', key: 'quota' },
      { title: t('accounts.assigned'), dataIndex: 'assigned_count', key: 'assigned', render: (c: number, r: any) => (
          <Progress percent={Math.min(100, Math.round((c / r.quota_limit) * 100))} format={() => `${c}/${r.quota_limit}`} size="small" />
      )},
      { title: t('accounts.created'), dataIndex: 'created_at', key: 'created', render: (t: string) => new Date(t).toLocaleDateString() },
      {
          title: t('common.action'),
          key: 'action',
          render: (_: any, record: any) => (
              <Space>
                  <Button size="small" onClick={() => {
                      // Open details/edit
                  }}>Edit</Button>
                  <Button size="small" danger onClick={() => handleReplenish(record)}>Replenish</Button>
              </Space>
          )
      }
  ];

  return (
    <div style={{ maxWidth: '100%', margin: '0 auto', padding: 12 }}>
        
        {/* Stats Panel */}
        <StatsPanel type="account" stats={dashboardStats} loading={statsLoading} error={statsError} />

        {/* Tabs */}
        <Card style={{ marginTop: 12 }} bodyStyle={{ padding: '0 12px 12px 12px' }}>
            <Tabs activeKey={activeTab} onChange={setActiveTab} items={[
                {
                    key: 'accounts',
                    label: t('accounts.resource_inventory'),
                    children: (
                        <>
                            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                    <Input 
                                        placeholder={t('common.search') + " ID..."} 
                                        prefix={<SearchOutlined />} 
                                        value={searchText}
                                        onChange={e => setSearchText(e.target.value)}
                                        style={{ width: 240 }}
                                    />
                                    <Select defaultValue="all" style={{ width: 120 }} options={[
                                        { value: 'all', label: 'All Status' },
                                        { value: 'ready', label: 'Ready' },
                                        { value: 'cooldown', label: 'Cooldown' },
                                        { value: 'banned', label: 'Banned' },
                                    ]} />
                                </div>
                                <Space>
                                    <Button icon={<UploadOutlined />} onClick={() => setIsImportWizardOpen(true)}>{t('accounts.import_csv')}</Button>
                                    <Button icon={<DownloadOutlined />}>{t('accounts.export')}</Button>
                                    <Button type="primary" icon={<ReloadOutlined />} onClick={() => fetchAccounts()}>{t('accounts.refresh')}</Button>
                                </Space>
                            </div>
                            <Table
                                columns={accountColumns}
                                dataSource={accounts}
                                rowKey="id"
                                loading={accLoading}
                                pagination={accPagination}
                                scroll={{ x: 1000 }}
                            />
                        </>
                    )
                },
                {
                    key: 'subaccounts',
                    label: t('accounts.sub_account_management'),
                    children: (
                        <>
                            <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Title level={5} style={{ margin: 0 }}>{t('accounts.team_distribution')}</Title>
                                <Space>
                                    <Button icon={<UsergroupAddOutlined />} onClick={() => setIsSubModalOpen(true)}>{t('accounts.create_sub_account')}</Button>
                                    <Button icon={<ThunderboltOutlined />} type="primary" onClick={() => setIsDistributeModalOpen(true)}>{t('accounts.auto_distribute')}</Button>
                                    <Button icon={<ReloadOutlined />} onClick={() => fetchSubAccounts()}>{t('accounts.refresh')}</Button>
                                </Space>
                            </div>
                            <Table
                                columns={subAccountColumns}
                                dataSource={subAccounts}
                                rowKey="id"
                                loading={subLoading}
                            />
                        </>
                    )
                }
            ]} />
        </Card>

        {/* Configuration Drawer */}
        <Drawer
            title={
                <Space>
                    <Avatar style={{ backgroundColor: token.colorPrimary }}>{selectedAccount?.id?.toString().slice(-2) || 'ID'}</Avatar>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <Text strong style={{ fontSize: 16 }}>Account {selectedAccount?.phone}</Text>
                        <Text type="secondary" style={{ fontSize: 12 }}>ID: {selectedAccount?.id}</Text>
                    </div>
                    {selectedAccount && <StatusTag status={selectedAccount.status} type="account" />}
                </Space>
            }
            placement="right"
            onClose={() => setIsDrawerOpen(false)}
            open={isDrawerOpen}
            width={480}
            footer={
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <Button onClick={() => setIsDrawerOpen(false)}>Cancel</Button>
                    <Button type="primary" onClick={() => { message.success('Configuration saved'); setIsDrawerOpen(false); }}>Save Changes</Button>
                </div>
            }
        >
            {selectedAccount && (
                <>
                    <Title level={5}>Feature Switches</Title>
                    <List
                        itemLayout="horizontal"
                        dataSource={[
                            { title: 'Disable Account', desc: 'Temporarily stop all activities', icon: <StopOutlined />, active: false, danger: true },
                            { title: 'Auto Switch', desc: 'Automatically switch proxy/device if blocked', icon: <SwapOutlined />, active: true },
                            { title: 'Enable Translation', desc: 'Translate incoming messages automatically', icon: <GlobalOutlined />, active: true },
                            { title: 'Broadcast Script', desc: 'Use predefined scripts for mass messaging', icon: <MessageOutlined />, active: true },
                            { title: 'Send Images', desc: 'Allow sending image attachments', icon: <PictureOutlined />, active: false },
                            { title: 'Send Phone Contact', desc: 'Share contact cards in messages', icon: <MobileOutlined />, active: false },
                            { title: 'Text to Image', desc: 'Convert text messages to images to bypass filters', icon: <FileTextOutlined />, active: false },
                        ]}
                        renderItem={item => (
                            <List.Item actions={[<Switch defaultChecked={item.active} />]}>
                                <List.Item.Meta
                                    avatar={<Avatar icon={item.icon} style={{ backgroundColor: item.danger ? token.colorErrorBg : token.colorBgContainer, color: item.danger ? token.colorError : token.colorText }} />}
                                    title={<Text delete={item.danger && item.active}>{item.title}</Text>}
                                    description={item.desc}
                                />
                            </List.Item>
                        )}
                    />

                    <Divider />

                    <Title level={5}>Technical Details</Title>
                    <Descriptions column={1} size="small" bordered>
                        <Descriptions.Item label="System Type">{selectedAccount.system_type || 'Unknown'}</Descriptions.Item>
                        <Descriptions.Item label="Last Active">{selectedAccount.last_used_at ? new Date(selectedAccount.last_used_at).toLocaleString() : 'Never'}</Descriptions.Item>
                        <Descriptions.Item label="Proxy IP">{selectedAccount.proxy_url || 'N/A'}</Descriptions.Item>
                    </Descriptions>
                    
                    <div style={{ marginTop: 16 }}>
                        <Space style={{ marginBottom: 8 }}>
                            <CodeOutlined /> <Text strong>Raw JSON Data</Text>
                        </Space>
                        <Input.TextArea 
                            value={JSON.stringify(selectedAccount, null, 2)} 
                            rows={6} 
                            readOnly 
                            style={{ fontFamily: 'monospace', fontSize: 12, backgroundColor: token.colorFillAlter }} 
                        />
                    </div>
                </>
            )}
        </Drawer>

        {/* Import Wizard */}
        <ImportWizard 
            open={isImportWizardOpen} 
            onClose={() => setIsImportWizardOpen(false)} 
            onSuccess={() => { fetchAccounts(); }} 
        />

        {/* Create Sub-account Modal */}
        <Modal
            title={t('accounts.create_sub_account_title')}
            open={isSubModalOpen}
            onCancel={() => setIsSubModalOpen(false)}
            onOk={() => subForm.submit()}
        >
            <Form form={subForm} layout="vertical" onFinish={handleCreateSubAccount}>
                <Form.Item name="name_prefix" label={t('accounts.account_name_prefix')} rules={[{ required: true }]}>
                    <Input placeholder="e.g. team" />
                </Form.Item>
                <Form.Item name="password_prefix" label={t('accounts.password_prefix')} rules={[{ required: true }]}>
                    <Input placeholder="e.g. pwd" />
                </Form.Item>
                <Form.Item name="count" label={t('accounts.create_count')} rules={[{ required: true }]} initialValue={1}>
                    <InputNumber min={1} max={100} style={{ width: '100%' }} />
                </Form.Item>
                <Form.Item name="quota_limit" label={t('accounts.account_quota')} initialValue={10}>
                    <InputNumber min={1} style={{ width: '100%' }} />
                </Form.Item>
            </Form>
        </Modal>

        {/* Distribution Modal */}
        <Modal
            title={t('accounts.auto_distribute_title')}
            open={isDistributeModalOpen}
            onCancel={() => { setIsDistributeModalOpen(false); setDistributeJob(null); }}
            footer={null}
        >
             {!distributeJob ? (
                 <div style={{ padding: 16 }}>
                     <p>{t('accounts.auto_distribute_desc')}</p>
                     <div style={{ marginBottom: 16 }}>
                        <Text strong>{t('accounts.default_quota')} </Text>
                        <InputNumber value={perSubAccount} onChange={(v) => setPerSubAccount(v || 10)} />
                     </div>
                     <Button type="primary" block onClick={handleDistribute}>{t('accounts.start_distribution')}</Button>
                 </div>
             ) : (
                <div style={{ textAlign: 'center', padding: 24 }}>
                    <Title level={5}>{distributeJob.status}</Title>
                    <Progress percent={distributeJob.progress} status={distributeJob.status === 'FAILED' ? 'exception' : 'active'} />
                    <p>{distributeJob.details || 'Distributing...'}</p>
                    {distributeJob.status === 'COMPLETED' && <Button onClick={() => { setIsDistributeModalOpen(false); setDistributeJob(null); fetchSubAccounts(); }}>{t('common.done') || 'Done'}</Button>}
                </div>
             )}
        </Modal>
    </div>
  );
};

export default AccountManager;
