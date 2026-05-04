import { useEffect, useState } from "react";
import { Row, Col, Card, Statistic, Spin, Tag, message, Tabs, Typography, Space } from "antd";
import {
  DollarOutlined,
  FileTextOutlined,
  CalendarOutlined,
  UserOutlined,
  AppstoreOutlined,
  MessageOutlined,
  PieChartOutlined,
  BarChartOutlined,
  RiseOutlined
} from "@ant-design/icons";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, BarChart, Bar, Cell, AreaChart, Area
} from "recharts";
import dayjs from "dayjs";
import reportApi from "../api/reportApi";

const { Title, Text } = Typography;

export default function ReportDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      const res = await reportApi.getDashboard();
      // Đảm bảo lấy đúng data theo cấu trúc JSON bạn đã cung cấp
      setData(res.data.data || res.data);
    } catch (err) {
      message.error("Không tải được báo cáo hệ thống");
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) return <Spin fullscreen tip="Đang truy xuất báo cáo..." />;

  // Xử lý dữ liệu biểu đồ
  const revenueData = data.revenue7Days?.map(item => ({
    ...item,
    date: dayjs(item.date).format("DD/MM")
  }));

  const tabItems = [
    {
      key: '1',
      label: <Space><RiseOutlined /> Tổng quan kinh doanh</Space>,
      children: (
        <div style={{ animation: 'fadeIn 0.5s' }}>
          <Row gutter={[20, 20]}>
            <Col xs={24} md={8}>
              <Card bordered={false} className="stat-card">
                <Statistic
                  title="Doanh thu lũy kế"
                  value={Number(data.invoiceStats.totalRevenue)}
                  prefix={<DollarOutlined />}
                  suffix="₫"
                  valueStyle={{ color: '#eb2f96' }}
                />
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card bordered={false} className="stat-card">
                <Statistic
                  title="Tổng hóa đơn hệ thống"
                  value={data.invoiceStats.totalInvoices}
                  prefix={<FileTextOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card bordered={false} className="stat-card">
                <Statistic
                  title="Hóa đơn phát sinh hôm nay"
                  value={data.todayInvoices}
                  prefix={<FileTextOutlined color="#eb2f96" />}
                  valueStyle={{ color: '#722ed1' }}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
            <Col span={24}>
              <Card title="Phân tích tăng trưởng doanh thu (7 ngày)" bordered={false} style={{ borderRadius: 16 }}>
                <ResponsiveContainer width="100%" height={350}>
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#eb2f96" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#eb2f96" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                    <Area type="monotone" dataKey="revenue" stroke="#eb2f96" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>
        </div>
      )
    },
    {
      key: '2',
      label: <Space><BarChartOutlined /> Hiệu suất Dịch vụ & Khách hàng</Space>,
      children: (
        <div style={{ animation: 'fadeIn 0.5s' }}>
          <Row gutter={[20, 20]}>
            <Col xs={24} md={6}>
              <Card bordered={false} className="stat-card">
                <Statistic title="Khách hàng" value={data.totalCustomers} prefix={<UserOutlined />} />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card bordered={false} className="stat-card">
                <Statistic title="Danh mục dịch vụ" value={data.totalServices} prefix={<AppstoreOutlined />} />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card bordered={false} className="stat-card">
                <Statistic title="Lịch hẹn hôm nay" value={data.todayAppointments} prefix={<CalendarOutlined />} color="#eb2f96" />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card bordered={false} className="stat-card">
                <Statistic title="Phản hồi tích cực" value={data.totalFeedbacks} prefix={<MessageOutlined />} />
              </Card>
            </Col>
          </Row>

          <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
            <Col xs={24} md={12}>
              <Card title="Xếp hạng dịch vụ (Theo lượt bán)" bordered={false} style={{ borderRadius: 16 }}>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.topServices} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Bar dataKey="sold" fill="#722ed1" radius={[0, 10, 10, 0]} barSize={20}>
                      {data.topServices.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? '#eb2f96' : '#f85eb5'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card title="Tỷ trọng trạng thái hóa đơn" bordered={false} style={{ borderRadius: 16 }}>
                <div style={{ padding: '20px 0' }}>
                  {data.invoiceStatus.map((item) => (
                    <div key={item.status} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, padding: '12px', background: '#fff9fb', borderRadius: 12 }}>
                      <Text strong>{item.status === 'paid' ? 'Đã thanh toán' : 'Chờ xử lý'}</Text>
                      <Tag color={item.status === 'paid' ? 'green' : 'orange'} style={{ borderRadius: 6 }}>
                        {item.count} hóa đơn
                      </Tag>
                    </div>
                  ))}
                </div>
              </Card>
            </Col>
          </Row>
        </div>
      )
    }
  ];

  return (
    <div style={{ background: '#fdfdfd', minHeight: '100vh' ,padding:'25px'}}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ color: '#262626', marginBottom: 8 }}>Báo cáo hệ thống</Title>
        <Text type="secondary">Dữ liệu phân tích chi tiết cho HighSkin Spa cập nhật đến {dayjs().format("DD/MM/YYYY")}</Text>
      </div>

      <Tabs 
        defaultActiveKey="1" 
        items={tabItems} 
        className="custom-tabs"
        size="large"
      />

      <style>{`
        .stat-card {
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(235, 47, 150, 0.05);
          transition: transform 0.3s;
        }
        .stat-card:hover {
          transform: translateY(-5px);
        }
        .custom-tabs .ant-tabs-tab-btn {
          font-weight: 600 !important;
        }
        .custom-tabs .ant-tabs-ink-bar {
          background: #eb2f96 !important;
          height: 3px !important;
        }
        .custom-tabs .ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn {
          color: #eb2f96 !important;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
} 