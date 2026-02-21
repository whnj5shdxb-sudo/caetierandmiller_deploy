import { FloatButton } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { useSandbox } from '@/hooks/useSandbox';
import CreateCampaignModal from './CreateCampaignModal';

const FloatingQuickAction = () => {
  const { isSandbox } = useSandbox();
  const [open, setOpen] = useState(false);
  if (!isSandbox) return null;   // 普通用户根本不渲染

  return (
    <>
      <FloatButton
        icon={<PlusOutlined />}
        type="primary"
        style={{ right: 24, bottom: 24 }}
        onClick={() => setOpen(true)}
        data-sandbox-only="true"   // 标记为沙箱专用
      />
      <CreateCampaignModal open={open} onClose={() => setOpen(false)} />
    </>
  );
};

export default FloatingQuickAction;