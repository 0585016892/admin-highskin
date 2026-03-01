import React, { useEffect, useState } from "react";
import { 
  Table, Button, Space, Tag, Input, Select, Modal, 
  Form, Switch, message, Card, Typography, Avatar, Tooltip, Row, Col, Badge
} from "antd";
import { 
  Search, Plus, UserCircle, Mail, Phone, ShieldCheck, 
  Edit3, Trash2, Filter, MoreHorizontal, UserCheck, UserX,
  Shield, Fingerprint, Activity, Smartphone
} from "lucide-react";
import userApi from "../api/userApi";

const { Title, Text, Paragraph } = Typography;

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 8, total: 0 });
  const [filters, setFilters] = useState({ keyword: "", role: null });
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const loadUsers = async (page = pagination.current) => {
    try {
      setLoading(true);
      const res = await userApi.getUsers({
        page,
        limit: pagination.pageSize,
        ...filters,
      });
      setUsers(res.data.data || res.data);
      setPagination((p) => ({ ...p, current: page, total: res.data.total }));
    } catch (err) {
      message.error("Không tải được danh sách nhân viên");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(1);
  }, [filters]);

  const columns = [
    {
      title: "NHÂN VIÊN",
      dataIndex: "full_name",
      key: "full_name",
      width: '30%',
      render: (text, row) => (
        <Space size="middle">
          <Badge 
            dot 
            status={row.status ? "success" : "default"} 
            offset={[-4, 38]}
          >
            <Avatar 
              size={48}
              src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${text}`} 
              style={{ 
                backgroundColor: '#fff', 
                border: '2px solid #fff',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)' 
              }}
            />
          </Badge>
          <div>
            <Text strong style={{ fontSize: '15px', color: '#1e293b', display: 'block' }}>{text}</Text>
            <Tag style={{ fontSize: '10px', borderRadius: '4px', margin: 0 }}>ID: #{row.id?.toString().slice(-4)}</Tag>
          </div>
        </Space>
      ),
    },
    { 
      title: "THÔNG TIN LIÊN HỆ", 
      key: "contact",
      render: (_, row) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <Text style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Mail size={14} color="#64748b"/> {row.email}
          </Text>
          <Text type="secondary" style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Phone size={14}/> {row.phone || 'Chưa cập nhật'}
          </Text>
        </div>
      )
    },
    {
      title: "VAI TRÒ",
      dataIndex: "role",
      render: (r) => (
        <Tag 
          icon={r === 'admin' ? <Shield size={12}/> : <Fingerprint size={12}/>}
          color={r === "admin" ? "volcano" : "blue"} 
          style={{ 
            borderRadius: '20px', 
            border: 'none', 
            padding: '4px 12px', 
            fontWeight: 600,
            textTransform: 'uppercase'
          }}
        >
          {r === 'admin' ? 'Quản trị' : 'Kỹ thuật viên'}
        </Tag>
      ),
    },
    {
      title: "TRẠNG THÁI",
      dataIndex: "status",
      render: (s) => (
        <Tag color={s ? "success" : "default"} variant="borderless" style={{ fontWeight: 600 }}>
           {s ? "HOẠT ĐỘNG" : "ĐÃ KHÓA"}
        </Tag>
      ),
    },
    {
      title: "THAO TÁC",
      align: 'right',
      render: (_, row) => (
        <Space size="middle">
          <Tooltip title="Chỉnh sửa hồ sơ">
            <Button
              shape="circle"
              icon={<Edit3 size={18} color="#6366f1" />}
              style={{ background: '#eef2ff', border: 'none' }}
              onClick={() => {
                setEditing(row);
                form.setFieldsValue(row);
                setOpen(true);
              }}
            />
          </Tooltip>
          <Tooltip title="Xoá tài khoản">
            <Button
              shape="circle"
              danger
              icon={<Trash2 size={18} />}
              style={{ background: '#fff1f0', border: 'none' }}
              onClick={() => confirmDelete(row)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const confirmDelete = (user) => {
    Modal.confirm({
      title: "Xoá tài khoản nhân viên?",
      icon: <UserX color="#ff4d4f" size={32} style={{ marginBottom: 16 }} />,
      content: `Lưu ý: Bạn đang thực hiện xoá tài khoản của ${user.full_name}. Nhân viên này sẽ không thể đăng nhập vào hệ thống HighSkin được nữa.`,
      okText: "Xác nhận xoá",
      okType: "danger",
      cancelText: "Bỏ qua",
      centered: true,
      okButtonProps: { style: { borderRadius: 8, height: 40 } },
      cancelButtonProps: { style: { borderRadius: 8, height: 40 } },
      onOk: async () => {
        try {
          await userApi.deleteUser(user.id);
          message.success("Đã thu hồi quyền truy cập");
          loadUsers();
        } catch (err) { message.error("Xoá thất bại"); }
      },
    });
  };

  return (
    <div style={{ padding: '32px', background: '#f8fafc', minHeight: '100vh' }}>
      
      {/* HEADER SECTION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <Title level={2} style={{ margin: 0, fontWeight: 800, color: '#0f172a' }}>Đội Ngũ Nhân Sự</Title>
          <Text type="secondary" style={{ fontSize: 16 }}>Quản lý định danh và phân quyền truy cập hệ thống HighSkin Spa</Text>
        </div>
        <Button
          type="primary"
          size="large"
          icon={<Plus size={20} />}
          style={{ 
            height: 52, padding: '0 32px', fontWeight: 700, borderRadius: 12,
            background: 'linear-gradient(135deg, #eb2f96 0%, #722ed1 100%)',
            border: 'none', boxShadow: '0 8px 20px rgba(235, 47, 150, 0.35)',
            display: 'flex', alignItems: 'center', gap: '8px'
          }}
          onClick={() => { setEditing(null); form.resetFields(); setOpen(true); }}
        >
          THÊM NHÂN VIÊN
        </Button>
      </div>

      {/* STATS & FILTER CARDS */}
      <Row gutter={24} style={{ marginBottom: 24 }}>
        <Col span={6}>
            <Card bordered={false} bodyStyle={{ padding: 24 }} style={{ borderRadius: 20 }}>
                <Space align="start">
                    <div style={{ background: '#e6f7ff', p: 12, borderRadius: 12, display: 'flex', padding: 10 }}>
                        <UserCheck size={24} color="#1890ff" />
                    </div>
                    <div>
                        <Title level={4} style={{ margin: 0 }}>{pagination.total}</Title>
                        <Text type="secondary" style={{ fontSize: 12 }}>Tổng nhân sự</Text>
                    </div>
                </Space>
            </Card>
        </Col>
        <Col span={18}>
            <Card bordered={false} bodyStyle={{ padding: '14px 24px' }} style={{ borderRadius: 20 }}>
                <Row gutter={16} align="middle">
                    <Col flex="auto">
                        <Input
                            placeholder="Tìm kiếm theo tên nhân viên hoặc email..."
                            variant="borderless"
                            prefix={<Search size={20} color="#eb2f96" style={{ marginRight: 12 }} />}
                            style={{ fontSize: 16 }}
                            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                        />
                    </Col>
                    <Col flex="200px">
                        <Select
                            placeholder="Lọc theo vị trí"
                            allowClear
                            style={{ width: '100%' }}
                            size="large"
                            onChange={(v) => setFilters({ ...filters, role: v })}
                            options={[
                                { value: "admin", label: "Quản trị viên" },
                                { value: "staff", label: "Nhân viên" },
                            ]}
                        />
                    </Col>
                </Row>
            </Card>
        </Col>
      </Row>

      {/* TABLE SECTION */}
      <Card bordered={false} bodyStyle={{ padding: 0 }} style={{ borderRadius: 24, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.03)' }}>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={users}
          loading={loading}
          pagination={{ ...pagination, style: { padding: '24px' }, showSizeChanger: false }}
          onChange={(p) => loadUsers(p.current)}
          className="luxury-table"
        />
      </Card>

      {/* MODAL FORM */}
      <Modal
        open={open}
        title={null}
        onOk={() => form.submit()}
        onCancel={() => { setOpen(false); setEditing(null); }}
        width={550}
        footer={null}
        centered
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ 
            background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', 
            padding: '30px', borderRadius: '12px 12px 0 0', textAlign: 'center'
        }}>
            <ShieldCheck size={40} color="#eb2f96" style={{ marginBottom: 12 }} />
            <Title level={3} style={{ color: '#fff', margin: 0 }}>
                {editing ? "Cập Nhật Hồ Sơ" : "Cấp Tài Khoản Mới"}
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.6)' }}>Phân quyền và bảo mật tài khoản nhân sự</Text>
        </div>

        <Form 
            form={form} 
            layout="vertical" 
            style={{ padding: '30px' }}
            onFinish={async (values) => {
                try {
                    if (editing) await userApi.updateUser(editing.id, values);
                    else await userApi.createUser(values);
                    message.success("Lưu thông tin thành công");
                    setOpen(false);
                    loadUsers();
                } catch (e) { message.error("Lỗi khi cập nhật dữ liệu"); }
            }}
        >
          <Form.Item name="full_name" label={<Text strong>Họ và tên nhân viên</Text>} rules={[{ required: true, message: 'Nhập tên nhân viên' }]}>
            <Input size="large" placeholder="Nguyễn Văn A" style={{ borderRadius: 10 }} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={14}>
                <Form.Item name="email" label={<Text strong>Email đăng nhập</Text>} rules={[{ required: true, type: 'email' }]}>
                    <Input size="large" placeholder="email@vi-du.com" style={{ borderRadius: 10 }} />
                </Form.Item>
            </Col>
            <Col span={10}>
                <Form.Item name="phone" label={<Text strong>Số điện thoại</Text>}>
                    <Input size="large" placeholder="090..." style={{ borderRadius: 10 }} />
                </Form.Item>
            </Col>
          </Row>

          {!editing && (
            <Form.Item name="password" label={<Text strong>Mật khẩu mặc định</Text>} rules={[{ required: true }]}>
              <Input.Password size="large" style={{ borderRadius: 10 }} />
            </Form.Item>
          )}

          <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '16px', display: 'flex', gap: '24px', marginBottom: 24 }}>
            <Form.Item name="role" label={<Text strong>Vai trò hệ thống</Text>} initialValue="staff" style={{ flex: 1, marginBottom: 0 }}>
              <Select size="large" style={{ borderRadius: 8 }} options={[{ value: "admin", label: "Quản trị viên" }, { value: "staff", label: "Nhân viên" }]} />
            </Form.Item>

            <Form.Item name="status" label={<Text strong>Tình trạng</Text>} valuePropName="checked" initialValue={true} style={{ marginBottom: 0 }}>
              <Switch checkedChildren="ON" unCheckedChildren="OFF" />
            </Form.Item>
          </div>

          <Row gutter={12}>
            <Col span={10}>
                <Button block size="large" onClick={() => setOpen(false)} style={{ borderRadius: 10, height: 48 }}>Hủy</Button>
            </Col>
            <Col span={14}>
                <Button type="primary" block size="large" htmlType="submit" style={{ borderRadius: 10, height: 48, background: '#eb2f96', fontWeight: 700 }}>XÁC NHẬN LƯU</Button>
            </Col>
          </Row>
        </Form>
      </Modal>

      <style>{`
        .luxury-table .ant-table-thead > tr > th { background: #fff !important; color: #64748b !important; font-size: 11px !important; letter-spacing: 0.05em; text-transform: uppercase; font-weight: 700; padding: 20px 24px !important; border-bottom: 2px solid #f1f5f9 !important; }
        .luxury-table .ant-table-tbody > tr > td { padding: 18px 24px !important; border-bottom: 1px solid #f1f5f9 !important; }
        .luxury-table .ant-table-row:hover { background-color: #f1f5f9 !important; cursor: pointer; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
} 