import { useParams, Link } from 'react-router-dom';
import { products } from '@/data/products';
import { Row, Col, Typography, Image, Button, Descriptions } from 'antd';

const { Title, Paragraph } = Typography;

const ProductDetail = () => {
  const { id } = useParams();
  const product = products.find(p => p.id === id);
  if (!product) return <div>Product not found</div>;

  return (
    <Row gutter={[24, 24]} style={{ paddingTop: 24 }}>
      <Col xs={24} md={12}>
        <Image src={product.image} alt={product.name} />
      </Col>
      <Col xs={24} md={12}>
        <Title level={2}>{product.name}</Title>
        <Paragraph>{product.description}</Paragraph>
        <Descriptions bordered column={1}>
          <Descriptions.Item label="Price">{product.price} USD</Descriptions.Item>
          <Descriptions.Item label="Material">{product.material}</Descriptions.Item>
          <Descriptions.Item label="Delivery">6‑8 weeks</Descriptions.Item>
        </Descriptions>
        <div style={{ marginTop: 16 }}>
          <Link to={`/custom?product=${product.id}`}>
            <Button type="primary">Start Bespoke Design</Button>
          </Link>
        </div>
      </Col>
    </Row>
  );
};

export default ProductDetail;