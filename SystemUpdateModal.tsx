import React, { useState, useEffect } from 'react';
import { Modal, Typography } from 'antd';
import { CloseOutlined } from '@ant-design/icons';
import { isLoggedIn, hasPrivacyPopupShown, markPrivacyPopupShown } from '../utils/auth';

const { Text } = Typography;

const SystemUpdateModal: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // 仅在登录后且未显示过时触发
    if (isLoggedIn() && !hasPrivacyPopupShown()) {
      // 延迟显示，确保用户已进入主界面
      const timer = setTimeout(() => {
        setVisible(true);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setVisible(false);
    markPrivacyPopupShown();
  };

  return (
    <Modal
      title={null}
      open={visible}
      footer={null}
      closable={false}
      maskClosable={true}
      onCancel={handleClose}
      width={312}
      centered
      zIndex={99999}
      bodyStyle={{ 
        padding: '24px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: '14px',
        lineHeight: 1.5,
        color: '#333333',
        borderRadius: '8px'
      }}
      maskStyle={{ 
        backgroundColor: 'rgba(0, 0, 0, 0.3)' 
      }}
      style={{
        borderRadius: '8px',
        border: 'none',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
      }}
    >
      <div style={{ position: 'relative' }}>
        {/* 关闭按钮 */}
        <div 
          onClick={handleClose}
          style={{
            position: 'absolute',
            top: '-12px',
            right: '-12px',
            width: '24px',
            height: '24px',
            backgroundColor: '#fff',
            borderRadius: '50%',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 1
          }}
        >
          <CloseOutlined style={{ fontSize: '12px', color: '#666' }} />
        </div>

        {/* 系统更新提示内容 */}
        <div>
          <Text style={{ fontSize: '14px', color: '#333333', lineHeight: 1.5 }}>
            系统更新提示
          </Text>
          <div style={{ marginTop: '12px' }}>
            <Text style={{ fontSize: '14px', color: '#666666', lineHeight: 1.5 }}>
              我们已更新系统功能，提升了性能和稳定性。建议您定期更新以获得最佳体验。
            </Text>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default SystemUpdateModal;