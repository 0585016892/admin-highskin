import React from "react";
import { Layout, Menu, Typography, Space, Tag, ConfigProvider } from "antd";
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
  Crown,
  ShoppingBag
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "../assets/logo.png";

const { Sider } = Layout;
const { Text } = Typography;

export default function Sidebar({ collapsed, setCollapsed }) {
  const location = useLocation();
  const { user } = useAuth();
  const role = user?.role || "staff";

  // Cấu trúc menu phân loại chuyên nghiệp hơn
  const menuConfig = [
    {
      title: "Tổng quan",
      roles: ["admin", "staff"],
      items: [
        {
          key: "/",
          icon: <LayoutDashboard size={20} />,
          label: <Link to="/">Dashboard</Link>,
          roles: ["admin", "staff"],
        },
      ]
    },
    {
      title: "Vận hành",
      roles: ["admin", "staff"],
      items: [
        {
          key: "/appointments",
          icon: <CalendarDays size={20} />,
          label: <Link to="/appointments">Lịch hẹn</Link>,
          roles: ["admin", "staff"],
        },
        {
          key: "/customers",
          icon: <Users size={20} />,
          label: <Link to="/customers">Khách hàng</Link>,
          roles: ["admin", "staff"],
        },
        {
          key: "/invoices",
          icon: <ReceiptText size={20} />,
          label: <Link to="/invoices">Hoá đơn</Link>,
          roles: ["admin", "staff"],
        },
      ]
    },
    {
      title: "Quản trị",
      roles: ["admin"],
      items: [
        {
          key: "/services",
          icon: <Sparkles size={20} />,
          label: <Link to="/services">Dịch vụ</Link>,
          roles: ["admin"],
        },
        {
          key: "/products",
          icon: <ShoppingBag size={20} />,
          label: <Link to="/products">Sản phẩm</Link>,
          roles: ["admin"],
        },
        {
          key: "/membership",
          icon: <Crown size={20} />,
          label: <Link to="/membership">Membership</Link>,
          roles: ["admin"],
        },
        {
          key: "/users",
          icon: <UserRoundCog size={20} />,
          label: <Link to="/users">Nhân viên</Link>,
          roles: ["admin"],
        },
        {
          key: "/report",
          icon: <BarChart3 size={20} />,
          label: <Link to="/report">Báo cáo</Link>,
          roles: ["admin"],
        },
      ]
    }
  ];

  // Lọc menu theo role
  const filteredGroups = menuConfig
    .filter(group => group.roles.includes(role))
    .map(group => ({
      ...group,
      items: group.items.filter(item => item.roles.includes(role))
    }));

  if (!user) return null;

  return (
    <ConfigProvider
      theme={{
        components: {
          Menu: {
            itemSelectedBg: "#fff0f6",
            itemSelectedColor: "#eb2f96",
            itemHoverBg: "#fff0f6",
            itemActiveBg: "#fff0f6",
            itemBorderRadius: 10,
          },
        },
      }}
    >
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={260}
        collapsedWidth={80}
        theme="light"
        trigger={null} // Tự custom trigger ở dưới hoặc trong Header
        style={{
          height: "100vh",
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
          background: "#fff",
          boxShadow: "4px 0 24px rgba(0, 0, 0, 0.02)",
          zIndex: 100,
          borderRight: "1px solid #f0f0f0",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* LOGO AREA */}
        <div style={{ 
          padding: collapsed ? "24px 0" : "32px 24px", 
          textAlign: "center",
          marginBottom: 8
        }}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <img
              src={Logo}
              alt="Logo"
              style={{
                width: collapsed ? 36 : 56,
                height: collapsed ? 36 : 56,
                borderRadius: 14,
                transition: "all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1)",
                boxShadow: "0 8px 16px rgba(235, 47, 150, 0.15)",
              }}
            />
            {!collapsed && <div className="logo-dot" />}
          </div>
          
          {!collapsed && (
            <div style={{ marginTop: 16, animation: 'slideUp 0.4s ease' }}>
              <Text strong style={{ fontSize: 16, letterSpacing: "1px", display: 'block' }}>
                HIGHSKIN <span style={{ color: "#eb2f96", fontWeight: 300 }}>SPA</span>
              </Text>
              <Tag color="magenta" bordered={false} style={{ fontSize: 10, marginTop: 4, borderRadius: 4, fontWeight: 600 }}>
                {role.toUpperCase()}
              </Tag>
            </div>
          )}
        </div>

        {/* MENU AREA */}
        <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "0 12px" }}>
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            style={{ borderRight: 0 }}
            items={filteredGroups.flatMap((group, gIdx) => [
               // Thêm nhãn Group nếu không thu gọn
               !collapsed ? {
                key: `g-${gIdx}`,
                type: 'group',
                label: <span style={{ paddingLeft: 8, fontSize: 11, color: '#bfbfbf', textTransform: 'uppercase' }}>{group.title}</span>,
              } : null,
              ...group.items.map(item => ({
                key: item.key,
                icon: React.cloneElement(item.icon, { 
                  size: 20, 
                  strokeWidth: location.pathname === item.key ? 2.5 : 2,
                  color: location.pathname === item.key ? "#eb2f96" : "#8c8c8c"
                }),
                label: item.label,
              }))
            ]).filter(Boolean)}
          />
        </div>

        {/* BOTTOM SECTION */}
        <div style={{ padding: "20px 12px", borderTop: "1px solid #f5f5f5" }}>
          <div 
            onClick={() => setCollapsed(!collapsed)}
            style={{
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'space-between',
              padding: collapsed ? 0 : '0 12px',
              cursor: 'pointer',
              borderRadius: 8,
              background: '#fafafa',
              transition: 'all 0.2s'
            }}
            className="collapse-btn"
          >
            {!collapsed && <Text type="secondary" style={{ fontSize: 13 }}>Thu gọn</Text>}
            {collapsed ? <ChevronRight size={18} color="#8c8c8c"/> : <ChevronLeft size={18} color="#8c8c8c"/>}
          </div>
        </div>

        <style>{`
          .ant-menu-inline, .ant-menu-vertical { border-right: none !important; }
          .ant-menu-item { margin-top: 4px !important; transition: all 0.2s !important; }
          .ant-menu-item-selected { font-weight: 600 !important; }
          .ant-menu-item-selected::after { display: none !important; }
          
          .collapse-btn:hover { background: #f0f0f0 !important; }
          
          .logo-dot {
            position: absolute;
            bottom: 2px;
            right: 2px;
            width: 10px;
            height: 10px;
            background: #52c41a;
            border: 2px solid #fff;
            border-radius: 50%;
          }

          @keyframes slideUp {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }

          /* Tùy chỉnh scrollbar cho menu */
          div::-webkit-scrollbar { width: 4px; }
          div::-webkit-scrollbar-thumb { background: #f0f0f0; border-radius: 10px; }
        `}</style>
      </Sider>
    </ConfigProvider>
  );
}