import React, { useEffect, useState } from "react";
import { 
  Table, Button, Space, Input, Modal, message, Tag, Form, 
  Select, Tabs, Descriptions, Card, Typography, Avatar, Badge, Tooltip, Row, Col, Divider
} from "antd";
import { 
  Search, Plus, UserCircle, Phone, Mail, Droplets, 
  ClipboardList, History, Receipt, Trash2, Edit3, Eye, 
  UserPlus, Calendar, Heart, ShieldCheck, MapPin, ExternalLink
} from "lucide-react";
import customerApi from "../api/customerApi";
import dayjs from "dayjs";
import { useAuth } from "../context/AuthContext";
import membershipApi from "../api/membershipApi";

const { Title, Text, Paragraph } = Typography;

export default function Customers() {
  const [data, setData] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 8, total: 0 });
  const [keyword, setKeyword] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [detail, setDetail] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [form] = Form.useForm();

  const fetchData = async (page = 1) => {
    try {
      setLoading(true);
      const res = await customerApi.getAll({ page, limit: pagination.pageSize, keyword });
      setData(res.data.data);
      setPagination({ ...pagination, current: page, total: res.data.total });
    } catch { message.error("Không tải được danh sách khách hàng"); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(1); }, [keyword]);

  const submitForm = async () => {
    try {
      const values = await form.validateFields();
      if (editing) await customerApi.update(editing.id, values);
      else await customerApi.create(values);
      message.success("Lưu thông tin thành công");
      setOpenForm(false);
      setEditing(null);
      fetchData();
    } catch {}
  };

  const openCustomerDetail = async (record) => {
    setDetail(record);
    setOpenDetail(true);
    try {
      const [a, i] = await Promise.all([
        customerApi.getAppointments(record.id),
        customerApi.getInvoices(record.id),
      ]);
      setAppointments(a.data);
      setInvoices(i.data);
    } catch { message.error("Lỗi tải chi tiết hồ sơ"); }
  };

  const confirmDelete = async () => {
    try {
      await customerApi.delete(deleteId);
      message.success("Đã xoá khách hàng");
      setDeleteId(null);
      fetchData(pagination.current);
    } catch { message.error("Xoá thất bại"); }
  };
useEffect(() => {
  const fetchData = async () => {
    const res = await membershipApi.getAll();
    setMemberships(res.data);
  };
  fetchData();
}, []);
console.log(memberships);

  const columns = [
    {
      title: "HỒ SƠ KHÁCH HÀNG",
      dataIndex: "full_name",
      width: '35%',
      render: (text, r) => (
        <Space size="middle">
          <Badge dot status={r.skin_type === 'Da nhạy cảm' ? 'warning' : 'success'} offset={[-5, 35]}>
            <Avatar 
              size={54} 
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${text}`} 
              style={{ backgroundColor: '#fff', border: '2px solid #f0f0f0' }} 
            />
          </Badge>
          <div>
            <Text strong style={{ fontSize: '15px', color: '#1e293b' }}>{text}</Text>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
               <Text type="secondary" style={{ fontSize: '12px' }}><Phone size={10} style={{marginRight: 4}}/>{r.phone}</Text>
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: "PHÂN LOẠI DA",
      dataIndex: "skin_type",
      render: (v) => {
        const types = {
          "Da dầu": { color: "blue", icon: <Droplets size={12}/> },
          "Da khô": { color: "orange", icon: <Calendar size={12}/> },
          "Da nhạy cảm": { color: "red", icon: <ShieldCheck size={12}/> },
          "Da hỗn hợp": { color: "purple", icon: <Heart size={12}/> }
        };
        const config = types[v] || { color: "default", icon: null };
        return v ? (
          <Tag icon={config.icon} color={config.color} style={{ borderRadius: 20, padding: '2px 12px', border: 'none', fontWeight: 600 }}>
            {v.toUpperCase()}
          </Tag>
        ) : "-";
      },
    },
    {
      title: "HẠNG",
      dataIndex: "membership_id",
      render: (id) => {
        const member = memberships.find(m => m.id === id);
        return member ? (
          <Tag color="gold" style={{ fontWeight: 700, borderRadius: 4 }}>
            {member.name.toUpperCase()}
          </Tag>
        ) : <Text type="secondary">-</Text>;
      }
    },
    {
        title: "TÌNH TRẠNG",
        dataIndex: "skin_issue",
        ellipsis: true,
        render: (v) => <Text type="secondary" style={{ fontSize: 13 }}>{v || "Chưa có ghi chú"}</Text>
    },
    {
      title: "THAO TÁC",
      align: 'right',
      render: (_, r) => (
        <Space>
          <Tooltip title="Xem bệnh án">
            <Button 
                shape="circle" 
                icon={<Eye size={18} />} 
                style={{ color: '#eb2f96', background: '#fff0f6', border: 'none' }} 
                onClick={() => openCustomerDetail(r)} 
            />
          </Tooltip>
          <Tooltip title="Chỉnh sửa">
            <Button 
                shape="circle" 
                icon={<Edit3 size={18} />} 
                style={{ color: '#1890ff', background: '#e6f7ff', border: 'none' }} 
                onClick={() => { setEditing(r); form.setFieldsValue(r); setOpenForm(true); }} 
            />
          </Tooltip>
         {user?.role !== "staff" && (
            <Button
              shape="circle"
              danger
              icon={<Trash2 size={18} />}
              style={{ background: '#fff1f0', border: 'none' }}
              onClick={() => setDeleteId(r.id)}
            />
        )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '32px', background: '#f8fafc', minHeight: '100vh' }}>
      
      {/* HEADER SECTION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <Title level={2} style={{ margin: 0, fontWeight: 800, color: '#0f172a' }}>Hồ Sơ Khách Hàng</Title>
          <Text type="secondary" style={{ fontSize: 16 }}>Quản lý thông tin, bệnh lý da và lịch sử trị liệu y khoa</Text>
        </div>
        <Button 
            type="primary" size="large" icon={<Plus size={20} />} 
            style={{ 
                height: 52, padding: '0 32px', fontWeight: 700, borderRadius: 14,
                background: 'linear-gradient(135deg, #eb2f96 0%, #722ed1 100%)',
                border: 'none', boxShadow: '0 8px 20px rgba(235, 47, 150, 0.3)'
            }}
            onClick={() => { form.resetFields(); setEditing(null); setOpenForm(true); }}
        >
          THÊM KHÁCH HÀNG MỚI
        </Button>
      </div>

      {/* SEARCH BAR */}
      <Card bordered={false} style={{ borderRadius: 20, marginBottom: 24, boxShadow: '0 4px 15px rgba(0,0,0,0.02)' }}>
        <Input
            placeholder="Tìm kiếm theo Tên khách hàng, Số điện thoại hoặc Email..."
            size="large"
            allowClear
            onChange={(e) => setKeyword(e.target.value)}
            prefix={<Search size={20} color="#eb2f96" style={{ marginRight: 8 }} />}
            style={{ borderRadius: 12, height: 50, border: '1px solid #f1f5f9' }}
        />
      </Card>

      {/* DATA TABLE */}
      <Card bordered={false} bodyStyle={{ padding: 0 }} style={{ borderRadius: 24, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.04)' }}>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={{ ...pagination, style: { padding: '20px' }, onChange: fetchData }}
          className="luxury-table"
        />
      </Card>

      {/* DETAIL MODAL - CLINIC STYLE */}
      <Modal
        open={openDetail}
        title={null}
        onCancel={() => setOpenDetail(false)}
        footer={null}
        width={900}
        centered
        styles={{ body: { padding: 0 } }}
      >
        {detail && (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {/* Header Detail */}
            <div style={{ background: 'linear-gradient(135deg, #fdf2f8 0%, #f5f3ff 100%)', padding: '40px' }}>
                <Row gutter={24} align="middle">
                    <Col>
                        <Avatar size={100} src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${detail.full_name}`} style={{ border: '4px solid #fff', boxShadow: '0 10px 20px rgba(0,0,0,0.05)' }} />
                    </Col>
                    <Col>
                        <Title level={2} style={{ margin: 0 }}>{detail.full_name}</Title>
                        <Space split={<Divider type="vertical" />}>
                            <Text type="secondary"><Phone size={14}/> {detail.phone}</Text>
                            <Text type="secondary"><Mail size={14}/> {detail.email || "N/A"}</Text>
                        </Space>
                        <div style={{ marginTop: 12 }}>
                            <Tag color="magenta" style={{ borderRadius: 10 }}>{detail.skin_type || 'Chưa xác định'}</Tag>
                            <Tag icon={<MapPin size={12}/>} style={{ borderRadius: 10 }}>Khách hàng tại TP.HCM</Tag>
                        </div>
                    </Col>
                </Row>
            </div>

            <div style={{ padding: '0 40px 40px' }}>
                <Tabs
                    defaultActiveKey="1"
                    className="clinic-tabs"
                    items={[
                    {
                        key: "1",
                        label: <Space><ClipboardList size={18}/> HỒ SƠ BỆNH LÝ</Space>,
                        children: (
                        <div style={{ padding: '20px 0' }}>
                            <Descriptions column={2} className="clinic-desc">
                                <Descriptions.Item label="Loại da chuyên sâu"><Text strong color="#eb2f96">{detail.skin_type}</Text></Descriptions.Item>
                                <Descriptions.Item label="Ngày tham gia">{dayjs(detail.created_at).format("DD/MM/YYYY")}</Descriptions.Item>
                                <Descriptions.Item label="Tình trạng hiện tại" span={2}>
                                    <div style={{ background: '#fff1f0', padding: '15px', borderRadius: '12px', width: '100%', borderLeft: '4px solid #ff4d4f' }}>
                                        <Text danger strong>{detail.skin_issue || "Chưa có ghi nhận đặc biệt"}</Text>
                                    </div>
                                </Descriptions.Item>
                                <Descriptions.Item label="Ghi chú bác sĩ" span={2}>
                                    <Paragraph style={{ background: '#f8fafc', padding: '15px', borderRadius: '12px' }}>
                                        {detail.note || "Không có chỉ dẫn thêm."}
                                    </Paragraph>
                                </Descriptions.Item>
                            </Descriptions>
                        </div>
                        ),
                    },
                    {
                        key: "2",
                        label: <Space><History size={18}/> NHẬT KÝ LIỆU TRÌNH</Space>,
                        children: (
                        <Table
                            dataSource={appointments}
                            pagination={{ pageSize: 5 }}
                            size="small"
                            columns={[
                                { title: "THỜI GIAN", dataIndex: "appointment_time", render: v => dayjs(v).format("DD/MM/YYYY HH:mm") },
                                { title: "DỊCH VỤ", dataIndex: "service_name", render: v => <Text strong>{v}</Text> },
                                { title: "KẾT QUẢ", dataIndex: "status", render: v => <Badge status={v === "completed" ? "success" : "processing"} text={v.toUpperCase()} /> }
                            ]}
                        />
                        ),
                    },
                    {
                        key: "3",
                        label: <Space><Receipt size={18}/> HÓA ĐƠN CHI TIẾT</Space>,
                        children: (
                            <Table
                                dataSource={invoices}
                                pagination={{ pageSize: 5 }}
                                size="small"
                                columns={[
                                    { title: "MÃ SỐ", dataIndex: "id", render: v => <Text code>INV-{v}</Text> },
                                    { title: "TỔNG TIỀN", dataIndex: "total_amount", render: v => <Text strong style={{color: '#52c41a'}}>{Number(v).toLocaleString()}đ</Text> },
                                    { title: "NGÀY LẬP", dataIndex: "created_at", render: v => dayjs(v).format("DD/MM/YYYY") },
                                    { title: "", align: 'right', render: () => <Button size="small" icon={<ExternalLink size={12}/>}>Xem</Button>}
                                ]}
                            />
                        ),
                    },
                    ]}
                />
            </div>
          </div>
        )}
      </Modal>

      {/* FORM MODAL */}
    {/* FORM MODAL */}
<Modal
  open={openForm}
  title={<Title level={4} style={{ margin: 0 }}>{editing ? "CẬP NHẬT HỒ SƠ" : "ĐĂNG KÝ KHÁCH HÀNG MỚI"}</Title>}
  onOk={submitForm}
  onCancel={() => setOpenForm(false)}
  width={650}
  okText="XÁC NHẬN LƯU"
  cancelText="HỦY BỎ"
  centered
  okButtonProps={{ style: { height: 45, borderRadius: 10, background: 'linear-gradient(135deg, #eb2f96 0%, #722ed1 100%)', border: 'none' }}}
  cancelButtonProps={{ style: { height: 45, borderRadius: 10 }}}
>
  <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
    <Row gutter={16}>
      <Col span={12}>
        <Form.Item name="full_name" label={<Text strong>Họ và tên</Text>} rules={[{ required: true, message: 'Nhập họ tên' }]}>
          <Input size="large" placeholder="Nguyễn Văn A" style={{ borderRadius: 8 }} />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item name="phone" label={<Text strong>Số điện thoại</Text>} rules={[{ required: true, message: 'Nhập SĐT' }]}>
          <Input size="large" placeholder="09xxxxxxx" style={{ borderRadius: 8 }} />
        </Form.Item>
      </Col>
    </Row>

    <Row gutter={16}>
      <Col span={12}>
        <Form.Item name="skin_type" label={<Text strong>Phân loại da</Text>}>
          <Select size="large" placeholder="Chọn loại da" style={{ borderRadius: 8 }}>
            <Select.Option value="Da dầu">Da dầu</Select.Option>
            <Select.Option value="Da khô">Da khô</Select.Option>
            <Select.Option value="Da hỗn hợp">Da hỗn hợp</Select.Option>
            <Select.Option value="Da nhạy cảm">Da nhạy cảm</Select.Option>
          </Select>
        </Form.Item>
      </Col>
      <Col span={12}>
        {/* CHỌN HẠNG THÀNH VIÊN TỪ DATA MEMBERSHIPS */}
        <Form.Item name="membership_id" label={<Text strong>Hạng thành viên (Membership)</Text>}>
          <Select 
            size="large" 
            placeholder="Chọn hạng thành viên" 
            style={{ borderRadius: 8 }}
            allowClear
          >
            {memberships.map(m => (
              <Select.Option key={m.id} value={m.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{m.name}</span>
                  <Tag color="gold" style={{ border: 'none', borderRadius: 6, fontSize: 10 }}>
                    GIẢM {m.discount_percent}%
                  </Tag>
                </div>
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      </Col>
    </Row>

    <Form.Item name="skin_issue" label={<Text strong>Vấn đề bệnh lý / Ghi chú điều trị</Text>}>
      <Input.TextArea rows={4} placeholder="Nhập tình trạng da hiện tại hoặc tiền sử dị ứng..." style={{ borderRadius: 12 }} />
    </Form.Item>
  </Form>
</Modal>

      {/* DELETE MODAL */}
      <Modal 
        open={!!deleteId} 
        onOk={confirmDelete} 
        onCancel={() => setDeleteId(null)} 
        okText="XOÁ HỒ SƠ" 
        okButtonProps={{ danger: true, style: { height: 40, borderRadius: 8 } }}
        cancelButtonProps={{ style: { height: 40, borderRadius: 8 } }}
        centered
      >
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <Trash2 size={48} color="#ff4d4f" style={{ marginBottom: 16, opacity: 0.8 }} />
            <Title level={4}>Xác nhận xoá khách hàng?</Title>
            <Text type="secondary">Hệ thống sẽ xoá vĩnh viễn hồ sơ này. Các lịch sử liên quan sẽ không thể phục hồi.</Text>
        </div>
      </Modal>

      <style>{`
        .luxury-table .ant-table-thead > tr > th { background: #fff !important; color: #64748b !important; font-size: 11px !important; letter-spacing: 0.05em; text-transform: uppercase; font-weight: 700; padding: 20px 24px !important; border-bottom: 2px solid #f1f5f9 !important; }
        .luxury-table .ant-table-tbody > tr > td { padding: 18px 24px !important; border-bottom: 1px solid #f1f5f9 !important; }
        .luxury-table .ant-table-row:hover { background-color: #fdf2f8 !important; cursor: pointer; }
        .clinic-tabs .ant-tabs-nav::before { border-bottom: 1px solid #f1f5f9; }
        .clinic-tabs .ant-tabs-tab-active .ant-tabs-tab-btn { color: #eb2f96 !important; font-weight: 700; }
        .clinic-tabs .ant-tabs-ink-bar { background: #eb2f96 !important; }
        .clinic-desc .ant-descriptions-item-label { color: #64748b; font-weight: 500; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}