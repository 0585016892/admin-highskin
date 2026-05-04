import { useEffect, useState } from "react";
import { Row, Col, Card, Statistic, Spin, message, Tag, Typography, Space } from "antd";
import {
  CalendarOutlined,
  DollarOutlined,
  UserOutlined,
  CheckCircleOutlined,
  StarOutlined,
  SolutionOutlined
} from "@ant-design/icons";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import dayjs from "dayjs";
import dashboardApi from "../api/dashboardApi";

const { Title, Text } = Typography;

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await dashboardApi.getDashboard();
      // Theo cấu trúc JSON bạn gửi: res.data.data
      setData(res.data.data);
    } catch (err) {
      message.error("Không tải được dữ liệu dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return <Spin fullscreen tip="Đang tải dữ liệu làm đẹp..." />;
  }

  // Format ngày cho biểu đồ doanh thu
  const chartData = data.revenue7Days?.map(item => ({
    ...item,
    formattedDate: dayjs(item.date).format("DD/MM")
  }));

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>Chào mừng trở lại! ✨</Title>
        <Text type="secondary">Dưới đây là tình hình hoạt động của HighSkin Spa hôm nay.</Text>
      </div>

      {/* ===== THỐNG KÊ NHANH ===== */}
      <Row gutter={[20, 20]}>
        {[
          { title: "Lịch hẹn hôm nay", value: data.todayAppointments, icon: <CalendarOutlined />, color: "#722ed1" },
          { title: "Khách hàng mới", value: data.totalCustomers, icon: <UserOutlined />, color: "#2f54eb" },
          { title: "Hóa đơn mới", value: data.todayInvoices, icon: <SolutionOutlined />, color: "#eb2f96" },
          { title: "Doanh thu (VNĐ)", value: Number(data.invoiceStats.totalRevenue), icon: <DollarOutlined />, color: "#52c41a", isMoney: true },
        ].map((item, idx) => (
          <Col xs={24} sm={12} md={6} key={idx}>
            <Card bordered={false} style={{ borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
              <Statistic
                title={<Text strong type="secondary">{item.title}</Text>}
                value={item.value}
                valueStyle={{ color: item.color, fontWeight: 700 }}
                prefix={item.icon}
                formatter={(val) => item.isMoney ? val.toLocaleString() : val}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        {/* Doanh thu 7 ngày */}
        <Col xs={24} lg={16}>
          <Card 
            title={<Space><DollarOutlined /> Doanh thu gần đây</Space>} 
            bordered={false} 
            style={{ borderRadius: '16px' }}
          >
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="formattedDate" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `${val/1000}k`} />
                <Tooltip 
                  formatter={(val) => [val.toLocaleString() + " ₫", "Doanh thu"]}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#eb2f96"
                  strokeWidth={4}
                  dot={{ r: 6, fill: "#eb2f96", strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* Trạng thái hoá đơn & Dịch vụ phổ biến */}
        <Col xs={24} lg={8}>
          <Card 
            title={<Space><CheckCircleOutlined /> Trạng thái hóa đơn</Space>} 
            bordered={false} 
            style={{ borderRadius: '16px', height: '100%' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {data.invoiceStatus?.map((item) => (
                <div key={item.status} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: '#fcfcfc', borderRadius: '12px' }}>
                  <Space>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.status === 'paid' ? '#52c41a' : '#faad14' }} />
                    <Text strong>{item.status === 'paid' ? 'Đã thanh toán' : 'Chờ thu tiền'}</Text>
                  </Space>
                  <Tag color={item.status === 'paid' ? 'green' : 'gold'} style={{ borderRadius: '6px', margin: 0 }}>
                    {item.count} đơn
                  </Tag>
                </div>
              ))}
            </div>
            
            <Divider />
            
            <div style={{ textAlign: 'center' }}>
                <Statistic title="Tổng dịch vụ hiện có" value={data.totalServices} prefix={<StarOutlined />} />
            </div>
          </Card>
        </Col>
      </Row>

    </div>
  );
}

// Thêm Divider nếu chưa có từ Antd
const Divider = () => <div style={{ height: '1px', background: '#f0f0f0', margin: '20px 0' }} />;