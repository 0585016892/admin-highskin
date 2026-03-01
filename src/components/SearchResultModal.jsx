import { Modal, Descriptions, Tag, Spin, Typography, Avatar, Space, Divider } from "antd";
import { User, Sparkles, Receipt, Phone, Mail, DollarSign, Calendar } from "lucide-react";

const { Text, Title } = Typography;

export default function SearchResultModal({ open, onClose, loading, type, data }) {
  
  const getHeaderInfo = () => {
    switch (type) {
      case "customer": return { icon: <User size={24} color="#eb2f96" />, title: "Hồ sơ khách hàng", color: "#eb2f96" };
      case "service": return { icon: <Sparkles size={24} color="#722ed1" />, title: "Thông tin dịch vụ", color: "#722ed1" };
      case "invoice": return { icon: <Receipt size={24} color="#2f54eb" />, title: "Chi tiết hóa đơn", color: "#2f54eb" };
      default: return { icon: null, title: "Chi tiết", color: "#666" };
    }
  };

  const header = getHeaderInfo();

  const renderContent = () => {
    if (!data) return null;

    switch (type) {
      case "customer":
        return (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24, gap: 20 }}>
              <Avatar 
                size={80} 
                src={`https://api.dicebear.com/7.x/micah/svg?seed=${data.full_name}`}
                style={{ border: '3px solid #fff0f6', boxShadow: '0 4px 10px rgba(235, 47, 150, 0.2)' }}
              />
              <div>
                <Title level={4} style={{ margin: 0 }}>{data.full_name}</Title>
                <Tag color="magenta" style={{ marginTop: 4 }}>Khách hàng thân thiết</Tag>
              </div>
            </div>
            <Descriptions bordered column={2} labelStyle={{ fontWeight: 600, background: '#fff9fb' }}>
              <Descriptions.Item label={<Space><Phone size={14}/> SĐT</Space>}>{data.phone}</Descriptions.Item>
              <Descriptions.Item label={<Space><Mail size={14}/> Email</Space>}>{data.email || 'Chưa cập nhật'}</Descriptions.Item>
              <Descriptions.Item label={<Space><Receipt size={14}/> Tổng hoá đơn</Space>}>
                <Text strong color="blue">{data.totalInvoices}</Text> đơn
              </Descriptions.Item>
              <Descriptions.Item label={<Space><DollarSign size={14}/> Tổng chi tiêu</Space>}>
                <Text strong style={{ color: '#52c41a', fontSize: 16 }}>
                  {Number(data.totalSpent).toLocaleString()}₫
                </Text>
              </Descriptions.Item>
            </Descriptions>
          </div>
        );

      case "service":
        return (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ background: 'linear-gradient(135deg, #f9f0ff 0%, #fff 100%)', padding: 20, borderRadius: 12, marginBottom: 20 }}>
               <Title level={4} style={{ color: '#722ed1', margin: 0 }}>{data.name}</Title>
               <Text type="secondary">Dịch vụ cao cấp tại HighSkin</Text>
            </div>
            <Descriptions bordered column={1} labelStyle={{ fontWeight: 600, width: 150 }}>
              <Descriptions.Item label="Giá dịch vụ">
                <Text strong style={{ fontSize: 20, color: '#eb2f96' }}>
                  {Number(data.price).toLocaleString()}₫
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Mô tả chi tiết">
                {data.description || 'Đang cập nhật nội dung mô tả...'}
              </Descriptions.Item>
            </Descriptions>
          </div>
        );

      case "invoice":
        return (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <Text type="secondary">Mã hóa đơn</Text>
                <Title level={3} style={{ margin: '4px 0' }}>#INV-{data.id}</Title>
                <Tag color={data.payment_status === 'paid' ? 'green' : 'volcano'} style={{ borderRadius: 10, padding: '2px 12px' }}>
                  {data.payment_status === 'paid' ? 'ĐÃ THANH TOÁN' : 'CHỜ THU TIỀN'}
                </Tag>
            </div>
            <Descriptions bordered column={2} labelStyle={{ fontWeight: 600 }}>
              <Descriptions.Item label="Khách hàng" span={2}>
                <Text strong>{data.customer_name}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Phương thức">
                <Tag icon={<DollarSign size={12}/>}>Chuyển khoản / Tiền mặt</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Thời gian">
                {new Date().toLocaleDateString('vi-VN')}
              </Descriptions.Item>
              <Descriptions.Item label="Tổng cộng" span={2}>
                <Text strong style={{ fontSize: 22, color: '#eb2f96' }}>
                  {Number(data.total_amount).toLocaleString()}₫
                </Text>
              </Descriptions.Item>
            </Descriptions>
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
      width={700}
      centered
      title={
        <Space style={{ paddingBottom: 10 }}>
          {header.icon}
          <Text strong style={{ fontSize: 18 }}>{header.title}</Text>
        </Space>
      }
      bodyStyle={{ paddingTop: 20 }}
    >
      <div style={{ minHeight: 200, display: 'flex', flexDirection: 'column', justifyContent: loading ? 'center' : 'flex-start' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Spin size="large" tip="Đang truy xuất dữ liệu..." />
          </div>
        ) : (
          renderContent()
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .ant-descriptions-item-label {
          background-color: #fafafa !important;
        }
      `}</style>
    </Modal>
  );
}