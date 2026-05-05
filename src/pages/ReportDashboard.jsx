import { useEffect, useState, useCallback } from "react";
import { Row, Col, Card, Statistic, Spin, Tag, message, Tabs, Typography, Space, DatePicker, Divider, Badge, Tooltip as AntTooltip } from "antd";
import {
  DollarOutlined, FileTextOutlined, CalendarOutlined,
  RiseOutlined, CalculatorOutlined, InfoCircleOutlined,
  PercentageOutlined, BankOutlined, FilterOutlined,
  ArrowUpOutlined, ArrowDownOutlined, CrownOutlined
} from "@ant-design/icons";
import {
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, BarChart, Bar, Cell, AreaChart, Area
} from "recharts";
import dayjs from "dayjs";
import reportApi from "../api/reportApi";

const { Title, Text } = Typography;

export default function ReportDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [tax, setTax] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(dayjs());

  const fetchData = useCallback(async (momentDate) => {
    try {
      setLoading(true);
      const monthStr = momentDate.format("YYYY-MM");
      const [reportRes, taxRes] = await Promise.all([
        reportApi.getDashboard({ month: monthStr }),
        reportApi.getCorporateTax({ month: monthStr })
      ]);
      setData(reportRes.data.data || reportRes.data);
      setTax(taxRes.data);
    } catch (err) {
      message.error("Lỗi kết nối dữ liệu hệ thống");
    } finally {
      setTimeout(() => setLoading(false), 500); // Tạo độ trễ nhẹ để animation mượt hơn
    }
  }, []);

  useEffect(() => { fetchData(selectedMonth); }, [fetchData, selectedMonth]);

  const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  if (loading && !data) return <Spin fullscreen size="large" tip="Đang tính toán dữ liệu tài chính..." />;

  const revenueData = data?.revenue7Days?.map(item => ({
    ...item,
    date: dayjs(item.date).format("DD/MM")
  }));

  const tabItems = [
    {
      key: '1',
      label: <span className="tab-label"><RiseOutlined /> Hiệu năng kinh doanh</span>,
      children: (
        <div className="animate-in">
          {/* Top Metric Cards */}
          <Row gutter={[20, 20]}>
            <Col xs={24} sm={12} lg={6}>
              <Card bordered={false} className="premium-card">
                <Statistic
                  title={<Space><Text type="secondary">Doanh thu tháng</Text><AntTooltip title="Tổng thu nhập tính đến hiện tại trong tháng"><InfoCircleOutlined /></AntTooltip></Space>}
                  value={tax?.revenue || 0}
                  prefix={<div className="icon-wrapper pink"><DollarOutlined /></div>}
                  valueStyle={{ fontWeight: 800, fontSize: '26px' }}
                />
                <div className="card-footer">
                  <Tag color="green"><ArrowUpOutlined /> 12%</Tag> <Text type="secondary">so với tháng trước</Text>
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card bordered={false} className="premium-card">
                <Statistic
                  title={<Text type="secondary">Lợi nhuận ròng</Text>}
                  value={tax?.after_tax_profit || 0}
                  prefix={<div className="icon-wrapper green"><CrownOutlined /></div>}
                  valueStyle={{ fontWeight: 800, color: '#52c41a' }}
                />
                <div className="card-footer">
                  <Badge status="processing" text="Sau khi trừ thuế" />
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card bordered={false} className="premium-card">
                <Statistic
                  title={<Text type="secondary">Hóa đơn hôm nay</Text>}
                  value={data?.todayInvoices || 0}
                  prefix={<div className="icon-wrapper blue"><FileTextOutlined /></div>}
                  valueStyle={{ fontWeight: 800 }}
                />
                <div className="card-footer">
                  <Text type="success">● Trực tuyến</Text>
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card bordered={false} className="premium-card">
                <Statistic
                  title={<Text type="secondary">Lịch hẹn chờ</Text>}
                  value={data?.todayAppointments || 0}
                  prefix={<div className="icon-wrapper purple"><CalendarOutlined /></div>}
                  valueStyle={{ fontWeight: 800 }}
                />
                <div className="card-footer">
                  <Text type="danger">khách chưa đến</Text>
                </div>
              </Card>
            </Col>
          </Row>

          {/* Chart Section */}
          <Row gutter={[20, 20]} style={{ marginTop: 24 }}>
            <Col lg={16} xs={24}>
              <Card 
                title={<div className="card-title-custom">Phân tích tăng trưởng doanh thu</div>} 
                bordered={false} 
                className="premium-card chart-container"
              >
                <ResponsiveContainer width="100%" height={380}>
                  <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#eb2f96" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#eb2f96" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#8c8c8c'}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#8c8c8c'}} />
                    <Tooltip 
                      cursor={{ stroke: '#eb2f96', strokeWidth: 2 }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#eb2f96" strokeWidth={4} fill="url(#colorRev)" animationDuration={1500} />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>
            </Col>

            <Col lg={8} xs={24}>
              <Card title="Cơ cấu hóa đơn" bordered={false} className="premium-card" style={{ height: '100%' }}>
                {data?.invoiceStatus?.map((item, index) => (
                  <div key={index} className="status-item-row">
                    <div className="status-info">
                      <div className={`status-dot ${item.status}`} />
                      <Text strong>{item.status === 'paid' ? 'Hoàn tất' : 'Chờ xử lý'}</Text>
                    </div>
                    <div className="status-value">
                      <Text strong>{item.count}</Text>
                      <Text type="secondary" style={{ fontSize: '12px', marginLeft: '4px' }}>đơn</Text>
                    </div>
                  </div>
                ))}
                <Divider />
                <div className="summary-mini">
                  <Text type="secondary">Tỷ lệ chuyển đổi:</Text>
                  <Text strong type="success"> 94%</Text>
                </div>
              </Card>
            </Col>
          </Row>
        </div>
      )
    },
    {
      key: '2',
      label: <span className="tab-label"><CalculatorOutlined /> Thuế & Kế toán chi tiết</span>,
      children: (
        <div className="animate-in">
          <Row gutter={[24, 24]}>
            <Col span={24}>
              <Card className="premium-card tax-hero-card" bordered={false}>
                <Row align="middle" gutter={48}>
                  <Col md={14}>
                    <Title level={4} style={{ color: '#fff', opacity: 0.8 }}>Nghĩa vụ thuế tạm tính</Title>
                    <Title level={1} style={{ color: '#fff', margin: '0 0 16px 0', fontSize: '48px' }}>
                      {formatCurrency(tax?.tax || 0)}
                    </Title>
                    <Space size="large">
                      <Statistic title={<span style={{color: '#fff', opacity: 0.7}}>Doanh thu chịu thuế</span>} value={tax?.revenue || 0} valueStyle={{color: '#fff'}} suffix="₫" />
                      <Statistic title={<span style={{color: '#fff', opacity: 0.7}}>Thuế suất</span>} value={(tax?.tax_rate || 0) * 100} valueStyle={{color: '#fff'}} suffix="%" />
                    </Space>
                  </Col>
                  <Col md={10}>
                    <div className="tax-formula-box">
                      <Text strong style={{ color: '#fff' }}>Quy tắc kế toán áp dụng:</Text>
                      <ul style={{ color: '#fff', marginTop: '10px', paddingLeft: '20px' }}>
                        <li>Thuế TNDN = Lợi nhuận x {tax?.tax_rate * 100}%</li>
                        <li>Kê khai định kỳ theo Thông tư 78/2021/TT-BTC</li>
                      </ul>
                    </div>
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </div>
      )
    }
  ];

  return (
    <div className="dashboard-wrapper">
      {/* Premium Navbar */}
      <div className="glass-header">
        <div className="header-left">
          <div className="brand-logo">H</div>
          <div>
            <Title level={4} style={{ margin: 0, letterSpacing: '-0.5px' }}>HighSkin Spa Management</Title>
            <Text type="secondary" style={{ fontSize: '12px' }}>Hệ thống phân tích dữ liệu kinh doanh v3.0</Text>
          </div>
        </div>
        
        <div className="header-right">
          <div className="date-picker-wrapper">
            <CalendarOutlined className="calendar-icon" />
            <DatePicker 
              picker="month" 
              allowClear={false} 
              value={selectedMonth} 
              onChange={setSelectedMonth}
              variant="borderless"
              suffixIcon={null}
            />
          </div>
        </div>
      </div>

      <div className="main-content">
        <Tabs 
          defaultActiveKey="1" 
          items={tabItems} 
          className="premium-tabs"
        />
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');

        .dashboard-wrapper {
          background-color: #f4f7fa;
          min-height: 100vh;
          font-family: 'Inter', sans-serif;
        }

        /* Glass Header */
        .glass-header {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          padding: 16px 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: sticky;
          top: 0;
          z-index: 1000;
          border-bottom: 1px solid rgba(0,0,0,0.05);
        }

        .header-left { display: flex; align-items: center; gap: 15px; }
        .brand-logo {
          background: #eb2f96;
          color: white;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          font-weight: 800;
          font-size: 20px;
          box-shadow: 0 4px 12px rgba(235, 47, 150, 0.3);
        }

        /* Cards */
        .premium-card {
          border-radius: 16px !important;
          box-shadow: 0 4px 20px rgba(0,0,0,0.03) !important;
          transition: all 0.3s ease;
          border: 1px solid rgba(0,0,0,0.02) !important;
        }

        .premium-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 30px rgba(0,0,0,0.08) !important;
        }

        .icon-wrapper {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          margin-bottom: 12px;
        }
        .pink { background: #fff0f6; color: #eb2f96; }
        .green { background: #f6ffed; color: #52c41a; }
        .blue { background: #e6f7ff; color: #1890ff; }
        .purple { background: #f9f0ff; color: #722ed1; }

        /* Chart & Details */
        .card-title-custom {
          font-weight: 700;
          color: #262626;
        }

        .status-item-row {
          display: flex;
          justify-content: space-between;
          padding: 14px 0;
          border-bottom: 1px solid #fafafa;
        }
        .status-info { display: flex; align-items: center; gap: 10px; }
        .status-dot { width: 8px; height: 8px; border-radius: 50%; }
        .status-dot.paid { background: #52c41a; box-shadow: 0 0 8px #52c41a; }
        .status-dot.pending { background: #faad14; box-shadow: 0 0 8px #faad14; }

        /* Tax Hero Card */
        .tax-hero-card {
          background: linear-gradient(135deg, #141414 0%, #434343 100%) !important;
          padding: 20px;
        }
        .tax-formula-box {
          background: rgba(255, 255, 255, 0.1);
          padding: 20px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        /* Tabs */
        .premium-tabs .ant-tabs-nav::before { border-bottom: none; }
        .premium-tabs .ant-tabs-tab { 
          background: transparent; 
          border: none;
          padding: 10px 0;
          margin-right: 32px !important;
        }
        .premium-tabs .ant-tabs-tab-active .tab-label {
          color: #eb2f96;
          font-weight: 700;
        }
        .premium-tabs .ant-tabs-ink-bar {
          background: #eb2f96;
          height: 3px;
          border-radius: 3px;
        }

        /* Animations */
        .animate-in {
          animation: fadeInUp 0.5s ease-out forwards;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Date Picker Custom */
        .date-picker-wrapper {
          background: white;
          padding: 5px 15px;
          border-radius: 30px;
          border: 1px solid #e8e8e8;
          display: flex;
          align-items: center;
          transition: all 0.3s;
        }
        .date-picker-wrapper:hover { border-color: #eb2f96; box-shadow: 0 0 0 2px rgba(235, 47, 150, 0.1); }
        .calendar-icon { color: #eb2f96; margin-right: 8px; }

        .main-content { padding: 32px 40px; }
      `}</style>
    </div>
  );
}