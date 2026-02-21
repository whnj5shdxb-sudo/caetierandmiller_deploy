import { Layout, ConfigProvider, theme as antTheme } from 'antd';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import CustomDesign from './pages/CustomDesign';
import Login from './pages/Login';
import About from './pages/About';
import Contact from './pages/Contact';
import OrderManagement from './pages/OrderManagement';
import ServiceCenter from './pages/ServiceCenter';
import { useSandbox } from './hooks/useSandbox';
import FloatingQuickAction from './components/FloatingQuickAction';
import ProtectedRoute from './components/ProtectedRoute';
import { useTheme } from './context/ThemeContext';
import SystemUpdateModal from './components/SystemUpdateModal';

// MassMail Pages
import MainLayout from './layouts/MainLayout';
import TaskCreate from './pages/TaskCreate';
import TaskList from './pages/TaskList';
import SendProgress from './pages/SendProgress';
import Chat from './pages/Chat';
import AccountManager from './pages/AccountManager';
import Dashboard from './pages/Dashboard';
import TaxCompliance from './pages/TaxCompliance';
import TaxReport from './pages/TaxReport';
import TaskBoard from './pages/TaskBoard';
import TaskStatusDashboard from './pages/TaskStatusDashboard';
import InterfaceManager from './pages/InterfaceManager';

const WebLayout = ({ isSandbox }: { isSandbox: boolean }) => (
  <Layout style={{ minHeight: '100vh' }}>
    <Header isSandbox={isSandbox} />
    <Layout.Content style={{ padding: '0 48px 48px' }}>
      {/* 包裹 Outlet 的统一字体容器 */}
      <div style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial, sans-serif',
        fontSize: 14,
        lineHeight: 1.5,
        color: 'var(--text-color)', // 如果使用了CSS变量
      }}>
        <Outlet />
      </div>
    </Layout.Content>
    <Footer isSandbox={isSandbox} />
    <FloatingQuickAction />
  </Layout>
);

const App = () => {
  const { isSandbox } = useSandbox();
  const { theme, brandColor } = useTheme();

  return (
    <ConfigProvider
      theme={{
        algorithm: theme === 'dark' ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
        token: {
          colorPrimary: brandColor || '#1F2937',
          colorLink: '#D4AF37',
          // Remove hardcoded text colors to allow algorithm to work
        }
      }}
    >
      <SystemUpdateModal />
      <Routes>
        {/* Login Page (Standalone) */}
        <Route path="/login" element={<Login />} />

        {/* E-Commerce Website Routes (Public) */}
        <Route element={<WebLayout isSandbox={isSandbox} />}>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/custom" element={<CustomDesign />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          {isSandbox && (
            <>
              <Route path="/orders" element={<OrderManagement />} />
              <Route path="/concierge" element={<ServiceCenter />} />
            </>
          )}
        </Route>

        {/* MassMail System Routes (Protected & Hidden) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            
            <Route path="/campaigns/create" element={<TaskCreate />} />
            <Route path="/campaigns/list" element={<TaskList />} />
            <Route path="/campaigns/detail" element={<TaskList />} /> {/* Re-use list or create detail page */}
            <Route path="/campaigns/progress" element={<SendProgress />} />
            
            <Route path="/conversations/stream" element={<Chat />} />
            <Route path="/conversations/unread" element={<Chat />} />
            <Route path="/conversations/collaboration" element={<Chat />} />
            <Route path="/conversations/quick-replies" element={<Chat />} />
            
            <Route path="/tasks/board" element={<TaskBoard />} />
            <Route path="/tasks/status" element={<TaskStatusDashboard />} />
            
            <Route path="/accounts/scan" element={<AccountManager />} />
            <Route path="/accounts/list" element={<AccountManager />} />
            <Route path="/accounts/health" element={<AccountManager />} />
            <Route path="/accounts/limits" element={<AccountManager />} />
            
            {/* Reports */}
            <Route path="/reports/delivery" element={<Dashboard />} />
            <Route path="/reports/errors" element={<Dashboard />} />
            <Route path="/reports/tps" element={<Dashboard />} />
            <Route path="/reports/tax" element={<TaxReport />} />
            
            {/* Settings */}
            <Route path="/settings" element={<Dashboard />} />
            <Route path="/settings/system" element={<Dashboard />} />
            <Route path="/settings/env" element={<Dashboard />} />
            <Route path="/settings/privacy" element={<TaxCompliance />} /> {/* Reusing TaxCompliance for privacy settings */}
            
            {/* Admin */}
            <Route path="/admin/users" element={<Dashboard />} />
            <Route path="/admin/logs" element={<Dashboard />} />
            <Route path="/admin/hidden" element={<TaxCompliance />} /> {/* Reusing TaxCompliance for hidden modules */}
            <Route path="/interface-manager" element={<InterfaceManager />} />
            
            {/* Old routes mapping for compatibility */}
            <Route path="/settings/permissions" element={<Dashboard />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ConfigProvider>
  );
};

export default App;
