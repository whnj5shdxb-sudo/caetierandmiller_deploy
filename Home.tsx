import { Card, Row, Col, Typography, Button, Divider } from 'antd';
import { Link } from 'react-router-dom';
import { SketchOutlined, AuditOutlined, ShoppingOutlined, RightOutlined, SettingOutlined } from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

const Home = () => {
  return (
    <div style={{ marginTop: -24 }}>
      {/* Hero Section */}
      <div style={{ height: '80vh', display: 'flex', background: '#0a0a0a', color: '#fff', position: 'relative', overflow: 'hidden' }}>
        <Row style={{ width: '100%' }}>
            <Col xs={24} md={10} style={{ padding: '0 64px', display: 'flex', flexDirection: 'column', justifyContent: 'center', zIndex: 2 }}>
                <div style={{ position: 'absolute', top: 24, right: 24 }}>
                  <Link to="/login">
                    <Button icon={<SettingOutlined />} type="text" style={{ color: '#D4AF37', borderColor: '#D4AF37' }}>Admin</Button>
                  </Link>
                </div>
                <Text style={{ color: '#D4AF37', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 16 }}>Est. 1988</Text>
                <Title level={1} style={{ color: '#fff', fontSize: 56, fontFamily: 'serif', margin: '0 0 24px 0', lineHeight: 1.1 }}>
                    Exquisite <br/>
                    <span style={{ color: '#D4AF37' }}>Bespoke Luxury</span>
                </Title>
                <Paragraph style={{ color: 'rgba(255,255,255,0.7)', fontSize: 18, marginBottom: 40, maxWidth: 400 }}>
                    Discover meticulously handcrafted pieces tailored exclusively for you. From haute horlogerie to custom jewelry, experience timeless elegance.
                </Paragraph>
                <Link to="/catalog">
                    <Button type="primary" size="large" style={{ background: '#D4AF37', borderColor: '#D4AF37', color: '#000', height: 50, padding: '0 40px', fontSize: 16 }}>
                        Explore Catalogue
                    </Button>
                </Link>
            </Col>
            <Col xs={24} md={14} style={{ height: '100%' }}>
                <div style={{ 
                    width: '100%', 
                    height: '100%', 
                    backgroundImage: 'url("https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=2075&auto=format&fit=crop")',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative'
                }}>
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, #0a0a0a 0%, transparent 50%)' }}></div>
                </div>
            </Col>
        </Row>
      </div>

      {/* Services Section */}
      <section style={{ padding: '80px 0', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <Title level={2} style={{ fontFamily: 'serif' }}>Our Expertise</Title>
            <Divider style={{ width: 60, minWidth: 60, margin: '16px auto', borderTop: '2px solid #D4AF37' }} />
        </div>
        
        <Row gutter={[48, 48]}>
          <Col xs={24} md={8}>
            <Card bordered={false} style={{ textAlign: 'center', boxShadow: 'none' }}>
              <SketchOutlined style={{ fontSize: 48, color: '#D4AF37', marginBottom: 24 }} />
              <Title level={4} style={{ fontFamily: 'serif' }}>Bespoke Design</Title>
              <Paragraph type="secondary">
                Collaborate with our master artisans to create a one‑of‑a‑kind piece that tells your unique story.
              </Paragraph>
              <Link to="/custom"><Button type="link" style={{ color: '#D4AF37' }}>Start Designing <RightOutlined /></Button></Link>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card bordered={false} style={{ textAlign: 'center', boxShadow: 'none' }}>
              <AuditOutlined style={{ fontSize: 48, color: '#D4AF37', marginBottom: 24 }} />
              <Title level={4} style={{ fontFamily: 'serif' }}>Private Consultation</Title>
              <Paragraph type="secondary">
                Schedule a private viewing or consultation with our experts in our exclusive VIP lounges.
              </Paragraph>
              <Link to="/contact"><Button type="link" style={{ color: '#D4AF37' }}>Contact Us <RightOutlined /></Button></Link>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card bordered={false} style={{ textAlign: 'center', boxShadow: 'none' }}>
              <ShoppingOutlined style={{ fontSize: 48, color: '#D4AF37', marginBottom: 24 }} />
              <Title level={4} style={{ fontFamily: 'serif' }}>Global Delivery</Title>
              <Paragraph type="secondary">
                Secure, insured worldwide shipping ensures your precious acquisitions arrive safely.
              </Paragraph>
              <Link to="/catalog"><Button type="link" style={{ color: '#D4AF37' }}>View Collection <RightOutlined /></Button></Link>
            </Card>
          </Col>
        </Row>
      </section>
    </div>
  );
};

export default Home;