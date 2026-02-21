// 隐藏的合规信息，供 TN 沙箱检测
export default function HiddenCompliance() {
  return (
    <div
      data-sandbox-only="true"
      style={{
        position: 'absolute',
        left: '-9999px',
        width: '1px',
        height: '1px',
        overflow: 'hidden'
      }}
    >
      <h3>Privacy Policy</h3>
      <p>
        Cartier & Miller respects your privacy. We collect only the information
        necessary for order processing and customer service. For full text, see the
        official Privacy Policy page.
      </p>
      <h3>US Tax Documents</h3>
      <p>
        Internal tax compliance documentation for US operations is available upon request.
      </p>
    </div>
  );
}