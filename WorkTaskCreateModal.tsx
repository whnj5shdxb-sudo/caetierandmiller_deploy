import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, InputNumber, message, Button, Tabs, Space, Typography, Row, Col } from 'antd';
import { useTranslation } from 'react-i18next';
import { ThunderboltOutlined } from '@ant-design/icons';
import api from '../api';

const { Option } = Select;
const { TextArea } = Input;
const { Text } = Typography;

interface WorkTaskCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const WorkTaskCreateModal: React.FC<WorkTaskCreateModalProps> = ({ open, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [tnAccounts, setTnAccounts] = useState<any[]>([]);
  const [selectedCount, setSelectedCount] = useState(0);

  useEffect(() => {
    if (open) {
      fetchTnAccounts();
      form.setFieldsValue({
        min_interval: 300,
        max_interval: 480,
        message_type: 'text'
      });
    }
  }, [open, form]);

  const fetchTnAccounts = async () => {
    try {
        const res: any = await api.get('/accounts?limit=100');
        setTnAccounts(res.items || []);
    } catch (e) {
        console.error(e);
    }
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const payload = {
        title: values.title,
        min_interval: values.min_interval,
        max_interval: values.max_interval,
        tn_account_ids: values.tn_account_ids,
        phones: values.phones,
        message_type: values.message_type,
        message_content: values.message_content,
        priority: 'medium', // Default
        status: 'pending'
      };
      
      await api.post('/work-tasks', payload);
      message.success(t('common.save') + ' ' + t('common.success'));
      form.resetFields();
      onSuccess();
      onClose();
    } catch (e) {
      message.error(t('common.save') + ' ' + t('common.failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleAccountChange = (values: any[]) => {
    setSelectedCount(values?.length || 0);
  };

  const handleSelectClear = () => {
    form.setFieldsValue({ tn_account_ids: [] });
    setSelectedCount(0);
  };

  const handleSelectAllAvailable = () => {
    const availableIds = tnAccounts
      .filter(acc => acc.status === 'normal' || acc.status === 'active')
      .map(acc => acc.id);
    form.setFieldsValue({ tn_account_ids: availableIds });
    setSelectedCount(availableIds.length);
  };

  const handleSelectAll = () => {
    const allIds = tnAccounts.map(acc => acc.id);
    form.setFieldsValue({ tn_account_ids: allIds });
    setSelectedCount(allIds.length);
  };

  const handleAutoFillName = () => {
    const date = new Date();
    const formattedDate = date.getFullYear().toString() +
      (date.getMonth() + 1).toString().padStart(2, '0') +
      date.getDate().toString().padStart(2, '0');
    const time = date.getHours().toString().padStart(2, '0') +
      date.getMinutes().toString().padStart(2, '0');
    form.setFieldsValue({ title: `Task_${formattedDate}_${time}` });
  };

  return (
    <Modal
      title={t('tasks.modal_title')}
      open={open}
      onCancel={onClose}
      width={700}
      style={{ top: 20 }}
      styles={{ body: { maxHeight: 'calc(100vh - 150px)', overflowY: 'auto', padding: '12px 24px' } }}
      footer={[
        <Button key="cancel" onClick={onClose}>
          {t('common.cancel')}
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={() => form.submit()}>
          {t('common.save')}
        </Button>,
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          min_interval: 300,
          max_interval: 480,
          message_type: 'text'
        }}
      >
        <Row gutter={16}>
            <Col span={12}>
                {/* Name */}
                <Form.Item
                name="title"
                label={t('tasks.field_title')}
                rules={[{ required: true, message: t('tasks.field_title') + ' is required' }]}
                style={{ marginBottom: 12 }}
                >
                <Input 
                    placeholder={t('tasks.placeholder_title') || "Please enter name"} 
                    maxLength={15} 
                    showCount 
                    addonAfter={
                    <ThunderboltOutlined 
                        style={{ cursor: 'pointer', color: '#1890ff' }} 
                        onClick={handleAutoFillName} 
                        title={t('tasks.auto_fill_name') || "Auto Fill Name"}
                    />
                    }
                />
                </Form.Item>
            </Col>
            <Col span={12}>
                {/* Interval */}
                <Form.Item label={t('tasks.field_interval')} required style={{ marginBottom: 12 }}>
                <Space>
                    <Form.Item
                    name="min_interval"
                    noStyle
                    rules={[{ required: true }]}
                    >
                    <InputNumber min={0} style={{ width: '100%' }} />
                    </Form.Item>
                    <span>-</span>
                    <Form.Item
                    name="max_interval"
                    noStyle
                    rules={[{ required: true }]}
                    >
                    <InputNumber min={0} style={{ width: '100%' }} />
                    </Form.Item>
                    <span>{t('tasks.field_interval_unit')}</span>
                </Space>
                </Form.Item>
            </Col>
        </Row>

        {/* Accounts */}
        <Form.Item label={t('tasks.field_account')} required style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
                <Form.Item
                    name="tn_account_ids"
                    noStyle
                    rules={[{ required: true, message: 'Please select account' }]}
                >
                    <Select 
                        mode="multiple" 
                        placeholder={t('tasks.placeholder_account') || "Please select account"}
                        style={{ flex: 1 }}
                        onChange={handleAccountChange}
                        maxTagCount="responsive"
                        allowClear
                    >
                        {tnAccounts.map(acc => (
                            <Option key={acc.id} value={acc.id}>
                                {acc.phone} ({acc.status})
                            </Option>
                        ))}
                    </Select>
                </Form.Item>
            </div>
            <Space wrap size={[8, 8]}>
                <Button size="small" onClick={handleSelectClear}>{t('tasks.select_clear')}</Button>
                <Button size="small" type="primary" ghost onClick={handleSelectAllAvailable}>{t('tasks.select_all_available')}</Button>
                <Button size="small" type="primary" onClick={handleSelectAll}>{t('tasks.select_all')}</Button>
                <span style={{ color: '#666', fontSize: 12 }}>
                    {t('tasks.selected_count', { count: selectedCount })}
                </span>
            </Space>
        </Form.Item>

        {/* Phone Numbers */}
        <Form.Item
          name="phones"
          label={t('tasks.field_phones')}
          rules={[{ required: true, message: t('tasks.field_phones') + ' is required' }]}
          style={{ marginBottom: 12 }}
        >
          <TextArea 
            rows={3} 
            placeholder={t('tasks.phones_placeholder')} 
          />
        </Form.Item>

        {/* Message Type Tabs */}
        <Form.Item name="message_type" hidden>
            <Input />
        </Form.Item>
        
        <Tabs
            defaultActiveKey="text"
            onChange={(key) => form.setFieldsValue({ message_type: key })}
            items={[
                {
                    key: 'text',
                    label: t('tasks.message_type_text'),
                    children: (
                        <Form.Item
                            name="message_content"
                            label={null}
                            style={{ marginBottom: 0 }}
                        >
                            <TextArea rows={3} placeholder={t('tasks.message_placeholder')} />
                        </Form.Item>
                    )
                },

                {
                    key: 'image',
                    label: t('tasks.message_type_image'),
                    children: (
                        <div style={{ padding: 20, textAlign: 'center', color: '#999', border: '1px dashed #d9d9d9', borderRadius: 4 }}>
                            Image upload functionality coming soon...
                            {/* Placeholder for image upload if needed */}
                        </div>
                    )
                }
            ]}
        />
      </Form>
    </Modal>
  );
};

export default WorkTaskCreateModal;
