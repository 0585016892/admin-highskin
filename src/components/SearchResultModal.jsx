import React from "react";
import { Modal, Descriptions, Tag, Spin, Typography, Avatar, Space, Button, Divider, Row, Col } from "antd";
import { 
  User, Sparkles, Receipt, Phone, Mail, DollarSign, 
  Calendar, Copy, ExternalLink, ArrowRight, ShieldCheck 
} from "lucide-react";

const { Text, Title } = Typography;

export default function SearchResultModal({ open, onClose, loading, type, data }) {
  
  const getTheme = () => {
    switch (type) {
      case "customer": return { color: "#eb2f96", bg: "#fff0f6", title: "Thông tin khách hàng", icon: <User size={20} /> };
      case "service": return { color: "#722ed1", bg: "#f9f0ff", title: "Chi tiết dịch vụ", icon: <Sparkles size={20} /> };
      case "invoice": return { color: "#2f54eb", bg: "#f0f5ff", title: "Thông tin hóa đơn", icon: <Receipt size={20} /> };
      default: return { color: "#666", bg: "#f5f5f5", title: "Chi tiết", icon: null };
    }
  };

  const theme = getTheme();

  const renderContent = () => {
    if (!data) return null;

    switch (type) {
      case "customer":
        return (
          <div className="content-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24, gap: 20 }}>
              <Avatar 
                size={84} 
                src={`https://api.dicebear.com/7.x/micah/svg?seed=${data.full_name}`}
                style={{ 
                  border: `4px solid ${theme.bg}`, 
                  boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
                  background: '#fff'
                }}
              />
              <div style={{ flex: 1 }}>
                <Title level={3} style={{ margin: 0 }}>{data.full_name}</Title>
                <Space style={{ marginTop: 4 }}>
                  <Tag bordered={false} color="magenta" style={{ borderRadius: 6 }}>Thành viên VIP</Tag>
                  <Text type="secondary" style={{ fontSize: 13 }}>ID: #{data.id}</Text>
                </Space>
              </div>
              <Button type="primary" shape="round" icon={<ArrowRight size={14} />} style={{ background: theme.color }}>
                Xem hồ sơ đầy đủ
              </Button>
            </div>

            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div className="info-card">
                  <Text type="secondary" size="small"><Phone size={12} /> Số điện thoại</Text>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>{data.phone}</div>
                </div>
              </Col>
              <Col span={12}>
                <div className="info-card">
                  <Text type="secondary" size="small"><Mail size={12} /> Email</Text>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>{data.email || 'N/A'}</div>
                </div>
              </Col>
            </Row>

            <Divider dashed />

            <Row gutter={16} align="middle">
              <Col span={12}>
                <StatisticMini label="Tổng số đơn" value={data.totalInvoices || 0} suffix="Đơn" />
              </Col>
              <Col span={12}>
                <div style={{ textAlign: 'right' }}>
                  <Text type="secondary">Tổng chi tiêu</Text>
                  <div style={{ fontSize: 24, fontWeight: 800, color: theme.color }}>
                    {Number(data.totalSpent || 0).toLocaleString()}₫
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        );

      case "service":
        return (
          <div className="content-fade-in">
            <div style={{ background: theme.bg, padding: '24px', borderRadius: '16px', marginBottom: 24 }}>
               <Text strong style={{ color: theme.color, textTransform: 'uppercase', fontSize: 11, letterSpacing: 1 }}>
                 HighSkin Clinic Service
               </Text>
               <Title level={3} style={{ margin: '8px 0 0' }}>{data.name}</Title>
            </div>
            
            <Descriptions column={1} layout="horizontal" className="modern-descriptions">
              <Descriptions.Item label={<Space><DollarSign size={16}/> Đơn giá</Space>}>
                <Text strong style={{ fontSize: 22, color: '#333' }}>
                  {Number(data.price).toLocaleString()}₫
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label={<Space><ShieldCheck size={16}/> Mô tả</Space>}>
                <div style={{ color: '#595959', lineHeight: 1.6 }}>
                   {data.description || 'Dịch vụ này hiện đang được cập nhật thêm thông tin kỹ thuật.'}
                </div>
              </Descriptions.Item>
            </Descriptions>
          </div>
        );

      case "invoice":
        return (
          <div className="content-fade-in">
            <div className="invoice-header">
                <Text strong type="secondary">HÓA ĐƠN GIAO DỊCH</Text>
                <Title level={2} style={{ margin: '4px 0' }}>#INV-{data.id}</Title>
                <Tag color={data.payment_status === 'paid' ? 'success' : 'warning'} bordered={false} style={{ padding: '2px 16px', borderRadius: '20px' }}>
                  {data.payment_status === 'paid' ? 'HOÀN TẤT' : 'CHỜ THANH TOÁN'}
                </Tag>
            </div>

            <div className="invoice-details">
              <div className="detail-row">
                <Text type="secondary">Khách hàng</Text>
                <Text strong>{data.customer_name}</Text>
              </div>
              <div className="detail-row">
                <Text type="secondary">Ngày tạo</Text>
                <Text>{new Date().toLocaleDateString('vi-VN')}</Text>
              </div>
              <Divider style={{ margin: '16px 0' }} />
              <div className="detail-row">
                <Title level={4} style={{ margin: 0 }}>Tổng số tiền</Title>
                <Title level={3} style={{ margin: 0, color: theme.color }}>
                  {Number(data.total_amount).toLocaleString()}₫
                </Title>
              </div>
            </div>
            
            <Button block type="dashed" icon={<Copy size={14}/>} style={{ marginTop: 16 }}>
              Sao chép thông tin hóa đơn
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={600}
      centered
      closeIcon={null}
      bodyStyle={{ padding: 0, overflow: 'hidden', borderRadius: '16px' }}
    >
      {/* Custom Title Bar */}
      <div style={{ 
        padding: '16px 24px', 
        borderBottom: '1px solid #f0f0f0', 
        display: 'flex', 
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#fff'
      }}>
        <Space size={12}>
          <div style={{ 
            width: 36, height: 36, borderRadius: '10px', 
            background: theme.bg, color: theme.color,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {theme.icon}
          </div>
          <Text strong style={{ fontSize: 16 }}>{theme.title}</Text>
        </Space>
        <Button type="text" onClick={onClose} shape="circle" style={{ color: '#bfbfbf' }}>✕</Button>
      </div>

      <div style={{ padding: '32px', minHeight: 250 }}>
        {loading ? (
          <div style={{ height: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <Spin size="large" />
            <Text type="secondary">Đang kết nối cơ sở dữ liệu...</Text>
          </div>
        ) : (
          renderContent()
        )}
      </div>

      <style>{`
        .content-fade-in {
          animation: slideUp 0.4s ease-out;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .info-card {
          background: #fafafa;
          padding: 16px;
          border-radius: 12px;
          border: 1px solid #f0f0f0;
        }
        .modern-descriptions .ant-descriptions-item-label {
          color: #8c8c8c !important;
          font-weight: 400 !important;
          background: transparent !important;
        }
        .invoice-header {
          text-align: center;
          margin-bottom: 32px;
        }
        .invoice-details {
          background: #f8f9ff;
          padding: 24px;
          border-radius: 16px;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
      `}</style>
    </Modal>
  );
}

// Component phụ cho hiển thị số liệu nhỏ
const StatisticMini = ({ label, value, suffix }) => (
  <div>
    <Text type="secondary" style={{ fontSize: 12 }}>{label}</Text>
    <div style={{ fontSize: 18, fontWeight: 700 }}>
      {value} <span style={{ fontSize: 12, color: '#bfbfbf' }}>{suffix}</span>
    </div>
  </div>
);