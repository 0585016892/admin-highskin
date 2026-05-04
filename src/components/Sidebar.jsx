import React from "react"; // Xóa useState ở đây
import { Layout, Menu, Typography, Space, Tag } from "antd";
import {
  LayoutDashboard,
  Users,
  UserRoundCog,
  Sparkles,
  CalendarDays,
  ReceiptText,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Crown
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "../assets/logo.png";

const { Sider } = Layout;
const { Text, Title } = Typography;

// Nhận props từ AdminLayout
export default function Sidebar({ collapsed, setCollapsed }) {
  const location = useLocation();
  const { user } = useAuth();
  
  // XÓA DÒNG NÀY: const [collapsed, setCollapsed] = useState(false); 👈 Lỗi ở đây

  const role = user?.role || "staff";

  const menuItems = [
    {
      key: "/",
      icon: <LayoutDashboard size={20} color="#eb2f96" strokeWidth={2.5} />,
      label: <Link to="/">Dashboard</Link>,
      roles: ["admin", "staff"],
    },
    {
      key: "/users",
      icon: <UserRoundCog size={20} color="#eb2f96" strokeWidth={2.5} />,
      label: <Link to="/users">Nhân viên</Link>,
      roles: ["admin"],
    },
    {
      key: "/customers",
      icon: <Users size={20} color="#eb2f96" strokeWidth={2.5} />,
      label: <Link to="/customers">Khách hàng</Link>,
      roles: ["admin", "staff"],
    },
    {
      key: "/services",
      icon: <Sparkles size={20} color="#eb2f96" strokeWidth={2.5} />,
      label: <Link to="/services">Dịch vụ</Link>,
      roles: ["admin"],
    },
     {
      key: "/products",
      icon: <Sparkles size={20} color="#eb2f96" strokeWidth={2.5} />,
      label: <Link to="/products">Sản phẩm</Link>,
      roles: ["admin"],
    },
    {
      key: "/appointments",
      icon: <CalendarDays size={20} color="#eb2f96" strokeWidth={2.5} />,
      label: <Link to="/appointments">Lịch hẹn</Link>,
      roles: ["admin", "staff"],
    },
    {
      key: "/invoices",
      icon: <ReceiptText size={20} color="#eb2f96" strokeWidth={2.5} />,
      label: <Link to="/invoices">Hoá đơn</Link>,
      roles: ["admin", "staff"],
    },
    {
      key: "/membership",
      icon: <Crown size={20} color="#eb2f96" strokeWidth={2.5} />,
      label: <Link to="/membership">Membership</Link>,
      roles: ["admin"],
    },
    {
      key: "/report",
      icon: <BarChart3 size={20} color="#eb2f96" strokeWidth={2.5} />,
      label: <Link to="/report">Báo cáo</Link>,
      roles: ["admin"],
    },
  ];

  const filteredMenus = menuItems.filter((item) => item.roles.includes(role));

  if (!user) return null;

  return (
    <Sider
      collapsible 
      collapsed={collapsed} 
      onCollapse={(value) => setCollapsed(value)}
      width={280}
      collapsedWidth={80}
      theme="light"
      trigger={
        <div style={{ 
          borderTop: '1px solid #f0f0f0', 
          color: '#eb2f96',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '50px'
        }}>
          {collapsed ? <ChevronRight size={20} /> : <Space><ChevronLeft size={18}/> <Text size="small">Thu gọn</Text></Space>}
        </div>
      }
      style={{
        height: "100vh",
        position: "fixed",
        left: 0,
        top: 0,
        bottom: 0,
        background: "#fff",
        boxShadow: "10px 0 40px rgba(235, 47, 150, 0.04)",
        zIndex: 10, 
        borderRight: "1px solid rgba(235, 47, 150, 0.08)",
      }}
    >
      {/* LOGO AREA */}
      <div style={{ 
        padding: collapsed ? "20px 0" : "40px 24px 30px", 
        textAlign: "center",
        transition: "all 0.3s" 
      }}>
        <img
          src={Logo}
          alt="HighSkin"
          style={{
            width: collapsed ? 40 : 70,
            height: collapsed ? 40 : 70,
            borderRadius: collapsed ? 12 : 22,
            transition: "all 0.3s",
            boxShadow: "0 8px 20px rgba(235, 47, 150, 0.15)",
          }}
        />
        
        {!collapsed && (
          <div style={{ marginTop: 16, animation: 'fadeIn 0.3s' }}>
            <Title level={4} style={{ margin: 0, letterSpacing: "2px", fontSize: 18 }}>
              HIGHSKIN <Text style={{ color: "#eb2f96", fontWeight: 300 }}>SPA</Text>
            </Title>
            <Tag color="magenta" style={{ border: "none", borderRadius: 6, fontSize: 10, marginTop: 8 }}>
              {role.toUpperCase()}
            </Tag>
          </div>
        )}
      </div>

      {/* MENU */}
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        style={{ borderRight: 0, padding: "0 10px" }}
        className="custom-sidebar-menu"
        items={filteredMenus.map((item) => ({
          key: item.key,
          icon: item.icon,
          label: item.label,
        }))}
      />

      {/* BOTTOM INFO */}
      {!collapsed && (
        <div style={{ position: "absolute", bottom: 70, left: 0, width: "100%", padding: "0 24px" }}>
          <div style={{ 
            padding: "12px", 
            background: "linear-gradient(135deg, #fff0f6 0%, #fff 100%)", 
            borderRadius: 16,
            border: "1px solid #ffadd2"
          }}>
            <Text strong style={{ fontSize: 11, color: "#eb2f96" }}>v2.0.4 Premium</Text>
          </div>
        </div>
      )}

      <style>{`
        .ant-layout-sider-trigger {
          background: #fff !important;
        }
        .custom-sidebar-menu .ant-menu-item {
          border-radius: 12px !important;
          margin-bottom: 4px !important;
        }
        .custom-sidebar-menu .ant-menu-item-selected {
          background: linear-gradient(90deg, #eb2f96 0%, #ff85c0 100%) !important;
          color: #fff !important;
        }
        @keyframes fadeIn {
          from { opacity: 0; } to { opacity: 1; }
        }
      `}</style>
    </Sider>
  );
}