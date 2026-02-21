import React, { useState, useEffect, useRef } from 'react';
import { Layout, List, Avatar, Input, Button, Typography, Badge, Empty, Spin, message, Card, Tag, Tooltip, Select, Dropdown, Menu, Upload, Space, Tabs } from 'antd';
import { UserOutlined, SendOutlined, ReloadOutlined, ThunderboltOutlined, PlusOutlined, MoreOutlined, FilterOutlined, PaperClipOutlined, SwapOutlined, StopOutlined, CheckCircleOutlined } from '@ant-design/icons';
import api from '../api';

const { Sider, Content } = Layout;
const { Text, Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const QUICK_REPLIES = [
  '您好，请问有什么可以帮您？',
  '我们的服务价格是根据您的具体需求定制的。',
  '收到，我们已将您从列表中移除，打扰了。',
  '我现在有点忙，稍后联系您。'
];

const Chat: React.FC = () => {
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConv, setSelectedConv] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Filter states
  const [subAccounts, setSubAccounts] = useState<any[]>([]);
  const [selectedSubAccount, setSelectedSubAccount] = useState<number | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    fetchSubAccounts();
    fetchConversations();
    const interval = setInterval(fetchConversations, 10000);
    return () => clearInterval(interval);
  }, [selectedSubAccount, statusFilter]);

  useEffect(() => {
    if (selectedConv) {
      fetchMessages(selectedConv);
      // Mark as read
      api.post(`/conversations/${selectedConv.tn_account_id}/${selectedConv.customer_phone}/read`)
         .then(() => fetchConversations())
         .catch(console.error);

      const interval = setInterval(() => fetchMessages(selectedConv, true), 5000);
      return () => clearInterval(interval);
    }
  }, [selectedConv]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchSubAccounts = async () => {
      try {
          const res: any = await api.get('/subaccounts');
          setSubAccounts(res);
      } catch (e) {}
  };

  const fetchConversations = async () => {
    try {
      const res: any = await api.get('/conversations', {
          params: { subAccountId: selectedSubAccount, status: statusFilter === 'all' ? undefined : statusFilter }
      });
      setConversations(res.items);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMessages = async (conv: any, silent = false) => {
    if (!silent) setLoading(true);
    try {
      // Use existing endpoint logic but map to session context if needed
      const res: any = await api.get(`/conversations/${conv.tn_account_id}/${conv.customer_phone}/messages`);
      setMessages(res.items);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;
    try {
      await api.post('/messages', {
        targets: [selectedConv.customer_phone],
        content: inputText,
        accountId: selectedConv.tn_account_id
      });
      setInputText('');
      setTimeout(() => fetchMessages(selectedConv, true), 500);
    } catch (err) {
      message.error('Send failed');
    }
  };

  const handleFileUpload = async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      try {
          const res: any = await api.post('/upload', formData);
          if (res.success) {
              await api.post('/messages', {
                  targets: [selectedConv.customer_phone],
                  content: '[Image]',
                  media_url: res.url,
                  accountId: selectedConv.tn_account_id
              });
              message.success('File sent');
              setTimeout(() => fetchMessages(selectedConv, true), 500);
          }
      } catch (e) {
          message.error('Upload failed');
      }
      return false;
  };

  const handleTransfer = async (targetSubAccountId: number) => {
      if (!selectedConv) return;
      try {
          await api.post(`/sessions/${selectedConv.id}/transfer`, { targetSubAccountId });
          message.success('Session transferred');
          fetchConversations();
          setSelectedConv(null);
      } catch (e) {
          message.error('Transfer failed');
      }
  };

  const handleCloseSession = async () => {
      if (!selectedConv) return;
      try {
          await api.post(`/sessions/${selectedConv.id}/close`);
          message.success('Session closed');
          fetchConversations();
          setSelectedConv(null);
      } catch (e) {
          message.error('Close failed');
      }
  };

  const handlePause = async () => {
      if (!selectedConv) return;
      message.loading({ content: 'Pausing account...', key: 'action' });
      // Mock API call or real one if exists
      // await api.post(`/accounts/${selectedConv.tn_account_id}/pause`);
      setTimeout(() => message.success({ content: 'Account paused', key: 'action' }), 1000);
  };

  const handleBan = async () => {
      if (!selectedConv) return;
      message.loading({ content: 'Banning account...', key: 'action' });
      // Mock API call
      // await api.post(`/accounts/${selectedConv.tn_account_id}/ban`);
      setTimeout(() => message.success({ content: 'Account banned', key: 'action' }), 1000);
  };

  const moreMenu = (
      <Menu>
          <Menu.Item key="pause" onClick={handlePause}>
              <Text>暂停 (Pause)</Text>
          </Menu.Item>
          <Menu.Item key="ban" danger onClick={handleBan}>
              <Text type="danger">封号 (Ban)</Text>
          </Menu.Item>
      </Menu>
  );

  const transferMenu = (
      <Menu onClick={({ key }) => handleTransfer(parseInt(key))}>
          {subAccounts.map(sa => (
              <Menu.Item key={sa.id}>{sa.name}</Menu.Item>
          ))}
      </Menu>
  );

  const tabItems = [
    { label: '全部', key: 'all' },
    { label: '未读', key: 'waiting' },
    { label: '置顶', key: 'pinned' },
    { label: '暂停', key: 'paused' },
    { label: '封号', key: 'banned' },
  ];

  return (
    <Card bordered={false} bodyStyle={{ padding: 0, height: '100%', display: 'flex', flexDirection: 'column' }} style={{ overflow: 'hidden', borderRadius: 12, height: '100%' }}>
      <Layout style={{ flex: 1, background: '#fff', display: 'flex', flexDirection: 'row' }}>
        <Sider width={320} theme="light" style={{ borderRight: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ padding: '0 16px', borderBottom: '1px solid #f0f0f0', flexShrink: 0, display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
            <div style={{ flex: 1, overflow: 'hidden' }}>
                <Tabs 
                    activeKey={statusFilter} 
                    onChange={setStatusFilter}
                    items={tabItems}
                    tabBarStyle={{ marginBottom: 0 }}
                    size="small"
                />
            </div>
          </div>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', flexShrink: 0 }}>
            <Select 
                placeholder="Filter by Team" 
                style={{ width: '100%' }}
                allowClear
                onChange={setSelectedSubAccount}
                suffixIcon={<FilterOutlined />}
            >
                {subAccounts.map(acc => (
                    <Option key={acc.id} value={acc.id}>{acc.name}</Option>
                ))}
            </Select>
          </div>
          <div style={{ overflowY: 'auto', flex: 1 }}>
            <List
              dataSource={conversations}
              renderItem={(item) => (
                <List.Item 
                  onClick={() => setSelectedConv(item)}
                  style={{ 
                    cursor: 'pointer', 
                    padding: '12px 16px',
                    background: selectedConv?.id === item.id ? '#f0f5ff' : 'transparent',
                    borderBottom: '1px solid #f5f5f5',
                    transition: 'background 0.2s',
                    flexDirection: 'column',
                    alignItems: 'stretch'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Text strong style={{ fontSize: 15, color: '#333' }}>{item.customer_phone}</Text>
                          <Tag color="success" style={{ margin: 0, fontSize: 10, lineHeight: '16px', padding: '0 4px', borderRadius: 2 }}>正常</Tag>
                      </div>
                      {item.unread_count > 0 && <Badge status="processing" color="#1890ff" />}
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                          发送:15 接收:{item.unread_count > 0 ? 1 : 0}
                      </Text>
                  </div>
                </List.Item>
              )}
            />
          </div>
        </Sider>
        
        <Content style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%' }}>
          {selectedConv ? (
            <>
              <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Title level={5} style={{ margin: 0 }}>{selectedConv.customer_phone}</Title>
                        {selectedConv.status === 'closed' && <Tag color="default">Closed</Tag>}
                    </div>
                    <Text type="secondary" style={{ fontSize: 12 }}>Assigned to: {selectedConv.sub_account_name || 'Unassigned'}</Text>
                </div>
                <Space>
                    <Dropdown overlay={transferMenu} disabled={selectedConv.status === 'closed'}>
                        <Button icon={<SwapOutlined />}>Transfer</Button>
                    </Dropdown>
                    {selectedConv.status === 'active' ? (
                        <Button danger icon={<StopOutlined />} onClick={handleCloseSession}>End Session</Button>
                    ) : (
                        <Button icon={<CheckCircleOutlined />} disabled>Resolved</Button>
                    )}
                </Space>
              </div>
              
              <div style={{ flex: 1, padding: '24px', overflowY: 'auto', background: '#fff' }}>
                {messages.map((msg) => (
                  <div key={msg.id} style={{ display: 'flex', justifyContent: msg.direction === 'outbound' ? 'flex-end' : 'flex-start', marginBottom: 16 }}>
                    <div style={{ maxWidth: '70%' }}>
                        <div style={{ 
                            padding: '12px 16px', 
                            borderRadius: 12, 
                            background: msg.direction === 'outbound' ? '#4096ff' : '#f5f5f5',
                            color: msg.direction === 'outbound' ? '#fff' : '#333',
                            boxShadow: 'none',
                            borderTopLeftRadius: msg.direction === 'inbound' ? 2 : 12,
                            borderTopRightRadius: msg.direction === 'outbound' ? 2 : 12,
                        }}>
                        {msg.media_url ? (
                            <img src={msg.media_url} alt="attachment" style={{ maxWidth: '100%', borderRadius: 8 }} />
                        ) : (
                            <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                        )}
                        </div>
                        <div style={{ fontSize: 10, marginTop: 4, opacity: 0.6, textAlign: msg.direction === 'outbound' ? 'right' : 'left', padding: '0 4px' }}>
                            {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {selectedConv.status === 'active' && (
                  <div style={{ padding: '16px 24px', background: '#fff', borderTop: '1px solid #f0f0f0' }}>
                    <div style={{ marginBottom: 12 }}>
                        {QUICK_REPLIES.map(reply => (
                            <Tag 
                                key={reply} 
                                style={{ cursor: 'pointer', padding: '4px 10px', borderRadius: 12, border: '1px solid #e8e8e8', background: '#fafafa' }} 
                                onClick={() => setInputText(reply)}
                            >
                                {reply.slice(0, 10)}...
                            </Tag>
                        ))}
                    </div>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
                        <Upload beforeUpload={handleFileUpload} showUploadList={false}>
                            <Button icon={<PaperClipOutlined />} />
                        </Upload>
                        <TextArea 
                            value={inputText} 
                            onChange={e => setInputText(e.target.value)} 
                            autoSize={{ minRows: 1, maxRows: 4 }}
                            placeholder="Type a message..."
                            onPressEnter={(e) => { if(!e.shiftKey) { e.preventDefault(); handleSend(); } }}
                            style={{ borderRadius: 8 }}
                        />
                        <Button type="primary" icon={<SendOutlined />} onClick={handleSend} style={{ backgroundColor: '#4096ff', height: 32, borderRadius: 6 }} />
                    </div>
                  </div>
              )}
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#ccc', flexDirection: 'column' }}>
                <Empty description="Select a conversation to start" />
            </div>
          )}
        </Content>
      </Layout>
    </Card>
  );
};

export default Chat;
