import React, { useState } from 'react';
import {
  Layout,
  Select,
  Button,
  Input,
  Tabs,
  Tree,
  Card,
  Tag,
  Space,
  Divider,
  Typography,
  Breadcrumb,
  message,
} from 'antd';
import {
  ApiOutlined,
  FolderOutlined,
  ThunderboltOutlined,
  SearchOutlined,
  PlusOutlined,
  MoreOutlined,
  BranchesOutlined,
  SettingOutlined,
  ShareAltOutlined,
  HistoryOutlined,
  RobotOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons';
import axios from 'axios';

const { Header, Sider, Content } = Layout;
const { Option } = Select;
const { TextArea } = Input;
const { Title, Text } = Typography;

// Mock API List
const apiList = [
  {
    title: 'Collections',
    key: 'collections',
    children: [
      {
        title: 'Auth',
        key: 'auth',
        icon: <FolderOutlined />,
        children: [
          { title: 'Login', key: 'login', icon: <ThunderboltOutlined style={{ color: '#faad14' }} />, method: 'POST', url: '/api/auth/login', type: 'http' },
          { title: 'Register', key: 'register', icon: <ThunderboltOutlined style={{ color: '#faad14' }} />, method: 'POST', url: '/api/auth/register', type: 'http' },
        ]
      },
      {
        title: 'Tasks',
        key: 'tasks',
        icon: <FolderOutlined />,
        children: [
          { title: 'List Tasks', key: 'listTasks', icon: <ThunderboltOutlined style={{ color: '#52c41a' }} />, method: 'GET', url: '/api/tasks', type: 'http' },
          { title: 'Create Task', key: 'createTask', icon: <ThunderboltOutlined style={{ color: '#faad14' }} />, method: 'POST', url: '/api/tasks', type: 'http' },
        ]
      }
    ]
  }
];

const InterfaceManager: React.FC = () => {
  const [selectedApi, setSelectedApi] = useState<any>(null);
  const [requestUrl, setRequestUrl] = useState('');
  const [requestMethod, setRequestMethod] = useState('GET');
  const [requestBody, setRequestBody] = useState('');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const onSelect = (selectedKeys: React.Key[], info: any) => {
    if (info.node.type === 'http') {
      setSelectedApi(info.node);
      setRequestUrl(info.node.url);
      setRequestMethod(info.node.method);
      setResponse(null);
      
      if (info.node.method === 'POST') {
        if (info.node.key === 'login') {
          setRequestBody(JSON.stringify({ username: 'admin', password: 'password', captchaId: '123', captcha: '123' }, null, 2));
        } else {
          setRequestBody('{\n  \n}');
        }
      } else {
        setRequestBody('');
      }
    }
  };

  const handleSend = async () => {
    setLoading(true);
    try {
      // Use local proxy if available, or direct call
      const config = {
        method: requestMethod,
        url: requestUrl,
        data: requestBody ? JSON.parse(requestBody) : undefined,
        headers: {
            'Content-Type': 'application/json'
        }
      };
      
      const res = await axios(config);
      
      setResponse({
          status: res.status,
          statusText: res.statusText,
          data: res.data,
          headers: res.headers
      });
      setLoading(false);
      message.success('Request sent successfully');

    } catch (error: any) {
      setResponse({
          status: error.response?.status || 500,
          statusText: error.response?.statusText || 'Error',
          data: error.response?.data || error.message
      });
      setLoading(false);
      message.error('Request failed');
    }
  };

  return (
    <Layout style={{ height: 'calc(100vh - 64px)', background: '#fff' }}>
      <Sider width={300} theme="light" style={{ borderRight: '1px solid #f0f0f0' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Input prefix={<SearchOutlined />} placeholder="Search" style={{ width: '80%' }} bordered={false} />
          <Button type="text" icon={<PlusOutlined />} />
        </div>
        <div style={{ padding: '8px' }}>
             <Tree
                showIcon
                defaultExpandAll
                treeData={apiList}
                onSelect={onSelect}
                blockNode
             />
        </div>
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 16px', height: 48, display: 'flex', alignItems: 'center', borderBottom: '1px solid #f0f0f0' }}>
            <Breadcrumb items={[{ title: 'Collections' }, { title: selectedApi?.title || 'Select an API' }]} />
        </Header>
        <Content style={{ padding: 24, overflow: 'auto' }}>
            {selectedApi ? (
                <div style={{ maxWidth: 1200, margin: '0 auto' }}>
                    <div style={{ display: 'flex', marginBottom: 24 }}>
                        <Select value={requestMethod} style={{ width: 120 }} onChange={setRequestMethod}>
                            <Option value="GET">GET</Option>
                            <Option value="POST">POST</Option>
                            <Option value="PUT">PUT</Option>
                            <Option value="DELETE">DELETE</Option>
                        </Select>
                        <Input 
                            value={requestUrl} 
                            onChange={e => setRequestUrl(e.target.value)} 
                            style={{ flex: 1, margin: '0 8px' }} 
                        />
                        <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleSend} loading={loading}>
                            Send
                        </Button>
                    </div>

                    <Tabs defaultActiveKey="body">
                        <Tabs.TabPane tab="Params" key="params">
                            <div style={{ padding: 16, textAlign: 'center', color: '#999' }}>Query Params Editor (Coming Soon)</div>
                        </Tabs.TabPane>
                        <Tabs.TabPane tab="Body" key="body">
                             <TextArea 
                                value={requestBody}
                                onChange={e => setRequestBody(e.target.value)}
                                rows={10}
                                style={{ fontFamily: 'monospace' }}
                                placeholder="{}"
                             />
                        </Tabs.TabPane>
                        <Tabs.TabPane tab="Headers" key="headers">
                            <div style={{ padding: 16, textAlign: 'center', color: '#999' }}>Headers Editor (Coming Soon)</div>
                        </Tabs.TabPane>
                        <Tabs.TabPane tab="Auth" key="auth">
                            <div style={{ padding: 16, textAlign: 'center', color: '#999' }}>Auth Config (Coming Soon)</div>
                        </Tabs.TabPane>
                    </Tabs>

                    {response && (
                        <Card title="Response" size="small" style={{ marginTop: 24 }} extra={<Tag color={response.status === 200 ? 'success' : 'error'}>{response.status} {response.statusText}</Tag>}>
                            <Tabs size="small">
                                <Tabs.TabPane tab="Body" key="res-body">
                                     <pre style={{ maxHeight: 400, overflow: 'auto', background: '#f5f5f5', padding: 12, borderRadius: 4 }}>
                                        {JSON.stringify(response.data, null, 2)}
                                     </pre>
                                </Tabs.TabPane>
                                <Tabs.TabPane tab="Headers" key="res-headers">
                                     <pre style={{ maxHeight: 200, overflow: 'auto' }}>
                                        {JSON.stringify(response.headers, null, 2)}
                                     </pre>
                                </Tabs.TabPane>
                            </Tabs>
                        </Card>
                    )}
                </div>
            ) : (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#ccc', flexDirection: 'column' }}>
                    <ApiOutlined style={{ fontSize: 64, marginBottom: 16 }} />
                    <Title level={4} style={{ color: '#ccc' }}>Select an API to start testing</Title>
                </div>
            )}
        </Content>
      </Layout>
    </Layout>
  );
};

export default InterfaceManager;
