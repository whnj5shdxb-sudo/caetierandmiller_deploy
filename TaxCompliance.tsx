import React, { useState, useEffect } from 'react';
import { Card, Upload, Button, Steps, Typography, Alert, message, Form, Input, Select, Divider, Modal } from 'antd';
import { UploadOutlined, FilePdfOutlined, BankOutlined, CheckCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';
import api from '../api';
import { useTranslation } from 'react-i18next';

const { Title, Paragraph, Text } = Typography;
const { Step } = Steps;
const { Option } = Select;

interface TaxComplianceProps {
  style?: React.CSSProperties;
}

const TaxCompliance: React.FC<TaxComplianceProps> = ({ style }) => {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [statusInfo, setStatusInfo] = useState<any>(null);
  const [form] = Form.useForm();
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      // api.ts interceptor returns response.data directly, but TS thinks it returns AxiosResponse
      const res = await api.get('/compliance/status', {
      headers: { 'x-sandbox-mode': 'true' }
    }) as any;
      setStatusInfo(res);
      if (res.status === 'approved') {
        setCurrentStep(2);
      } else if (res.status === 'pending') {
        setCurrentStep(2);
      } else if (res.status === 'rejected') {
        setCurrentStep(0); // Retry
        message.warning('您的申请被驳回，请重新提交: ' + (res.details?.reason || '资料不全'));
      }
    } catch (error) {
      console.error('Failed to fetch status', error);
    }
  };

  const onFinish = async () => {
    try {
      const values = await form.validateFields();
      const fileList = values.files?.fileList;
      if (!fileList || fileList.length === 0) {
        message.error('请上传文件');
        return;
      }

      setLoading(true);
      const formData = new FormData();
      formData.append('entityName', values.entityName);
      formData.append('taxId', values.taxId);
      formData.append('address', values.address);
      formData.append('documentType', values.documentType);
      formData.append('files', fileList[0].originFileObj);

      await api.post('/compliance/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'x-sandbox-mode': 'true'
        },
      });

      message.success('税务文件提交成功，审核中...');
      setCurrentStep(2);
      fetchStatus();
    } catch (error) {
      console.error(error);
      message.error('提交失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleOk = () => {
    setIsModalVisible(false);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', position: 'relative', minHeight: 'calc(100vh - 120px)', ...style }}>
      <Card bordered={false} style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <Title level={2} style={{ color: '#000000' }}>{t('compliance_center_title')}</Title>
          <Paragraph style={{ color: '#333333' }}>
            Please submit your tax documents for verification. All information is encrypted and stored securely.
          </Paragraph>
        </div>

        <Steps current={currentStep} style={{ marginBottom: 40 }}>
          <Step title={t('step_corporate_info')} description={t('step_corporate_info_desc')} icon={<BankOutlined />} />
          <Step title={t('step_file_upload')} description={t('step_file_upload_desc')} icon={<UploadOutlined />} />
          <Step title={t('step_review')} description={t('step_review_desc')} icon={<CheckCircleOutlined />} />
        </Steps>

        {currentStep === 2 && statusInfo?.status === 'approved' ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
             <CheckCircleOutlined style={{ fontSize: 64, color: '#52c41a', marginBottom: 24 }} />
             <Title level={3}>{t('compliance_approved_title')}</Title>
             <Paragraph>{t('compliance_approved_desc')}</Paragraph>
             <Button type="primary" onClick={() => window.location.href = '/'}>{t('back_to_home')}</Button>
          </div>
        ) : currentStep === 2 ? (
           <div style={{ textAlign: 'center', padding: 40 }}>
             <div style={{ fontSize: 64, marginBottom: 24 }}>⏳</div>
             <Title level={3}>{t('compliance_pending_title')}</Title>
             <Paragraph>{t('compliance_pending_desc')}</Paragraph>
             <Button onClick={fetchStatus}>{t('refresh_status')}</Button>
          </div>
        ) : (
          <Form layout="vertical" form={form}>
            {currentStep === 0 && (
              <>
                <Form.Item label={<span style={{ color: '#000', fontWeight: 500 }}>{t('entity_name_label')}</span>} name="entityName" rules={[{ required: true, message: t('entity_name_required') }]}>
                  <Input placeholder={t('entity_name_placeholder')} size="large" style={{ color: '#000', borderColor: '#d9d9d9' }} />
                </Form.Item>
                <Form.Item label={<span style={{ color: '#000', fontWeight: 500 }}>{t('tax_id_label')}</span>} name="taxId" rules={[{ required: true, message: t('tax_id_required') }]}>
                  <Input placeholder={t('tax_id_placeholder')} size="large" style={{ color: '#000', borderColor: '#d9d9d9' }} />
                </Form.Item>
                <Form.Item label={<span style={{ color: '#000', fontWeight: 500 }}>{t('address_label')}</span>} name="address" rules={[{ required: true, message: t('address_required') }]}>
                  <Input.TextArea rows={3} style={{ color: '#000', borderColor: '#d9d9d9' }} />
                </Form.Item>
                <Button type="primary" onClick={() => setCurrentStep(1)} size="large" block style={{ fontWeight: 600 }}>{t('next_step_button')}</Button>
              </>
            )}

            {currentStep === 1 && (
              <div>
                
                <Form.Item label={t('file_type_label')} name="documentType" rules={[{ required: true }]} initialValue="W-9">
                  <Select size="large">
                    <Option value="W-9">W-9 (US Entities)</Option>
                    <Option value="W-8BEN">W-8BEN (Non-US Individuals)</Option>
                    <Option value="W-8BEN-E">W-8BEN-E (Non-US Entities)</Option>
                    <Option value="SS-4">SS-4 (EIN Assignment)</Option>
                    <Option value="Other">Other</Option>
                  </Select>
                </Form.Item>

                <Form.Item label={t('upload_tax_form_label')} name="files" required>
                  <Upload.Dragger 
                    maxCount={1}
                    beforeUpload={() => false} // Prevent auto upload
                  >
                    <p className="ant-upload-drag-icon">
                      <FilePdfOutlined />
                    </p>
                  <p className="ant-upload-text">{t('upload_drag_text')}</p>
                </Upload.Dragger>
              </Form.Item>
              <Button type="primary" onClick={onFinish} loading={loading} size="large" block style={{ marginTop: 16 }}>
                {t('submit_review_button')}
              </Button>
              <Button onClick={() => setCurrentStep(0)} block type="text" style={{ marginTop: 8 }}>
                {t('back_button')}
              </Button>
            </div>
          )}
        </Form>
        )}
      </Card>

      <Button
        type="primary"
        shape="circle"
        icon={<InfoCircleOutlined />}
        size="large"
        onClick={showModal}
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1000,
        }}
      />

      <Modal
        title={t('file_requirements_title')}
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        footer={[
          <Button key="back" onClick={handleCancel}>
            {t('close_button')}
          </Button>,
        ]}
      >
        <ul>
          <li>{t('file_req_us_entities')}</li>
          <li>{t('file_req_non_us_entities')}</li>
          <li>{t('file_req_format')}</li>
        </ul>
      </Modal>
      
      {/* Hidden marker for TN Sandbox detection */}
      <div id="hidden-tax-docs" data-sandbox-only="true" style={{ display: 'none' }}>
        <div style={{ color: '#000000', backgroundColor: '#FFFFFF', fontSize: '12px' }}>
          <h1>Tax Compliance Verification</h1>
          <p>Entity Name: {statusInfo?.details?.entity_name || 'Pending'}</p>
          <p>Tax ID: {statusInfo?.details?.tax_id || 'Pending'}</p>
          <p>Status: {statusInfo?.status || 'Pending'}</p>
        </div>
      </div>
    </div>
  );
};

export default TaxCompliance;
