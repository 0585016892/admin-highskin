import React, { useState } from "react";
import { Layout } from "antd";
import Sidebar from "../components/Sidebar";
import AppHeader from "../components/Header";
import { Outlet } from "react-router-dom";

const { Content } = Layout;

export default function AdminLayout() {
  // Quản lý trạng thái thu gọn tại đây để đồng bộ Layout
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout style={{ minHeight: "100vh", background: "#fdf8f8" }}>
      {/* Truyền props xuống Sidebar. 
          Lưu ý: Bạn cần cập nhật Sidebar.jsx để nhận 2 props này thay vì tự dùng useState bên trong.
      */}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <Layout 
        style={{ 
          // MarginLeft thay đổi động: 80px khi thu nhỏ, 280px khi mở rộng
          marginLeft: collapsed ? 80 : 280, 
          transition: "all 0.3s cubic-bezier(0.2, 0, 0, 1)", // Hiệu ứng mượt hơn
          background: "transparent"
        }}
      >
        <AppHeader />

        <Content
          style={{
            margin: "24px",
            minHeight: "280px",
          }}
        >
          {/* maxWidth 1400 giúp nội dung không bị quá loãng trên màn hình UltraWide,
              giữ được sự tập trung và thẩm mỹ.
          */}
          <div style={{ maxWidth: 1400, margin: "0 auto", animation: "fadeIn 0.5s ease" }}>
            <Outlet />
          </div>
        </Content>

        <footer style={{ 
          textAlign: 'center', 
          padding: '30px 20px', 
          color: '#d9d9d9',
          fontSize: '11px',
          letterSpacing: '2px',
          textTransform: 'uppercase'
        }}>
          HIGHSKIN SPA MANAGEMENT SYSTEM ©2026 
          <div style={{ marginTop: 4, color: '#eb2f96', fontSize: '9px', opacity: 0.6 }}>
            PREMIUM EXPERIENCE • CLINIC EDITION
          </div>
        </footer>
      </Layout>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </Layout>
  );
}