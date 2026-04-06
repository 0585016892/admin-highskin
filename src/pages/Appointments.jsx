import React, { useEffect, useState, useCallback } from "react";
import { 
  Table, Button, Space, Tag, Modal, Form, Select, DatePicker, 
  message, Row, Col, Card, Typography, Avatar, Tooltip, Input, 
  Divider, Statistic, ConfigProvider, Badge, Empty
} from "antd";
import { 
  Sparkles, UserRound, Clock, CheckCircle2, XCircle, Edit3, 
  CalendarCheck2, Plus, UserPlus, Phone, Calendar as CalendarIcon,
  Search, Hash, ClipboardList, Trash2, FilterX
} from "lucide-react";
import dayjs from "dayjs";

import appointmentsApi from "../api/appointmentsApi";
import customerApi from "../api/customerApi";
import servicesApi from "../api/servicesApi";
import userApi from "../api/userApi";

const { Option } = Select;
const { Title, Text } = Typography;

// Cấu hình trạng thái đồng nhất toàn hệ thống
const STATUS_MAP = {
  pending: { label: "Chờ xử lý", color: "#faad14", bg: "#fffbe6", icon: <Clock size={14} /> },
  confirmed: { label: "Đã xác nhận", color: "#1890ff", bg: "#e6f7ff", icon: <CalendarCheck2 size={14} /> },
  completed: { label: "Hoàn thành", color: "#52c41a", bg: "#f6ffed", icon: <CheckCircle2 size={14} /> },
  cancelled: { label: "Đã hủy", color: "#ff4d4f", bg: "#fff1f0", icon: <XCircle size={14} /> },
};

export default function Appointments() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);
  const [staffs, setStaffs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 });
  const [filters, setFilters] = useState({ customer_name: '', status: undefined, staff_id: undefined, date: null });
  
  const [open, setOpen] = useState(false); 
  const [assignOpen, setAssignOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  
  const [form] = Form.useForm();
  const [assignForm] = Form.useForm();

  // 1. Fetch dữ liệu chính
  const fetchData = useCallback(async (page = pagination.page) => {
    try {
      setLoading(true);
      const params = { 
        page, 
        limit: pagination.limit, 
        ...filters,
        date: filters.date ? dayjs(filters.date).format('YYYY-MM-DD') : undefined 
      };
      const res = await appointmentsApi.getAll(params);
      const result = res.data?.data || res.data || [];
      setData(result);
      setPagination(prev => ({ 
        ...prev, 
        total: res.data?.total || 0,
        page: res.data?.page || page 
      }));
    } catch (err) {
      message.error("Không tải được dữ liệu lịch hẹn");
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.limit, pagination.page]);

  // 2. Load dữ liệu cho các ô Select
  const loadInitialData = async () => {
    try {
      const [c, s, u] = await Promise.all([
        customerApi.getAll({ limit: 1000 }),
        servicesApi.getAll({ status: 1, limit: 1000 }),
        userApi.getUsers({ role: "staff", limit: 1000 }),
      ]);
      setCustomers(c.data?.data || []);
      setServices(s.data?.data || []);
      setStaffs(u.data?.data || []);
    } catch (err) {
      console.error("Lỗi tải danh mục:", err);
    }
  };

  useEffect(() => { fetchData(1); }, [filters]); // Trigger khi filter thay đổi
  useEffect(() => { loadInitialData(); }, []);

  // 3. Xử lý Bộ lọc
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({ customer_name: '', status: undefined, staff_id: undefined, date: null });
  };

  // 4. Xử lý Modal Thêm/Sửa
  const openMainModal = (record = null) => {
    setEditing(record);
    setOpen(true);
    if (record) {
      form.setFieldsValue({ 
        ...record, 
        appointment_time: dayjs(record.appointment_time) 
      });
    } else {
      form.resetFields();
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = { 
        ...values, 
        appointment_time: values.appointment_time.format("YYYY-MM-DD HH:mm:ss") 
      };
      if (editing) await appointmentsApi.update(editing.id, payload);
      else await appointmentsApi.create(payload);
      
      message.success(editing ? "Cập nhật thành công" : "Đặt lịch mới thành công");
      setOpen(false);
      fetchData();
    } catch (err) {
      message.error(err.response?.data?.message || "Lỗi thao tác");
    }
  };

  // 5. Xử lý Gán nhanh nhân viên
  const openAssignModal = (record) => {
    setEditing(record);
    setAssignOpen(true);
    assignForm.setFieldsValue({ staff_id: record.staff_id || undefined });
    if (!record.staff_id) {
      message.error("Vui lòng gán nhân viên trước khi hoàn thành");
      return;
}
  };

  const handleQuickAssign = async () => {
    try {
      const { staff_id } = await assignForm.validateFields();
      await appointmentsApi.assignStaff(editing.id, staff_id);
      message.success("Đã phân công kỹ thuật viên thành công");
      setAssignOpen(false);
      fetchData();
    } catch (err) {
      message.error("Kĩ thuật viên này đã có lịch vào khung giờ này, vui lòng chọn nhân viên khác");
    }
  };

  // 6. Cấu hình cột bảng
  const columns = [
    {
      title: "KHÁCH HÀNG",
      key: "customer",
      width: 250,
      render: (_, r) => (
        <Space size="middle">
          <Badge dot status={r.status === 'pending' ? 'processing' : 'default'} offset={[-4, 38]}>
            <Avatar 
              size={48} 
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${r.customer_name}`}
              style={{ border: '2px solid #fff', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
            />
          </Badge>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Text strong style={{ fontSize: '15px', color: '#1e293b' }}>{r.customer_name}</Text>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              <Phone size={10} style={{ marginRight: 4 }} />{r.customer_phone || 'Chưa có SĐT'}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: "DỊCH VỤ & KỸ THUẬT VIÊN",
      key: "service_staff",
      render: (_, r) => (
        <div style={{ minWidth: 220 }}>
          <Space size={4} style={{ marginBottom: 6, display: 'flex' }}>
            <Sparkles size={14} color="#eb2f96" />
            <Text strong style={{ color: '#eb2f96', fontSize: '14px' }}>{r.service_name}</Text>
          </Space>
          {r.staff_name ? (
            <Tag 
              icon={<UserRound size={12} />} 
              color="blue" 
              style={{ cursor: 'pointer', borderRadius: 20, padding: '2px 12px', border: 'none', fontWeight: 500 }}
              onClick={() => openAssignModal(r)}
            >
              KTV: {r.staff_name}
            </Tag>
          ) : (
            <Button 
              type="dashed" size="small" danger icon={<UserPlus size={14} />} 
              onClick={() => openAssignModal(r)}
              style={{ borderRadius: 6, fontSize: '12px', height: '28px' }}
            >
              Chờ gán KTV
            </Button>
          )}
        </div>
      )
    },
    {
      title: "THỜI GIAN",
      dataIndex: "appointment_time",
      align: 'center',
      render: (t) => (
        <div style={{ 
          background: '#f8fafc', padding: '8px 12px', borderRadius: '12px', 
          border: '1px solid #e2e8f0', display: 'inline-block', minWidth: '100px' 
        }}>
          <Text strong style={{ color: '#0f172a', fontSize: '16px', display: 'block' }}>{dayjs(t).format("HH:mm")}</Text>
          <Text type="secondary" style={{ fontSize: '11px', textTransform: 'uppercase' }}>{dayjs(t).format("DD MMM YYYY")}</Text>
        </div>
      ),
    },
    {
      title: "TRẠNG THÁI",
      dataIndex: "status",
      render: (s) => (
        <Tag 
          style={{ 
            color: STATUS_MAP[s].color, backgroundColor: STATUS_MAP[s].bg, 
            border: 'none', borderRadius: 20, padding: '5px 15px', 
            fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6
          }}
        >
          {STATUS_MAP[s].icon}
          {STATUS_MAP[s].label}
        </Tag>
      ),
    },
  {
  title: "THAO TÁC",
  align: 'right',
  render: (_, r) => (
    <Space size="small">
      {/* 1. NÚT XÁC NHẬN (Dành cho lịch mới đặt - Pending) */}
      {r.status === "pending" && (
        <Tooltip title="Xác nhận lịch">
          <Button 
            shape="circle" icon={<CalendarCheck2 size={18} />} 
            style={{ color: '#1890ff', background: '#e6f7ff', border: 'none' }} 
            onClick={() => appointmentsApi.confirm(r.id).then(() => fetchData())} 
          />
        </Tooltip>
      )}

      {/* 2. NÚT HOÀN THÀNH (Dành cho lịch đã xác nhận - Confirmed) */}
      {/* Gọi đúng API :id/complete mày vừa viết */}
      {r.status === "confirmed" && (
        <Tooltip title="Hoàn thành & Xuất hóa đơn">
          <Button 
            shape="circle" icon={<CheckCircle2 size={18} />} 
            style={{ color: '#52c41a', background: '#f6ffed', border: 'none' }} 
            onClick={() => {
              Modal.confirm({
                title: 'Xác nhận hoàn thành trị liệu?',
                content: (
                  <div>
                    <p>Khách hàng: <b>{r.customer_name}</b></p>
                    <p>Dịch vụ: <b>{r.service_name}</b></p>
                    <p style={{ color: '#eb2f96' }}><i>Hệ thống sẽ tự động chốt hóa đơn cho dịch vụ này.</i></p>
                  </div>
                ),
                okText: 'Hoàn thành & Xuất hóa đơn',
                okButtonProps: { style: { background: '#52c41a', border: 'none' } },
                onOk: async () => {
                  try {
                    // Gọi API complete riêng của mày
                    const res = await appointmentsApi.complete(r.id); 
                    message.success(res.data?.message || "Đã hoàn tất và tạo hóa đơn!");
                    fetchData(); // Load lại bảng
                  } catch (err) {
                    message.error(err.response?.data?.message || "Lỗi khi hoàn thành");
                  }
                }
              });
            }} 
          />
        </Tooltip>
      )}

      {/* 3. NÚT SỬA */}
      <Button 
        shape="circle" icon={<Edit3 size={18} />} 
        style={{ color: '#595959', background: '#f1f5f9', border: 'none' }}
        onClick={() => openMainModal(r)} 
        disabled={["completed", "cancelled"].includes(r.status)} 
      />

      {/* 4. NÚT HỦY */}
      <Tooltip title="Hủy lịch">
        <Button 
          shape="circle" danger icon={<XCircle size={18} />} 
          style={{ background: '#fff1f0', border: 'none' }}
          onClick={() => {
            Modal.confirm({
              title: 'Xác nhận hủy lịch hẹn?',
              content: 'Hành động này không thể hoàn tác.',
              okText: 'Hủy lịch',
              okType: 'danger',
              onOk: () => appointmentsApi.cancel(r.id).then(() => fetchData())
            });
          }} 
          disabled={["cancelled", "completed"].includes(r.status)} 
        />
      </Tooltip>
    </Space>
  ),
},
  ];

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#eb2f96', borderRadius: 12 } }}>
      <div style={{ padding: '32px', background: '#f1f5f9', minHeight: '100vh' }}>
        
        {/* 1. HEADER & ACTION */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <div>
            <Title level={2} style={{ margin: 0, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px' }}>Quản Lý Lịch Hẹn</Title>
            <Text type="secondary" style={{ fontSize: '15px' }}>Theo dõi khung giờ trị liệu và điều phối nhân sự Spa</Text>
          </div>
          <Button 
            type="primary" size="large" icon={<Plus size={20} />} 
            style={{ height: 52, padding: '0 32px', fontWeight: 700, boxShadow: '0 8px 20px rgba(235, 47, 150, 0.35)' }}
            onClick={() => openMainModal()}
          >
            ĐẶT LỊCH NGAY
          </Button>
        </div>

        {/* 2. STATISTIC CARDS */}
        <Row gutter={24} style={{ marginBottom: 32 }}>
            <Col xs={12} lg={6}>
              <Card bordered={false} bodyStyle={{ padding: '20px' }} style={{ borderRadius: 20, boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
                <Statistic title={<Text type="secondary" style={{ fontSize: 13 }}>TỔNG LỊCH HẸN</Text>} value={pagination.total} prefix={<Hash size={18} style={{ marginRight: 8, color: '#64748b' }} />} valueStyle={{ fontWeight: 800 }} />
              </Card>
            </Col>
            <Col xs={12} lg={6}>
              <Card bordered={false} bodyStyle={{ padding: '20px' }} style={{ borderRadius: 20, boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
                <Statistic title={<Text type="secondary" style={{ fontSize: 13 }}>ĐANG CHỜ XỬ LÝ</Text>} value={data.filter(i => i.status === 'pending').length} valueStyle={{ color: '#faad14', fontWeight: 800 }} prefix={<Clock size={18} />} />
              </Card>
            </Col>
            <Col xs={12} lg={6}>
              <Card bordered={false} bodyStyle={{ padding: '20px' }} style={{ borderRadius: 20, boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
                <Statistic title={<Text type="secondary" style={{ fontSize: 13 }}>HẸN HÔM NAY</Text>} value={data.filter(i => dayjs(i.appointment_time).isSame(dayjs(), 'day')).length} valueStyle={{ color: '#eb2f96', fontWeight: 800 }} prefix={<CalendarIcon size={18} />} />
              </Card>
            </Col>
            <Col xs={12} lg={6}>
              <Card bordered={false} bodyStyle={{ padding: '20px' }} style={{ borderRadius: 20, background: 'linear-gradient(135deg, #eb2f96 0%, #722ed1 100%)' }}>
                <Statistic title={<Text style={{ color: '#fff', opacity: 0.8, fontSize: 13 }}>HOÀN TẤT LIỆU TRÌNH</Text>} value={data.filter(i => i.status === 'completed').length} valueStyle={{ color: '#fff', fontWeight: 800 }} />
              </Card>
            </Col>
        </Row>

        {/* 3. FILTER BAR */}
        <Card bordered={false} style={{ marginBottom: 24, borderRadius: 20, boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }} bodyStyle={{ padding: '24px' }}>
          <Row gutter={[16, 16]} align="bottom">
            <Col xs={24} md={7}>
              <div style={{ marginBottom: 8 }}><Text strong style={{ color: '#64748b', fontSize: '11px' }}>TÌM TÊN / SĐT KHÁCH</Text></div>
              <Input 
                size="large" placeholder="Nhập tên khách hàng..." prefix={<Search size={18} color="#eb2f96" />} 
                value={filters.customer_name} onChange={(e) => handleFilterChange('customer_name', e.target.value)}
              />
            </Col>
            <Col xs={12} md={4}>
              <div style={{ marginBottom: 8 }}><Text strong style={{ color: '#64748b', fontSize: '11px' }}>TRẠNG THÁI</Text></div>
              <Select size="large" placeholder="Trạng thái" style={{ width: '100%' }} allowClear value={filters.status} onChange={(v) => handleFilterChange('status', v)}>
                {Object.keys(STATUS_MAP).map(k => <Option key={k} value={k}>{STATUS_MAP[k].label}</Option>)}
              </Select>
            </Col>
            <Col xs={12} md={5}>
              <div style={{ marginBottom: 8 }}><Text strong style={{ color: '#64748b', fontSize: '11px' }}>KỸ THUẬT VIÊN</Text></div>
              <Select size="large" placeholder="Chọn KTV" style={{ width: '100%' }} allowClear showSearch optionFilterProp="children" value={filters.staff_id} onChange={(v) => handleFilterChange('staff_id', v)}>
                {staffs.map(s => <Option key={s.id} value={s.id}>{s.full_name}</Option>)}
              </Select>
            </Col>
            <Col xs={12} md={4}>
              <div style={{ marginBottom: 8 }}><Text strong style={{ color: '#64748b', fontSize: '11px' }}>NGÀY HẸN</Text></div>
              <DatePicker size="large" placeholder="Chọn ngày" style={{ width: '100%' }} value={filters.date ? dayjs(filters.date) : null} onChange={(date) => handleFilterChange('date', date)} />
            </Col>
            <Col xs={12} md={4}>
              <Button size="large" block icon={<FilterX size={18} />} onClick={resetFilters} style={{ fontWeight: 600, color: '#ef4444' }}>LÀM MỚI</Button>
            </Col>
          </Row>
        </Card>

        {/* 4. MAIN DATA TABLE */}
        <Card bordered={false} bodyStyle={{ padding: 0 }} style={{ borderRadius: 24, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}>
          <Table 
            rowKey="id" 
            loading={loading} 
            columns={columns} 
            dataSource={data} 
            locale={{ emptyText: <Empty description="Không tìm thấy lịch hẹn nào" image={Empty.PRESENTED_IMAGE_SIMPLE} /> }}
            pagination={{ 
              ...pagination, 
              style: { padding: '24px' }, 
              onChange: (p) => fetchData(p),
              showTotal: (total) => `Tổng cộng ${total} lịch hẹn`
            }}
          />
        </Card>

        {/* --- MODAL 1: THÊM / SỬA CHI TIẾT --- */}
        <Modal
          open={open}
          title={<Space><ClipboardList size={22} color="#eb2f96" /> <Text strong style={{ fontSize: 18 }}>{editing ? "Chi Tiết Lịch Hẹn" : "Đăng Ký Lịch Mới"}</Text></Space>}
          onCancel={() => setOpen(false)}
          onOk={handleSubmit}
          width={650} centered okText="Xác nhận lưu"
        >
          <Form layout="vertical" form={form} style={{ marginTop: 24 }}>
            <Form.Item name="customer_id" label={<Text strong>Khách hàng yêu cầu</Text>} rules={[{ required: true, message: 'Vui lòng chọn khách hàng' }]}>
              <Select placeholder="Tìm khách hàng từ dữ liệu..." showSearch optionFilterProp="children" size="large">
                {customers.map((c) => <Option key={c.id} value={c.id}>{c.full_name} - {c.phone}</Option>)}
              </Select>
            </Form.Item>
            <Row gutter={20}>
              <Col span={12}>
                <Form.Item name="service_id" label={<Text strong>Dịch vụ trị liệu</Text>} rules={[{ required: true, message: 'Chọn dịch vụ' }]}>
                  <Select placeholder="Chọn dịch vụ" size="large">
                    {services.map((s) => <Option key={s.id} value={s.id}>{s.name}</Option>)}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="appointment_time" label={<Text strong>Thời gian hẹn</Text>} rules={[{ required: true, message: 'Chọn giờ hẹn' }]}>
                  <DatePicker showTime style={{ width: "100%" }} format="DD/MM/YYYY HH:mm" size="large" />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item name="staff_id" label={<Text strong>Chỉ định nhân viên (Không bắt buộc)</Text>}>
              <Select allowClear placeholder="Chọn KTV phụ trách" size="large">
                {staffs.map((u) => <Option key={u.id} value={u.id}>{u.full_name}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="note" label={<Text strong>Yêu cầu đặc biệt của khách</Text>}>
              <Input.TextArea rows={4} placeholder="Ghi chú về tình trạng da, yêu cầu phòng..." style={{ borderRadius: 12 }} />
            </Form.Item>
            {editing && (
              <Form.Item name="status" label={<Text strong>Cập nhật trạng thái</Text>}>
                <Select size="large">
                  {Object.keys(STATUS_MAP).map(k => <Option key={k} value={k}>{STATUS_MAP[k].label}</Option>)}
                </Select>
              </Form.Item>
            )}
          </Form>
        </Modal>

        {/* --- MODAL 2: GÁN NHÂN VIÊN NHANH --- */}
        <Modal
          open={assignOpen} onCancel={() => setAssignOpen(false)} footer={null}
          width={420} centered closable={true} bodyStyle={{ padding: '0px' }}
          style={{ borderRadius: '24px', overflow: 'hidden' }}
        >
          <div style={{ background: 'linear-gradient(135deg, #eb2f96 0%, #722ed1 100%)', padding: '32px', textAlign: 'center' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.25)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <UserPlus size={32} color="#fff" />
            </div>
            <Title level={4} style={{ color: '#fff', margin: 0 }}>Phân Công Nhân Viên</Title>
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: '13px' }}>Chỉ định kỹ thuật viên thực hiện liệu trình này</Text>
          </div>

          <div style={{ padding: '28px' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px', marginBottom: '28px' }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>KHÁCH HÀNG:</Text>
                  <Text strong>{editing?.customer_name}</Text>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>DỊCH VỤ:</Text>
                  <Tag color="magenta" style={{ margin: 0, border: 'none' }}>{editing?.service_name}</Tag>
                </div>
              </Space>
            </div>

            <Form form={assignForm} layout="vertical" onFinish={handleQuickAssign}>
              <Form.Item name="staff_id" label={<Text strong>Chọn kỹ thuật viên rảnh</Text>} rules={[{ required: true, message: 'Vui lòng chọn nhân viên' }]}>
                <Select size="large" placeholder="Tìm tên nhân viên..." showSearch optionFilterProp="children">
                  {staffs.map((u) => (
                    <Option key={u.id} value={u.id}>
                      <Space><Avatar size="small" src={`https://api.dicebear.com/7.x/initials/svg?seed=${u.full_name}`} />{u.full_name}</Space>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
              <Row gutter={12} style={{ marginTop: 32 }}>
                <Col span={8}><Button block size="large" onClick={() => setAssignOpen(false)} style={{ borderRadius: 12 }}>Hủy</Button></Col>
                <Col span={16}>
                  <Button type="primary" block size="large" htmlType="submit" style={{ borderRadius: 12, background: 'linear-gradient(135deg, #eb2f96 0%, #722ed1 100%)', border: 'none', fontWeight: 600 }}>XÁC NHẬN GÁN</Button>
                </Col>
              </Row>
            </Form>
          </div>
        </Modal>

        {/* CUSTOM CSS FOR HOVER EFFECT */}
        <style>{`
          .ant-table-row { cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
          .ant-table-row:hover { background-color: #fff0f6 !important; transform: scale(1.005); box-shadow: 0 4px 15px rgba(235, 47, 150, 0.08); z-index: 10; }
          .ant-table-thead > tr > th { background: #fff !important; color: #64748b !important; font-size: 11px !important; letter-spacing: 0.05em; text-transform: uppercase; font-weight: 700; padding: 16px 24px !important; }
          .ant-table-tbody > tr > td { padding: 16px 24px !important; border-bottom: 1px solid #f1f5f9 !important; }
        `}</style>
      </div>
    </ConfigProvider>
  );
}