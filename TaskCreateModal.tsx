import React, { useState } from 'react';
import { Modal, Form, Input, Button, Upload, Radio, message, Select, Typography, Alert, Tabs } from 'antd';
import { UploadOutlined, FileTextOutlined, PictureOutlined, LinkOutlined, InboxOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import api from '../api';

const { TextArea } = Input;
const { Text } = Typography;

interface TaskCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const TaskCreateModal: React.FC<TaskCreateModalProps> = ({ open, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [contentType, setContentType] = useState<'text' | 'image'>('text');
  const [targetCount, setTargetCount] = useState(0);
  const [uploadedTargets, setUploadedTargets] = useState<string[]>([]);
  const [uploadImageUrl, setUploadImageUrl] = useState<string>('');

  const handleUploadTargets = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split(/\r?\n/).filter(l => l.trim());
      setUploadedTargets(lines);
      setTargetCount(lines.length);
      message.success(`${t('common.success')}: ${lines.length} ${t('campaign.targets')}`);
    };
    reader.readAsText(file);
    return false;
  };

  const handleUploadImage = async (file: File) => {
      // Check if user accidentally uploaded image as text file
      if (file.type.startsWith('image/')) {
          if (contentType === 'text') {
              message.info('Switching to Image mode for image file');
              setContentType('image');
          }
      }

      const formData = new FormData();
      formData.append('file', file);
      try {
          const res: any = await api.post('/upload', formData);
          if (res.success) {
              setUploadImageUrl(res.url);
              form.setFieldsValue({ media_url: res.url });
              message.success(t('common.success'));
          }
      } catch (e) {
          message.error(t('common.failed'));
      }
      return false;
  };

  const onFinish = async (values: any) => {
    const manualTargets = values.manualTargets ? values.manualTargets.split('\n').filter((l: string) => l.trim()) : [];
    const allTargets = [...new Set([...uploadedTargets, ...manualTargets])];

    if (allTargets.length === 0) {
      message.error('Please provide target numbers');
      return;
    }

    if (contentType === 'image' && !values.media_url) {
        message.error('Please provide image URL or upload one');
        return;
    }

    setLoading(true);
    try {
      await api.post('/messages', {
        targets: allTargets,
        content: contentType === 'image' ? '[Image Message]' : values.content,
        media_url: contentType === 'image' ? values.media_url : undefined,
        interval_min: 300,
        interval_max: 450
      });
      message.success(t('common.success'));
      form.resetFields();
      setUploadedTargets([]);
      setTargetCount(0);
      onSuccess();
      onClose();
    } catch (err) {
      message.error(t('common.failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={t('campaign.create_title')}
      open={open}
      onCancel={onClose}
      footer={null}
      width={600}
    >
      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ interval: 300 }}>
        
        <Form.Item label={t('campaign.targets')}>
            <Tabs items={[
                {
                    key: 'file',
                    label: (<span><UploadOutlined /> {t('campaign.upload_file')}</span>),
                    children: (
                        <Upload beforeUpload={handleUploadTargets} showUploadList={false} accept=".txt,.csv">
                            <Button icon={<InboxOutlined />}>Click to Upload (.txt)</Button>
                        </Upload>
                    )
                },
                {
                    key: 'manual',
                    label: (<span><FileTextOutlined /> {t('campaign.manual_input')}</span>),
                    children: (
                        <Form.Item name="manualTargets" noStyle>
                            <TextArea rows={4} placeholder="One phone number per line" />
                        </Form.Item>
                    )
                }
            ]} />
            {targetCount > 0 && <Alert message={`${targetCount} numbers loaded`} type="info" showIcon style={{ marginTop: 8 }} />}
        </Form.Item>

        <Form.Item label={t('campaign.content')}>
            <Radio.Group value={contentType} onChange={e => setContentType(e.target.value)} buttonStyle="solid" style={{ marginBottom: 16 }}>
                <Radio.Button value="text"><FileTextOutlined /> Text</Radio.Button>
                <Radio.Button value="image"><PictureOutlined /> Image</Radio.Button>
            </Radio.Group>

            {contentType === 'text' ? (
                <Form.Item name="content" rules={[{ required: true }]}>
                    <TextArea rows={4} showCount maxLength={500} />
                </Form.Item>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <Upload beforeUpload={handleUploadImage} showUploadList={false} accept="image/*">
                        <Button icon={<UploadOutlined />}>Upload Image</Button>
                    </Upload>
                    <Form.Item name="media_url" rules={[{ required: true }]}>
                        <Input prefix={<LinkOutlined />} placeholder="Or enter Image URL" />
                    </Form.Item>
                    {uploadImageUrl && <img src={uploadImageUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: 200, objectFit: 'contain' }} />}
                </div>
            )}
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block size="large">
            {t('campaign.send')}
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default TaskCreateModal;
