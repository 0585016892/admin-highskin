import React, { useEffect, useState } from "react";
import {
  Card,
  Avatar,
  Typography,
  Form,
  Input,
  Button,
  Row,
  Col,
  Tabs,
  message,
  Divider,
  Tag,
  Space,
  Badge
} from "antd";
import { 
  User, 
  Lock, 
  Mail, 
  Phone, 
  ShieldCheck, 
  Settings, 
  KeyRound, 
  UserCog,
  Camera
} from "lucide-react";
import profileApi from "../api/authApi";
import { useAuth } from "../context/AuthContext";
import dayjs from "dayjs";
const { Title, Text, Paragraph } = Typography;

export default function Profile() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [pwdForm] = Form.useForm();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await profileApi.getMe();
      form.setFieldsValue(res.data.data || res.data);
    } catch (error) {
      message.error("Không thể tải thông tin hồ sơ");
    }
  };

  const onUpdateProfile = async (values) => {
    setLoading(true);
    try {
      await profileApi.updateProfile(values);
      message.success("Cập nhật thông tin thành công ✨");
      setUser({ ...user, ...values });
    } catch (err) {
      message.error("Cập nhật thất bại");
    } finally {
      setLoading(false);
    }
  };

  const onChangePassword = async (values) => {
    setLoading(true);
    try {
      await profileApi.changePassword(values);
      message.success("Đổi mật khẩu thành công! Hãy bảo mật mật khẩu mới.");
      pwdForm.resetFields();
    } catch (err) {
      message.error(err.response?.data?.message || "Mật khẩu cũ không chính xác");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '0 0 40px 0', animation: 'fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}>
      
      <div style={{ marginBottom: 32 }}>
        <Title level={2} style={{ margin: 0, fontWeight: 800 }}>Thiết lập tài khoản</Title>
        <Text type="secondary">Quản lý thông tin định danh và bảo mật cá nhân</Text>
      </div>

      <Row gutter={[32, 32]}>
        {/* LEFT: PROFESSIONAL IDENTITY CARD */}
        <Col xs={24} lg={9} xl={8}>
          <Card 
            bordered={false} 
            style={{ 
              borderRadius: '24px', 
              boxShadow: '0 20px 40px rgba(0,0,0,0.04)',
              overflow: 'hidden'
            }}
            bodyStyle={{ padding: 0 }}
          >
            {/* Cover Photo Gradient */}
            <div style={{ 
              height: '140px', 
              background: 'linear-gradient(45deg, #eb2f96 0%, #722ed1 100%)',
              position: 'relative'
            }}>
                <div style={{ position: 'absolute', bottom: -50, left: '50%', transform: 'translateX(-50%)' }}>
                    <Badge count={<div style={{ background: '#fff', padding: 6, borderRadius: '50%', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}><Camera size={16} color="#eb2f96"/></div>} offset={[-10, 90]}>
                        <Avatar
                            size={110}
                            src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user?.full_name}`}
                            style={{ 
                                border: '5px solid #fff', 
                                boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
                                backgroundColor: '#fdf2f8'
                            }}
                        />
                    </Badge>
                </div>
            </div>
            
            <div style={{ padding: '70px 32px 32px 32px', textAlign: 'center' }}>
              <Title level={3} style={{ marginBottom: 8, fontWeight: 700 }}>{user?.full_name}</Title>
              <Tag color="magenta" style={{ borderRadius: '20px', padding: '4px 16px', border: 'none', fontWeight: 600 }}>
                <Space><ShieldCheck size={14}/> {user?.role?.toUpperCase()}</Space>
              </Tag>

              <Divider style={{ margin: '32px 0' }} />
              
              <div style={{ textAlign: 'left', background: '#f8fafc', padding: '20px', borderRadius: '16px' }}>
                <Space direction="vertical" size={16} style={{ width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: '#fff', p: 8, borderRadius: 8, display: 'flex', padding: 8 }}>
                        <Mail size={16} color="#eb2f96" />
                    </div>
                    <div>
                        <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Email liên hệ</Text>
                        <Text strong>{user?.email}</Text>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: '#fff', p: 8, borderRadius: 8, display: 'flex', padding: 8 }}>
                        <Phone size={16} color="#eb2f96" />
                    </div>
                    <div>
                        <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Số điện thoại</Text>
                        <Text strong>{user?.phone || 'Chưa cập nhật'}</Text>
                    </div>
                  </div>
                </Space>
              </div>

              <div style={{ marginTop: 24, padding: '16px', border: '1px dashed #f0f0f0', borderRadius: '12px' }}>
                <Text type="secondary" style={{ fontSize: 13 }}>
                   Ngày gia nhập: <Text strong>{dayjs(user?.created_at).format("DD/MM/YYYY")}</Text>
                </Text>
              </div>
            </div>
          </Card>
        </Col>

        {/* RIGHT: CONFIGURATION AREA */}
        <Col xs={24} lg={15} xl={16}>
          <Card 
            bordered={false} 
            style={{ 
              borderRadius: '24px', 
              boxShadow: '0 20px 40px rgba(0,0,0,0.03)',
            }}
            bodyStyle={{ padding: '8px 32px 32px 32px' }}
          >
            <Tabs 
              defaultActiveKey="1" 
              className="profile-tabs-luxury"
              size="large"
              items={[
                {
                  key: '1',
                  label: <Space><UserCog size={18} /><span>Thông tin cơ bản</span></Space>,
                  children: (
                    <div style={{ paddingTop: 24 }}>
                        <Title level={5} style={{ marginBottom: 24 }}>Cập nhật thông tin định danh</Title>
                        <Form
                        layout="vertical"
                        form={form}
                        onFinish={onUpdateProfile}
                        >
                        <Row gutter={24}>
                            <Col xs={24} md={12}>
                                <Form.Item label={<Text strong>Họ và tên đầy đủ</Text>} name="full_name" rules={[{ required: true }]}>
                                    <Input 
                                        size="large" 
                                        prefix={<User size={18} color="#94a3b8" style={{marginRight: 8}}/>} 
                                        placeholder="Nguyễn Văn A" 
                                        style={{ borderRadius: 12, height: 50 }}
                                    />
                                </Form.Item>
                            </Col>
                            <Col xs={24} md={12}>
                                <Form.Item label={<Text strong>Số điện thoại</Text>} name="phone">
                                    <Input 
                                        size="large" 
                                        prefix={<Phone size={18} color="#94a3b8" style={{marginRight: 8}}/>} 
                                        placeholder="090xxxxxxx" 
                                        style={{ borderRadius: 12, height: 50 }}
                                    />
                                </Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label={<Text strong>Email đăng nhập (Không thể thay đổi)</Text>} name="email">
                                    <Input 
                                        size="large" 
                                        prefix={<Mail size={18} color="#cbd5e1" style={{marginRight: 8}}/>} 
                                        disabled 
                                        style={{ borderRadius: 12, height: 50, background: '#f8fafc' }} 
                                    />
                                </Form.Item>
                            </Col>
                        </Row>

                        <Button 
                            type="primary" 
                            htmlType="submit" 
                            loading={loading}
                            style={{ 
                                height: 50, 
                                borderRadius: '12px', 
                                background: 'linear-gradient(135deg, #eb2f96 0%, #722ed1 100%)',
                                border: 'none',
                                marginTop: 16,
                                padding: '0 40px',
                                fontWeight: 700,
                                boxShadow: '0 8px 15px rgba(235, 47, 150, 0.2)'
                            }}
                        >
                            LƯU THAY ĐỔI
                        </Button>
                        </Form>
                    </div>
                  )
                },
                {
                  key: '2',
                  label: <Space><KeyRound size={18} /><span>Bảo mật tài khoản</span></Space>,
                  children: (
                    <div style={{ paddingTop: 24 }}>
                        <Title level={5} style={{ marginBottom: 8 }}>Đổi mật khẩu</Title>
                        <Paragraph type="secondary" style={{ marginBottom: 24 }}>
                            Để đảm bảo an toàn, hãy sử dụng mật khẩu mạnh bao gồm chữ cái, số và ký tự đặc biệt.
                        </Paragraph>
                        <Form 
                        layout="vertical" 
                        form={pwdForm} 
                        onFinish={onChangePassword}
                        style={{ maxWidth: 450 }}
                        >
                        <Form.Item
                            label={<Text strong>Mật khẩu hiện tại</Text>}
                            name="oldPassword"
                            rules={[{ required: true, message: 'Nhập mật khẩu cũ' }]}
                        >
                            <Input.Password 
                                size="large"
                                prefix={<Lock size={18} color="#94a3b8" style={{marginRight: 8}}/>} 
                                placeholder="••••••••" 
                                style={{ borderRadius: 12, height: 50 }}
                            />
                        </Form.Item>

                        <Form.Item
                            label={<Text strong>Mật khẩu mới</Text>}
                            name="newPassword"
                            rules={[{ required: true, message: 'Nhập mật khẩu mới' }, { min: 6, message: 'Tối thiểu 6 ký tự' }]}
                        >
                            <Input.Password 
                                size="large"
                                prefix={<KeyRound size={18} color="#eb2f96" style={{marginRight: 8}}/>} 
                                placeholder="Tối thiểu 6 ký tự" 
                                style={{ borderRadius: 12, height: 50 }}
                            />
                        </Form.Item>

                        <Button 
                            type="primary" 
                            htmlType="submit" 
                            loading={loading}
                            danger
                            style={{ 
                                height: 50, 
                                borderRadius: '12px', 
                                marginTop: 16,
                                padding: '0 40px',
                                fontWeight: 700,
                                border: 'none',
                                background: '#f43f5e'
                            }}
                        >
                            XÁC NHẬN CẬP NHẬT MẬT KHẨU
                        </Button>
                        </Form>
                    </div>
                  )
                }
              ]}
            />
          </Card>
        </Col>
      </Row>

      <style>{`
        .profile-tabs-luxury .ant-tabs-nav::before { border-bottom: 2px solid #f1f5f9; }
        .profile-tabs-luxury .ant-tabs-tab { padding: 16px 0 !important; margin-right: 32px !important; }
        .profile-tabs-luxury .ant-tabs-tab-active .ant-tabs-tab-btn { color: #eb2f96 !important; font-weight: 700; }
        .profile-tabs-luxury .ant-tabs-ink-bar { background: #eb2f96 !important; height: 3px !important; }
        
        .ant-form-item-label > label { font-size: 13px !important; color: #475569 !important; }
        
        .ant-input-affix-wrapper-lg { padding: 10px 16px !important; border: 1px solid #e2e8f0 !important; }
        .ant-input-affix-wrapper-focused { border-color: #eb2f96 !important; box-shadow: 0 0 0 4px rgba(235, 47, 150, 0.1) !important; }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}