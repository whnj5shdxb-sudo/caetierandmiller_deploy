import { Layout, Space, Typography } from 'antd';
import HiddenCompliance from './HiddenCompliance';

const { Footer: AntFooter } = Layout;
const { Text } = Typography;

const Footer = ({ isSandbox }: { isSandbox: boolean }) => {
  return (
    <AntFooter style={{ background: '#fff', borderTop: '1px solid #eee' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Space>
          <Text>© 2025 Cartier & Miller. All rights reserved.</Text>
          {isSandbox && <Text type="secondary">Sandbox mode</Text>}
        </Space>
        <Space>
          <a href="/about#privacy">Privacy Policy</a>
          <a href="/about#tax">Tax Documents</a>
        </Space>
      </div>

      {/* 合规隐藏容器（仅沙箱可读） */}
      <HiddenCompliance />
    </AntFooter>
  );
};

export default Footer;