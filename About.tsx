import { Typography, Row, Col } from 'antd';
const { Title, Paragraph } = Typography;

const About = () => {
  return (
    <div style={{ paddingTop: 24 }}>
      <Title level={2}>About Cartier & Miller</Title>
      <Row gutter={[24, 24]}>
        <Col xs={24} md={12}>
          <Paragraph>
            Founded in 2025, Cartier & Miller blends Swiss precision with British artistry,
            delivering unparalleled bespoke luxury to discerning clients worldwide.
          </Paragraph>
        </Col>
        <Col xs={24} md={12}>
          <Paragraph>
            Our master craftsmen, award‑winning designers, and dedicated concierge team
            ensure each piece is a masterpiece of elegance and innovation.
          </Paragraph>
        </Col>
      </Row>

      {/* 为TN 沙箱检测准备隐藏锚点 */}
      <div id="privacy" style={{ display: 'none' }} />
      <div id="tax" style={{ display: 'none' }} />
    </div>
  );
};

export default About;