import React, { useState } from "react";
import { Layout, ConfigProvider } from "antd";
import Sidebar from "../components/Sidebar";
import AppHeader from "../components/Header";
import { Outlet } from "react-router-dom";

const { Content, Footer } = Layout;

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);

  // Cấu hình kích thước động
  const SIDEBAR_WIDTH = 260;
  const SIDEBAR_COLLAPSED_WIDTH = 80;
  const currentMargin = collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH;

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#eb2f96",
          borderRadius: 12,
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
      }}
    >
      <Layout style={{ minHeight: "100vh", background: "#fcfcfd" }}>
        {/* SIDEBAR: Cố định bên trái */}
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

        <Layout
          style={{
            marginLeft: currentMargin,
            transition: "all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1)",
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* HEADER: Có hiệu ứng Blur khi cuộn */}
          <AppHeader collapsed={collapsed} />

          {/* MAIN CONTENT AREA */}
          <Content
            style={{
              flex: 1,
            }}
          >
            {/* Wrapper để khống chế chiều rộng và tạo hiệu ứng vào trang */}
            <main
              style={{
                maxWidth: 1600,
                margin: "0 auto",
                animation: "pageEnter 0.4s ease-out",
              }}
            >
              <Outlet />
            </main>
          </Content>

          {/* FOOTER: Tinh tế, nhẹ nhàng */}
          <Footer
            style={{
              background: "transparent",
              textAlign: "center",
              padding: "40px 20px",
            }}
          >
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              gap: '8px' 
            }}>
              <span style={{ 
                fontSize: '11px', 
                letterSpacing: '3px', 
                color: '#bfbfbf',
                fontWeight: 500
              }}>
                HIGHSKIN SPA SYSTEM
              </span>
              <div style={{ 
                height: '1px', 
                width: '30px', 
                background: 'linear-gradient(90deg, transparent, #eb2f96, transparent)' 
              }} />
              <span style={{ 
                fontSize: '10px', 
                color: '#d9d9d9',
                fontStyle: 'italic'
              }}>
                © 2026 CLINIC MANAGEMENT EDITION • V2.5
              </span>
            </div>
          </Footer>
        </Layout>

        {/* GLOBAL CSS FOR LAYOUT */}
        <style>{`
          /* Hiệu ứng vào trang mượt mà */
          @keyframes pageEnter {
            from { 
              opacity: 0; 
              transform: translateY(12px) scale(0.99); 
            }
            to { 
              opacity: 1; 
              transform: translateY(0) scale(1); 
            }
          }

          /* Tùy chỉnh Scrollbar toàn hệ thống */
          ::-webkit-scrollbar {
            width: 6px;
            height: 6px;
          }
          ::-webkit-scrollbar-track {
            background: transparent;
          }
          ::-webkit-scrollbar-thumb {
            background: #e8e8e8;
            border-radius: 10px;
          }
          ::-webkit-scrollbar-thumb:hover {
            background: #eb2f96;
            opacity: 0.5;
          }

          /* Đảm bảo nội dung không bị dính vào Header fixed (nếu Header dùng fixed) */
          .ant-layout-header {
            z-index: 1000;
          }
        `}</style>
      </Layout>
    </ConfigProvider>
  );
}