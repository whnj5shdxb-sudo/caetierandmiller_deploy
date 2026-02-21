import { Row, Col, Card, Typography, Image, Input } from 'antd';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { products } from '@/data/products';

const { Title } = Typography;

const Catalog = () => {
  const [search, setSearch] = useState('');
  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ paddingTop: 24 }}>
      <Title level={2}>Bespoke Catalogue</Title>
      <Input.Search
        placeholder="Search for a piece..."
        allowClear
        style={{ marginBottom: 16 }}
        onChange={(e) => setSearch(e.target.value)}
      />
      <Row gutter={[16, 16]}>
        {filtered.map(product => (
          <Col xs={24} sm={12} md={8} key={product.id}>
            <Card
              cover={<Image alt={product.name} src={product.image} />}
              actions={[
                <Link key="view" to={`/product/${product.id}`}>View Details</Link>,
                <Link key="design" to={`/custom?product=${product.id}`}>Customize</Link>,
              ]}
            >
              <Card.Meta title={product.name} description={`${product.price} USD`} />
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default Catalog;