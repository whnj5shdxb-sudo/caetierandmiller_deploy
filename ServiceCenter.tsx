import { Typography, List, Tag } from 'antd';

const { Title } = Typography;

const ServiceCenter = () => {
  const conversations = [
    { id: 'C-1001', client: 'John Doe', lastMessage: 'Can I change the engraving?', unread: 2 },
    { id: 'C-1002', client: 'Jane Smith', lastMessage: 'Thank you for the excellent service!', unread: 0 },
  ];

  return (
    <div style={{ paddingTop: 24 }}>
      <Title level={2}>Concierge Service Center (Sandbox)</Title>
      <List
        itemLayout="horizontal"
        dataSource={conversations}
        renderItem={item => (
          <List.Item>
            <List.Item.Meta
              title={`${item.client}`}
              description={item.lastMessage}
            />
            {item.unread > 0 && <Tag color="red">{item.unread} unread</Tag>}
          </List.Item>
        )}
      />
    </div>
  );
};

export default ServiceCenter;