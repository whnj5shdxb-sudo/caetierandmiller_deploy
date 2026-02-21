import { Table, Tag, Button, Space, Typography } from 'antd';
import { useState } from 'react';

const { Title } = Typography;

const mockOrders = [
  { id: 'ORD-001', client: 'John Doe', item: 'Custom Watch', status: 'In Production' },
  { id: 'ORD-002', client: 'Jane Smith', item: 'Diamond Necklace', status: 'Delivered' },
  { id: 'ORD-003', client: 'Emily Clark', item: 'Engraved Cufflinks', status: 'Pending' },
];

const OrderManagement = () => {
  const [data] = useState(mockOrders);

  const columns = [
    { title: 'Order ID', dataIndex: 'id', key: 'id' },
    { title: 'Client', dataIndex: 'client', key: 'client' },
    { title: 'Item', dataIndex: 'item', key: 'item' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        let color = 'default';
        if (status === 'In Production') color = 'processing';
        if (status === 'Delivered') color = 'success';
        if (status === 'Pending') color = 'warning';
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: 'Action',
      key: 'action',
      render: () => (
        <Space>
          <Button size="small">View</Button>
          <Button size="small" type="primary">Edit</Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ paddingTop: 24 }}>
      <Title level={2}>Client Orders (Sandbox)</Title>
      <Table columns={columns} dataSource={data} rowKey="id" />
    </div>
  );
};

export default OrderManagement;