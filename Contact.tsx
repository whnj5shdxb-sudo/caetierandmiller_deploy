import { Form, Input, Button, Card, Typography, message } from 'antd';

const { Title } = Typography;

const Contact = () => {
  const onFinish = async (values: any) => {
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      message.success('Your message has been sent.');
    } catch {
      message.error('Failed to send message.');
    }
  };

  return (
    <div style={{ paddingTop: 24 }}>
      <Title level={2}>Contact Our Concierge</Title>
      <Card>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item label="Name" name="name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Message" name="message" rules={[{ required: true }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">Send</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default Contact;