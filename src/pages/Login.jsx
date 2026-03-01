import { Form, Input, Button, Card, Typography, message, Space } from "antd";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
// Thay bằng dòng này:
import { MailOutlined, LockOutlined } from "@ant-design/icons"; // Giữ lại icon của Form Antd cho tiện
import { Sparkles } from "lucide-react"; // Lấy Sparkles từ đây
const { Title, Text } = Typography;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      await login(values);
      navigate("/");
    } catch (err) {
      message.error(err.response?.data?.message || "Sai email hoặc mật khẩu");
    }
  };

  return (
    <div style={styles.wrapper}>
      {/* Các hạt trang trí lấp lánh trên nền */}
      <div className="bg-decor-1"></div>
      <div className="bg-decor-2"></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{ zIndex: 1 }}
      >
        <Card style={styles.card} bordered={false}>
          {/* LOGO AREA */}
          <div style={{ textAlign: "center", marginBottom: 30 }}>
            <div style={styles.logoCircle}>
              <Sparkles style={{ fontSize: 32, color: "#fff" }} />
            </div>
            <Title level={2} style={{ margin: "12px 0 0 0", letterSpacing: '2px' }}>
              HIGHSKIN <span style={{ color: "#eb2f96", fontWeight: 300 }}>SPA</span>
            </Title>
            <Text type="secondary" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '3px' }}>
              Management System
            </Text>
          </div>

          <Form layout="vertical" onFinish={onFinish} size="large">
            <Form.Item
              name="email"
              rules={[
                { required: true, message: "Vui lòng nhập email" },
                { type: "email", message: "Email không đúng định dạng" },
              ]}
            >
              <Input 
                prefix={<MailOutlined style={{ color: '#bfbfbf' }} />} 
                placeholder="Email quản trị" 
                style={styles.input}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
            >
              <Input.Password 
                prefix={<LockOutlined style={{ color: '#bfbfbf' }} />} 
                placeholder="Mật khẩu"
                style={styles.input}
              />
            </Form.Item>

            <div style={{ textAlign: 'right', marginBottom: 20 }}>
              <Text style={{ color: '#eb2f96', cursor: 'pointer', fontSize: 13 }}>Quên mật khẩu?</Text>
            </div>

            <Button 
              type="primary" 
              htmlType="submit" 
              block 
              style={styles.loginBtn}
              className="login-button-hover"
            >
              ĐĂNG NHẬP
            </Button>
          </Form>

          <div style={{ textAlign: 'center', marginTop: 30 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              © 2026 HighSkin Spa. All rights reserved.
            </Text>
          </div>
        </Card>
      </motion.div>

      <style>{`
        .bg-decor-1 {
          position: absolute; width: 400px; height: 400px;
          background: rgba(235, 47, 150, 0.15);
          border-radius: 50%; top: -100px; left: -100px; filter: blur(80px);
        }
        .bg-decor-2 {
          position: absolute; width: 300px; height: 300px;
          background: rgba(114, 46, 209, 0.1);
          border-radius: 50%; bottom: -50px; right: -50px; filter: blur(60px);
        }
        .login-button-hover:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(235, 47, 150, 0.3) !important;
        }
      `}</style>
    </div>
  );
}

const styles = {
  wrapper: {
    height: "100vh",
    background: "#fdfdfd",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    overflow: "hidden"
  },
  card: {
    width: 420,
    borderRadius: 30,
    boxShadow: "0 20px 60px rgba(0,0,0,0.05)",
    padding: "20px 10px",
    background: "rgba(255, 255, 255, 0.9)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.7)"
  },
  logoCircle: {
    width: 70,
    height: 70,
    background: "linear-gradient(135deg, #eb2f96 0%, #722ed1 100%)",
    borderRadius: "22px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto",
    boxShadow: "0 10px 20px rgba(235, 47, 150, 0.2)"
  },
  input: {
    borderRadius: "12px",
    padding: "10px 15px",
    background: "#fcfcfc"
  },
  loginBtn: {
    height: 50,
    borderRadius: "15px",
    background: "linear-gradient(90deg, #eb2f96 0%, #722ed1 100%)",
    border: "none",
    fontWeight: "bold",
    letterSpacing: "1px",
    transition: "all 0.3s"
  },
};