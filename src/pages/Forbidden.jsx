import { Button, Typography, Space } from "antd";
import { useNavigate } from "react-router-dom";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";

const { Title, Text } = Typography;

export default function Forbidden() {
  const navigate = useNavigate();

  return (
    <div style={{
      height: "calc(100vh - 120px)", // Trừ đi chiều cao của Header/Sidebar nếu có
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #fff5f8 0%, #fff 100%)",
      borderRadius: "24px",
      margin: "20px",
      overflow: "hidden",
      position: "relative"
    }}>
      {/* Các vòng tròn trang trí ẩn sau nền */}
      <div style={{
        position: "absolute",
        width: "300px",
        height: "300px",
        background: "rgba(235, 47, 150, 0.05)",
        borderRadius: "50%",
        top: "-100px",
        right: "-100px",
      }} />

      <div style={{
        textAlign: "center",
        padding: "40px",
        background: "rgba(255, 255, 255, 0.7)",
        backdropFilter: "blur(10px)",
        borderRadius: "32px",
        border: "1px solid rgba(235, 47, 150, 0.1)",
        boxShadow: "0 20px 40px rgba(0,0,0,0.02)",
        maxWidth: "500px",
        zIndex: 1
      }}>
        {/* ICON NỔI BẬT */}
        <div style={{
          width: "80px",
          height: "80px",
          background: "#fff0f6",
          borderRadius: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 24px",
          boxShadow: "0 8px 16px rgba(235, 47, 150, 0.1)"
        }}>
          <ShieldAlert size={40} color="#eb2f96" strokeWidth={1.5} />
        </div>

        {/* NỘI DUNG */}
        <Title level={1} style={{ 
          margin: 0, 
          fontSize: "64px", 
          fontWeight: 800, 
          background: "linear-gradient(45deg, #eb2f96, #722ed1)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent"
        }}>
          403
        </Title>
        
        <Title level={3} style={{ marginTop: 0, color: "#262626" }}>
          Khu vực hạn chế
        </Title>
        
        <Text type="secondary" style={{ fontSize: "16px", display: "block", marginBottom: "32px" }}>
          Xin lỗi! Bạn không có quyền truy cập vào nội dung này. <br />
          Vui lòng liên hệ quản trị viên nếu bạn tin rằng đây là một sai sót.
        </Text>

        {/* NÚT THAO TÁC */}
        <Space size="middle">
          <Button 
            size="large" 
            icon={<ArrowLeft size={16} />} 
            onClick={() => navigate(-1)}
            style={{ borderRadius: "12px", height: "45px", fontWeight: 500 }}
          >
            Quay lại
          </Button>
          
          <Button 
            type="primary" 
            size="large" 
            icon={<Home size={16} />} 
            onClick={() => navigate("/")}
            style={{ 
              borderRadius: "12px", 
              height: "45px", 
              background: "#eb2f96", 
              borderColor: "#eb2f96",
              boxShadow: "0 4px 12px rgba(235, 47, 150, 0.3)",
              fontWeight: 500
            }}
          >
            Về Dashboard
          </Button>
        </Space>
      </div>

      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}