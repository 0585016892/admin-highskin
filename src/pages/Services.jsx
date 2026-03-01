import React, { useEffect, useState } from "react";
import {
  Table, Button, Space, Input, Modal, Form, InputNumber,
  Switch, Tag, message, Card, Typography, Row, Col, Tooltip, Avatar
} from "antd";
import { 
  Search, Plus, Sparkles, Clock, Banknote, 
  Settings2, Trash2, Edit3, Info, CheckCircle2, XCircle,
  LayoutGrid, ListFilter, Image as ImageIcon,Badge
} from "lucide-react";
import servicesApi from "../api/servicesApi";

const { Title, Text, Paragraph } = Typography;

export default function Services() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 8, total: 0 });
  const [keyword, setKeyword] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form] = Form.useForm();

  const fetchData = async (page = pagination.current) => {
    try {
      setLoading(true);
      const res = await servicesApi.getAll({ page, limit: pagination.pageSize, keyword });
      setData(res.data.data || res.data);
      setPagination((p) => ({ ...p, current: page, total: res.data.total }));
    } catch { message.error("Không tải được dịch vụ"); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(1); }, [keyword]);

  const submitForm = async () => {
    try {
      const values = await form.validateFields();
      if (editing) await servicesApi.update(editing.id, values);
      else await servicesApi.create(values);
      message.success(editing ? "Cập nhật thành công" : "Đã thêm dịch vụ mới");
      setOpenForm(false);
      setEditing(null);
      fetchData();
    } catch {}
  };

  const toggleStatus = async (row) => {
    try {
      await servicesApi.updateStatus(row.id, row.status ? 0 : 1);
      message.success(`Đã ${row.status ? 'ngưng' : 'mở'} dịch vụ ${row.name}`);
      fetchData();
    } catch { message.error("Lỗi cập nhật"); }
  };

  const columns = [
    {
      title: "DỊCH VỤ & LIỆU TRÌNH",
      dataIndex: "name",
      key: "name",
      width: '40%',
      render: (text, row) => (
        <Space size="large">
          <div style={{ position: 'relative' }}>
            <Avatar 
                shape="square" 
                size={64} 
                src={row.image || `https://api.dicebear.com/7.x/shapes/svg?seed=${row.name}`}
                style={{ borderRadius: 16, border: '2px solid #fff', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}
            />
            {row.status ? (
                <div style={{ position: 'absolute', top: -5, right: -5, background: '#52c41a', width: 12, height: 12, borderRadius: '50%', border: '2px solid #fff' }} />
            ) : null}
          </div>
          <div>
            <Text strong style={{ fontSize: '16px', color: '#1e293b', display: 'block' }}>{text}</Text>
            <Text type="secondary" style={{ fontSize: '13px' }}>
               ID: #{row.id.toString().padStart(4, '0')}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: "GIÁ NIÊM YẾT",
      dataIndex: "price",
      render: (v) => (
        <div style={{ background: '#fff0f6', padding: '4px 12px', borderRadius: '10px', display: 'inline-block' }}>
          <Text strong style={{ color: '#eb2f96', fontSize: '15px' }}>
            {Number(v).toLocaleString()} ₫
          </Text>
        </div>
      ),
    },
    {
      title: "THỜI LƯỢNG",
      dataIndex: "duration",
      render: (v) => (
        <Tag icon={<Clock size={12} />} style={{ borderRadius: 20, padding: '2px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b' }}>
          {v} phút
        </Tag>
      ),
    },
    {
      title: "TRẠNG THÁI",
      dataIndex: "status",
      render: (s) => (
        <Badge 
          status={s ? "success" : "default"} 
          text={s ? "Đang kinh doanh" : "Tạm ngưng"} 
          style={{ fontWeight: 500, color: s ? '#52c41a' : '#94a3b8' }}
        />
      ),
    },
    {
      title: "THAO TÁC",
      align: 'right',
      render: (_, r) => (
        <Space size="middle">
          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              icon={<Edit3 size={18} color="#6366f1" />}
              style={{ background: '#eef2ff', borderRadius: '10px' }}
              onClick={() => { setEditing(r); form.setFieldsValue(r); setOpenForm(true); }}
            />
          </Tooltip>
          <Tooltip title="Xoá vĩnh viễn">
            <Button
              type="text"
              danger
              icon={<Trash2 size={18} />}
              style={{ background: '#fff1f0', borderRadius: '10px' }}
              onClick={() => setDeleteId(r.id)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '32px', background: '#f8fafc', minHeight: '100vh' }}>
      
      {/* HEADER SECTION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <Title level={2} style={{ margin: 0, fontWeight: 800, color: '#0f172a' }}>Danh Mục Dịch Vụ</Title>
          <Text type="secondary" style={{ fontSize: 15 }}>Quản lý hệ thống bảng giá và quy trình liệu trình HighSkin</Text>
        </div>
        
        <Button 
            type="primary" 
            size="large" 
            icon={<Plus size={20} />} 
            style={{ 
              height: 52, 
              padding: '0 32px', 
              fontWeight: 700, 
              borderRadius: 12,
              background: 'linear-gradient(135deg, #eb2f96 0%, #722ed1 100%)',
              border: 'none',
              boxShadow: '0 8px 20px rgba(235, 47, 150, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onClick={() => { 
                form.resetFields(); 
                setEditing(null); 
                setOpenForm(true); 
            }}
            >
            THÊM DỊCH VỤ MỚI
        </Button>
      </div>

      {/* STATS MINI CARDS */}
      <Row gutter={24} style={{ marginBottom: 24 }}>
        <Col span={6}>
            <Card bordered={false} bodyStyle={{ padding: 20 }} style={{ borderRadius: 20 }}>
                <Space direction="vertical" size={0}>
                    <Text type="secondary" style={{ fontSize: 12, fontWeight: 600 }}>TỔNG DỊCH VỤ</Text>
                    <Title level={3} style={{ margin: 0 }}>{pagination.total}</Title>
                </Space>
            </Card>
        </Col>
        <Col span={18}>
            <Card bordered={false} bodyStyle={{ padding: '12px 24px' }} style={{ borderRadius: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: 24 }}>
                    <ListFilter size={20} color="#eb2f96" />
                    <Input
                        placeholder="Tìm nhanh theo tên dịch vụ..."
                        variant="borderless"
                        style={{ fontSize: 16, width: '100%' }}
                        onChange={(e) => setKeyword(e.target.value)}
                    />
                </div>
            </Card>
        </Col>
      </Row>

      {/* MAIN TABLE CARD */}
      <Card bordered={false} bodyStyle={{ padding: 0 }} style={{ borderRadius: 24, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.03)' }}>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={{ 
            ...pagination, 
            style: { padding: '20px' },
            showSizeChanger: false
          }}
          className="luxury-table"
        />
      </Card>

      {/* FORM MODAL - LUXURY VERSION */}
      <Modal
        open={openForm}
        title={null}
        onOk={submitForm}
        onCancel={() => setOpenForm(false)}
        width={600}
        footer={null}
        centered
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ 
            background: 'linear-gradient(135deg, #eb2f96 0%, #722ed1 100%)', 
            padding: '30px', 
            borderRadius: '12px 12px 0 0',
            textAlign: 'center'
        }}>
            <Sparkles size={32} color="#fff" style={{ marginBottom: 12 }} />
            <Title level={3} style={{ color: '#fff', margin: 0 }}>{editing ? "Cập Nhật Liệu Trình" : "Thêm Liệu Trình Mới"}</Title>
            <Text style={{ color: 'rgba(255,255,255,0.8)' }}>Điền thông tin chi tiết dịch vụ để hiển thị trên hệ thống</Text>
        </div>

        <Form form={form} layout="vertical" style={{ padding: '30px' }}>
          <Form.Item name="name" label={<Text strong>Tên dịch vụ chuyên môn</Text>} rules={[{ required: true, message: 'Tên dịch vụ không được để trống' }]}>
            <Input size="large" placeholder="Ví dụ: Meso White Chuyên Sâu" style={{ borderRadius: 10 }} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="price" label={<Text strong>Đơn giá (VNĐ)</Text>} rules={[{ required: true }]}>
                <InputNumber
                  size="large"
                  style={{ width: "100%", borderRadius: 10 }}
                  min={0}
                  formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                  prefix={<Banknote size={16} color="#eb2f96" />}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="duration" label={<Text strong>Thời lượng (Phút)</Text>}>
                <InputNumber size="large" style={{ width: "100%", borderRadius: 10 }} min={0} prefix={<Clock size={16} color="#eb2f96" />} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label={<Text strong>Mô tả liệu trình & Công dụng</Text>}>
            <Input.TextArea rows={4} placeholder="Mô tả tóm tắt các bước hoặc hiệu quả..." style={{ borderRadius: 12 }} />
          </Form.Item>

          <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Space size="middle">
              <div style={{ background: '#fff', p: 8, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, boxShadow: '0 2px 6px rgba(0,0,0,0.05)' }}>
                 <Settings2 size={20} color="#eb2f96" />
              </div>
              <div>
                <Text strong style={{ display: 'block' }}>Kích hoạt kinh doanh</Text>
                <Text type="secondary" style={{ fontSize: 12 }}>Cho phép khách hàng nhìn thấy và đặt lịch</Text>
              </div>
            </Space>
            <Form.Item name="status" valuePropName="checked" initialValue={true} style={{ marginBottom: 0 }}>
              <Switch checkedChildren="ON" unCheckedChildren="OFF" />
            </Form.Item>
          </div>

          <Row gutter={12}>
            <Col span={12}>
                <Button block size="large" onClick={() => setOpenForm(false)} style={{ borderRadius: 12, height: 50 }}>Hủy bỏ</Button>
            </Col>
            <Col span={12}>
                <Button type="primary" block size="large" onClick={submitForm} style={{ borderRadius: 12, height: 50, background: '#eb2f96', fontWeight: 600 }}>XÁC NHẬN LƯU</Button>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* STYLES */}
      <style>{`
        .luxury-table .ant-table-thead > tr > th { background: #fff !important; color: #64748b !important; font-size: 11px !important; letter-spacing: 0.05em; text-transform: uppercase; font-weight: 700; padding: 20px 24px !important; border-bottom: 2px solid #f1f5f9 !important; }
        .luxury-table .ant-table-tbody > tr > td { padding: 20px 24px !important; border-bottom: 1px solid #f1f5f9 !important; }
        .luxury-table .ant-table-row:hover { background-color: #fffbfe !important; }
        .ant-input-number-input { font-weight: 600; color: #eb2f96; }
      `}</style>
    </div>
  );
}