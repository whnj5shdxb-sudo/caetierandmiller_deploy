import React, { useState, useEffect } from 'react';
import { Layout, Menu, Dropdown, Avatar, Space, Button, theme, Grid } from 'antd';
import type { MenuProps } from 'antd';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  UserOutlined,
  LogoutOutlined,
  GlobalOutlined,
  MenuOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ProjectOutlined,
  SettingOutlined,
  DashboardOutlined,
  BarChartOutlined,
  ReloadOutlined,
  PlusOutlined,
  ApiOutlined,
  MessageOutlined,
  TeamOutlined
} from '@ant-design/icons';
import WorkTaskCreateModal from '../components/WorkTaskCreateModal';

const { Header, Sider, Content } = Layout;
const { useToken } = theme;
const { useBreakpoint } = Grid;

const MainLayout: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useToken();
  const screens = useBreakpoint();
  
  const [collapsed, setCollapsed] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [isTaskModalVisible, setIsTaskModalVisible] = useState(false);

  useEffect(() => {
    setIsMobile(!screens.md);
    // Remove auto-collapse logic since it's always collapsed by default
  }, [screens.md]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('isStaff');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/dashboard">{t('menu.dashboard') || 'Dashboard'}</Link>
    },
    {
      key: '/conversations/stream',
      icon: <MessageOutlined />,
      label: t('menu.messages') || 'Messages',
      onClick: () => navigate('/conversations/stream')
    },
    {
      key: '/accounts/list',
      icon: <TeamOutlined />,
      label: t('menu.accounts') || 'Accounts',
      onClick: () => navigate('/accounts/list')
    }
  ];

  const userMenu: MenuProps = {
    items: [
      {
        key: 'profile',
        icon: <UserOutlined />,
        label: 'Profile',
      },
      {
        key: 'settings',
        icon: <SettingOutlined />,
        label: t('menu.settings') || 'Settings',
        onClick: () => navigate('/settings')
      },
      {
        type: 'divider',
      },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: t('common.logout') || 'Logout',
        danger: true,
        onClick: handleLogout
      },
    ]
  };

  const langMenu: MenuProps = {
    items: [
      {
        key: 'en',
        label: 'English',
        onClick: () => changeLanguage('en')
      },
      {
        key: 'zh',
        label: '中文',
        onClick: () => changeLanguage('zh-CN')
      }
    ]
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        trigger={null} 
        collapsible 
        collapsed={true}
        width={80}
        theme="light"
        style={{
            boxShadow: '2px 0 8px 0 rgba(29,35,41,.05)',
            zIndex: 10
        }}
      >
        <div style={{ 
            height: 64, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            transition: 'all 0.2s',
            overflow: 'hidden'
        }}>
            <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 32, height: 32, background: token.colorPrimary, borderRadius: 6, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold', fontSize: 16 }}>
                    CM
                </div>
            </Link>
        </div>
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{ borderRight: 0 }}
        />
      </Sider>
      
      <Layout>
        <Header style={{ 
            padding: '0 24px', 
            background: token.colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 4px rgba(0,21,41,.08)',
            zIndex: 9
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ fontSize: 18, fontWeight: 'bold', color: token.colorPrimary, marginLeft: 0 }}>
                {t('app.title') || 'Cartier & Miller'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
             {/* Global Create Button */}
            <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={() => {
                if (location.pathname.startsWith('/tasks/board')) {
                    window.dispatchEvent(new Event('open-work-task-modal'));
                    return;
                }
                setIsTaskModalVisible(true);
                }}
                hidden={isMobile}
            >
                {t('tasks.create')}
            </Button>

            {/* Reload Button for Task Board */}
            {location.pathname.startsWith('/tasks/board') && (
                <Button 
                    icon={<ReloadOutlined />} 
                    onClick={() => window.dispatchEvent(new Event('reload-tasks'))}
                />
            )}

            <Dropdown menu={langMenu}>
                <Button type="text" icon={<GlobalOutlined />} />
            </Dropdown>

            <Dropdown menu={userMenu}>
                <Space style={{ cursor: 'pointer' }}>
                    <Avatar style={{ backgroundColor: token.colorPrimary }} icon={<UserOutlined />} />
                    {!isMobile && <span style={{ color: token.colorText }}>Admin</span>}
                </Space>
            </Dropdown>
          </div>
        </Header>
        
        <Content style={{ 
            margin: '10px', 
            padding: 24, 
            minHeight: 280, 
            background: token.colorBgContainer,
            borderRadius: token.borderRadiusLG,
            overflow: 'initial'
        }}>
          <Outlet />
        </Content>
      </Layout>

      {/* Global Modals */}
      
      <WorkTaskCreateModal 
        open={isTaskModalVisible} 
        onClose={() => setIsTaskModalVisible(false)} 
        onSuccess={() => {
            // Maybe refresh global data
        }}
      />
    </Layout>
  );
};

export default MainLayout;
