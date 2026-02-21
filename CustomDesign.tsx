import { useSearchParams, useNavigate } from 'react-router-dom';
import { Form, Input, Button, DatePicker, Select, Card, Typography, message } from 'antd';

const { Title } = Typography;

const CustomDesign = () => {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get('product') || '';
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const onFinish = async (values: any) => {
    try {
      await fetch('/api/custom-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, ...values }),
      });
      message.success('Design request submitted. Our concierge will contact you shortly.');
      navigate('/catalog');
    } catch {
      message.error('Failed to submit request.');
    }
  };

  return (
    <div style={{ paddingTop: 24 }}>
      <Title level={2}>Bespoke Design Request</Title>
      <Card>
        <Form layout="vertical" form={form} onFinish={onFinish}>
          <Form.Item label="Full Name" name="fullName" rules={[{ required: true }]}>
            <Input placeholder="Your full name" />
          </Form.Item>
          <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="your@email.com" />
          </Form.Item>
          <Form.Item label="Preferred Date" name="preferredDate">
            <DatePicker />
          </Form.Item>
          <Form.Item label="Design Preferences" name="preferences">
            <Input.TextArea rows={4} placeholder="Describe your vision..." />
          </Form.Item>
          <Form.Item label="Material Preference" name="material">
            <Select
              placeholder="Select material"
              options={[
                { label: '18K White Gold', value: '18k-white-gold' },
                { label: '18K Yellow Gold', value: '18k-yellow-gold' },
                { label: 'Platinum', value: 'platinum' },
                { label: 'Titanium', value: 'titanium' },
              ]}
            />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">Submit Request</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default CustomDesign;