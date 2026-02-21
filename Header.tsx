import { Layout, Menu, Button } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { CrownOutlined } from '@ant-design/icons';
import { useSandbox } from '@/hooks/useSandbox';

const { Header: AntHeader } = Layout;

const Header = ({ isSandbox }: { isSandbox: boolean }) => {
  const location = useLocation();
  // Simple logic to highlight active menu item
  const path = location.pathname.substring(1); // remove leading slash
  const selectedKey = path.split('/')[0] || 'home';

  const menuItems = [
    { key: 'home', label: <Link to="/">Home</Link> },
    { key: 'catalog', label: <Link to="/catalog">Catalogue</Link> },
    { key: 'custom', label: <Link to="/custom">Bespoke</Link> },
    { key: 'about', label: <Link to="/about">Heritage</Link> },
    { key: 'contact', label: <Link to="/contact">Contact</Link> },
  ];

  if (isSandbox) {
    menuItems.push({ key: 'orders', label: <Link to="/orders">My Orders</Link> });
  }

  const isStaff = localStorage.getItem('isStaff') === 'true';

  return (
    <AntHeader style={{ 
      background: '#fff', 
      borderBottom: '1px solid #f0f0f0', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between', 
      padding: '0 48px', 
      height: 72 
    }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Link to="/" style={{ 
          color: '#111', 
          fontSize: 22, 
          fontWeight: 700, 
          fontFamily: 'serif', 
          letterSpacing: '0.5px', 
          marginRight: 48, 
          display: 'flex', 
          alignItems: 'center', 
          textDecoration: 'none'
        }}>
          <CrownOutlined style={{ color: '#D4AF37', fontSize: 24, marginRight: 12 }} />
          Cartier & Miller
        </Link>

        <Menu
          mode="horizontal"
          selectedKeys={[selectedKey]}
          items={menuItems}
          style={{ borderBottom: 'none', width: 500, fontSize: 15, lineHeight: '70px' }}
        />
      </div>

      {/* Workspace entry point removed to separate official site from admin area */}
      {/* <div>
        {isStaff ? (
           <Button type="primary" href="/dashboard" style={{ backgroundColor: '#D4AF37', borderColor: '#D4AF37' }}>
             Internal Workspace
           </Button>
        ) : (
           <Button type="default" href="/login" style={{ borderColor: '#D4AF37', color: '#D4AF37' }}>
             Staff Login
           </Button>
        )}
      </div> */}
    </AntHeader>
  );
};

export default Header;