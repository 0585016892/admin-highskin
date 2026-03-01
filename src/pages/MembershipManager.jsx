import React, { useEffect, useState } from "react";
import { 
  Table, Button, Space, Input, Modal, message, 
  Form, InputNumber, Card, Typography, Row, Col, Tooltip, Tag, Badge
} from "antd";
import { 
  Plus, Edit3, Trash2, Award, 
  Percent, Sparkles, Crown, Zap, 
  Gem, Rocket, ChevronRight
} from "lucide-react";
import membershipApi from "../api/membershipApi";

const { Title, Text, Paragraph } = Typography;

export default function MembershipManager() {
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const fetchMemberships = async () => {
    try {
      setLoading(true);
      const res = await membershipApi.getAll();
      setMemberships(res.data.data || res.data);
    } catch (err) {
      message.error("Không tải được danh sách");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMemberships(); }, []);

  const handleSubmit = async (values) => {
    try {
      if (editing) await membershipApi.update(editing.id, values);
      else await membershipApi.create(values);
      message.success("Hệ thống đã cập nhật hạng thành viên ✨");
      setOpen(false);
      fetchMemberships();
    } catch (err) { message.error("Thao tác thất bại"); }
  };

  const getCardStyle = (name) => {
    if (name.includes('Platinum')) return { grad: 'linear-gradient(135deg, #232526 0%, #414345 100%)', color: '#e5e4e2' };
    if (name.includes('Gold')) return { grad: 'linear-gradient(135deg, #bf953f, #fcf6ba, #b38728, #fbf5b7, #aa771c)', color: '#fff' };
    if (name.includes('Silver')) return { grad: 'linear-gradient(135deg, #707070 0%, #accbee 100%)', color: '#fff' };
    return { grad: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: '#fff' };
  };

  const columns = [
    {
      title: "HẠNG THẺ",
      dataIndex: "name",
      render: (text) => {
        const style = getCardStyle(text);
        return (
          <div className="membership-card-mini" style={{ background: style.grad }}>
            <Crown size={14} style={{ marginRight: 8 }} />
            <span style={{ fontWeight: 700, letterSpacing: '1px' }}>{text.toUpperCase()}</span>
          </div>
        );
      }
    },
    {
      title: "ƯU ĐÃI",
      dataIndex: "discount_percent",
      render: (v) => (
        <Space>
            <Badge status="processing" color="#eb2f96" />
            <Text strong style={{ fontSize: '16px', color: '#eb2f96' }}>{v}% OFF</Text>
        </Space>
      )
    },
    {
      title: "QUYỀN LỢI CHI TIẾT",
      dataIndex: "note",
      render: (v) => <Text type="secondary" italic>{v || "Đang cập nhật đặc quyền..."}</Text>
    },
    {
      title: "",
      align: "right",
      render: (_, record) => (
        <Space size="middle">
          <Button 
            className="btn-action edit"
            icon={<Edit3 size={16} />} 
            onClick={() => { setEditing(record); form.setFieldsValue(record); setOpen(true); }}
          />
          <Button 
            className="btn-action delete"
            danger
            icon={<Trash2 size={16} />} 
            onClick={() => {
                Modal.confirm({
                    title: 'Xóa hạng thẻ này?',
                    icon: <Trash2 color="red" />,
                    content: 'Hành động này không thể hoàn tác.',
                    onOk: () => membershipApi.delete(record.id).then(() => fetchMemberships())
                })
            }}
          />
        </Space>
      )
    }
  ];

  return (
    <div className="membership-container">
      {/* HEADER SECTION */}
      <div className="header-glass">
        <Row justify="space-between" align="middle">
          <Col>
            <Space direction="vertical" size={0}>
              <Title level={2} style={{ margin: 0, color: '#1a1a1a', fontWeight: 900 }}>Membership Elite</Title>
              <Text type="secondary">Quản lý hệ sinh thái đặc quyền khách hàng HighSkin</Text>
            </Space>
          </Col>
          <Col>
            <Button 
              type="primary" 
              size="large" 
              icon={<Plus size={20} />}
              className="btn-grad-add"
              onClick={() => { setEditing(null); form.resetFields(); setOpen(true); }}
            >
              THÊM HẠNG THẺ MỚI
            </Button>
          </Col>
        </Row>
      </div>

      <Row gutter={[24, 24]}>
        {/* PREVIEW CARDS */}
        {memberships.slice(0, 3).map((m) => {
          const style = getCardStyle(m.name);
          return (
            <Col xs={24} md={8} key={m.id}>
              <div className="luxury-preview-card" style={{ background: style.grad }}>
                <div className="card-inner">
                  <div className="card-top">
                    <Gem size={24} color="rgba(255,255,255,0.8)" />
                    <Text className="card-brand">HIGHSKIN ELITE</Text>
                  </div>
                  <Title level={3} className="card-name">{m.name.toUpperCase()}</Title>
                  <div className="card-bottom">
                    <div>
                        <div className="label">DISCOUNT</div>
                        <div className="value">{m.discount_percent}%</div>
                    </div>
                    <Zap size={20} fill="white" />
                  </div>
                </div>
              </div>
            </Col>
          );
        })}

        <Col span={24}>
          <Card bordered={false} className="table-card">
            <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Rocket size={20} color="#eb2f96" />
                <Text strong>DANH SÁCH CHI TIẾT CẤU HÌNH</Text>
            </div>
            <Table 
              dataSource={memberships} 
              columns={columns} 
              rowKey="id" 
              loading={loading}
              pagination={false}
            />
          </Card>
        </Col>
      </Row>

      {/* MODAL CẤU HÌNH */}
      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        centered
        width={500}
        className="luxury-modal"
      >
        <div className="modal-header-luxury">
            <Award size={32} color="#eb2f96" />
            <Title level={3} style={{ margin: 0 }}>Cấu hình đặc quyền</Title>
            <Text type="secondary">Thiết lập giá trị cho hạng {editing?.name || 'mới'}</Text>
        </div>

        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ padding: '30px' }}>
          <Form.Item name="name" label={<Text strong>Tên hạng thẻ</Text>} rules={[{ required: true }]}>
            <Input size="large" placeholder="Ví dụ: Platinum Royal" className="luxury-input" />
          </Form.Item>

          <Form.Item name="discount_percent" label={<Text strong>Tỷ lệ giảm giá (%)</Text>} rules={[{ required: true }]}>
            <InputNumber size="large" min={0} max={100} style={{ width: '100%' }} className="luxury-input" prefix={<Percent size={16}/>} />
          </Form.Item>

          <Form.Item name="note" label={<Text strong>Mô tả quyền lợi</Text>}>
            <Input.TextArea rows={4} placeholder="Nhập các đặc quyền dành riêng cho hạng này..." className="luxury-input" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block size="large" className="btn-submit-luxury">
            XÁC NHẬN CẬP NHẬT
          </Button>
        </Form>
      </Modal>

      <style>{`
        .membership-container { padding: 40px; background: #fdfbff; min-height: 100vh; }
        
        .header-glass { 
            background: rgba(255, 255, 255, 0.7);
            backdrop-filter: blur(10px);
            padding: 30px;
            border-radius: 24px;
            margin-bottom: 40px;
            border: 1px solid rgba(235, 47, 150, 0.1);
        }

        .btn-grad-add {
            background: linear-gradient(135deg, #eb2f96 0%, #722ed1 100%) !important;
            border: none !important;
            height: 54px !important;
            padding: 0 35px !important;
            border-radius: 16px !important;
            font-weight: 700 !important;
            box-shadow: 0 10px 20px rgba(235, 47, 150, 0.2) !important;
        }

        .luxury-preview-card {
            height: 220px;
            border-radius: 24px;
            padding: 25px;
            position: relative;
            overflow: hidden;
            box-shadow: 0 15px 35px rgba(0,0,0,0.1);
            transition: all 0.4s ease;
        }
        .luxury-preview-card:hover { transform: translateY(-10px) rotate(2deg); }
        .card-inner { height: 100%; display: flex; flex-direction: column; justify-content: space-between; color: #fff; }
        .card-top { display: flex; justify-content: space-between; align-items: center; }
        .card-brand { color: rgba(255,255,255,0.7); font-size: 10px; letter-spacing: 2px; font-weight: 800; }
        .card-name { color: #fff !important; margin: 0 !important; font-weight: 900; letter-spacing: 2px; }
        .card-bottom { display: flex; justify-content: space-between; align-items: flex-end; }
        .card-bottom .label { font-size: 9px; opacity: 0.7; }
        .card-bottom .value { font-size: 24px; font-weight: 800; }

        .membership-card-mini {
            display: inline-flex;
            align-items: center;
            padding: 6px 16px;
            border-radius: 10px;
            color: #fff;
            font-size: 12px;
        }

        .table-card { border-radius: 24px; box-shadow: 0 10px 40px rgba(0,0,0,0.03); padding: 10px; }
        
        .btn-action {
            border: none !important;
            background: #f5f5f7 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 38px !important;
            height: 38px !important;
            border-radius: 10px !important;
        }
        .btn-action.edit:hover { background: #e6f7ff !important; color: #1890ff !important; }
        .btn-action.delete:hover { background: #fff1f0 !important; color: #f5222d !important; }

        .luxury-modal .ant-modal-content { border-radius: 30px; overflow: hidden; padding: 0; }
        .modal-header-luxury { padding: 40px 40px 0; text-align: center; }
        .luxury-input { border-radius: 12px !important; padding: 12px 15px !important; border: 1.5px solid #eee !important; }
        .btn-submit-luxury {
            background: #1a1a1a !important;
            border: none !important;
            height: 55px !important;
            border-radius: 15px !important;
            font-weight: 700 !important;
            margin-top: 20px !important;
        }
        
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}