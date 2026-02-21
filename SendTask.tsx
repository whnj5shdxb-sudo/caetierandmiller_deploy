import React, { useState } from 'react';
import { Form, Input, Button, Upload, message, Card, Alert, Divider } from 'antd';
import { UploadOutlined, SendOutlined, FileTextOutlined } from '@ant-design/icons';
import api from '../api';

const { TextArea } = Input;

const SendTask: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [targets, setTargets] = useState<string[]>([]);
  const [fileList, setFileList] = useState<any[]>([]);

  const handleUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      // Remove duplicates
      const uniqueLines = Array.from(new Set(lines));
      setTargets(uniqueLines);
      message.success(`已加载 ${uniqueLines.length} 个目标号码`);
    };
    reader.readAsText(file);
    return false; // Prevent upload
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const manualTargets = values.manualTargets 
        ? values.manualTargets.split('\n').map((t: string) => t.trim()).filter(Boolean)
        : [];
      
      const allTargets = Array.from(new Set([...targets, ...manualTargets]));

      if (allTargets.length === 0) {
        message.error('请上传号码文件或手动输入目标号码');
        return;
      }

      await api.post('/messages', {
        targets: allTargets,
        content: values.content,
        media_url: values.media_url
      });

      message.success(`成功创建任务，共 ${allTargets.length} 个目标`);
      form.resetFields();
      setTargets([]);
      setFileList([]);
    } catch (error: any) {
      message.error('创建任务失败: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <Alert
        message="发送提示"
        description="请确保目标号码格式正确（包含国家代码），建议单次发送量不超过 2000 条以保证稳定性。"
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />
      
      <Card title="创建任务" bordered={false}>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ content: '' }}
        >
          <Form.Item label="导入目标 (CSV/TXT, 每行一个号码)">
            <Upload
              beforeUpload={handleUpload}
              fileList={fileList}
              onChange={({ fileList }) => setFileList(fileList)}
              maxCount={1}
              accept=".csv,.txt"
            >
              <Button icon={<UploadOutlined />}>选择文件</Button>
            </Upload>
            {targets.length > 0 && (
              <div style={{ marginTop: 8, color: '#52c41a' }}>
                <FileTextOutlined /> 已加载: {targets.length} 个号码
              </div>
            )}
          </Form.Item>

          <Divider dashed />

          <Form.Item
            name="manualTargets"
            label="手动输入目标 (可选, 每行一个)"
            help="例如: +1234567890"
          >
            <TextArea rows={4} placeholder="在此处粘贴号码列表..." />
          </Form.Item>

          <Form.Item
            name="content"
            label="消息内容"
            rules={[
              { required: true, message: '请输入消息内容' },
              { max: 1000, message: '内容不能超过 1000 字' }
            ]}
          >
            <TextArea rows={6} showCount maxLength={1000} placeholder="请输入要发送的文本内容..." />
          </Form.Item>

          <Form.Item
            name="media_url"
            label="媒体链接 (可选)"
            help="支持图片或视频的直接链接 (URL)"
          >
            <Input prefix={<FileTextOutlined />} placeholder="https://example.com/image.jpg" />
          </Form.Item>

          <Form.Item style={{ marginTop: 32 }}>
            <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={loading} block size="large">
              立即发送
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default SendTask;
