import React, { useEffect, useRef, useState } from "react";
import { Layout, Dropdown, Avatar, Space, Badge, Button, Typography, Input, Tag, List, Spin, message, Tooltip } from "antd";
import { User, LogOut, Bell, Settings, ChevronDown, Search, Sparkles, Command, Sun, Moon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import dashboardApi from "../api/dashboardApi";
import SearchResultModal from "./SearchResultModal";
import { Link } from "react-router-dom";

const { Header } = Layout;
const { Text } = Typography;

export default function AppHeader() {
  const { user, logout } = useAuth();
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [modalData, setModalData] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const searchRef = useRef(null);

  /* ================= SEARCH LOGIC (Debounced) ================= */
  useEffect(() => {
    if (!keyword.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await dashboardApi.search(keyword);
        setResults(res.data.data || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [keyword]);

  // Click outside to close search results
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setKeyword("");
        setResults([]);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleResultClick = async (item) => {
    try {
      setModalLoading(true);
      setOpenModal(true);
      setModalType(item.type);
      const res = await dashboardApi.getDetail(item.type, item.id);
      setModalData(res.data.data);
      setKeyword("");
      setResults([]);
    } catch {
      message.error("Không tải được chi tiết");
      setOpenModal(false);
    } finally {
      setModalLoading(false);
    }
  };

  const menuItems = [
    { 
      key: "profile", 
      icon: <User size={16} />, 
      label: <Link to="/profile" style={{ fontSize: '14px', padding: '4px 0' }}>Hồ sơ cá nhân</Link> 
    },
    { 
      key: "settings", 
      icon: <Settings size={16} />, 
      label: <Link to="/settings" style={{ fontSize: '14px', padding: '4px 0' }}>Cài đặt hệ thống</Link> 
    },
    { type: "divider" },
    { 
      key: "logout", 
      icon: <LogOut size={16} />, 
      label: <span style={{ fontSize: '14px' }}>Đăng xuất</span>, 
      danger: true,
      onClick: logout
    },
  ];

  return (
    <>
      <Header
        style={{
          background: "rgba(255, 255, 255, 0.7)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 70,
          position: "sticky",
          top: 0,
          zIndex: 999,
          borderBottom: "1px solid rgba(0, 0, 0, 0.06)",
        }}
      >
        {/* LEFT: MINIMAL BRANDING / GREETING */}
        <div style={{ width: 200 }}>
          <Space direction="vertical" size={0}>
            <Text strong style={{ fontSize: 16, display: 'block' }}>
              Xin chào!, {user?.full_name?.split(' ').pop()}! 👋
            </Text>
          </Space>
        </div>

        {/* CENTER: COMMAND SEARCH BAR */}
        <div ref={searchRef} style={{ position: "relative", flex: 1, maxWidth: 500 }}>
          <Input
            placeholder="Tìm khách hàng, dịch vụ hoặc hóa đơn..."
            prefix={<Search size={18} color="#eb2f96" />}
            suffix={
              <Space>
                {loading && <Spin size="small" />}
                <kbd className="search-kbd">⌘ K</kbd>
              </Space>
            }
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="modern-header-search"
          />

          {keyword && (
            <div className="search-dropdown-overlay">
              {loading ? (
                <div style={{ padding: 32, textAlign: "center" }}><Spin tip="Đang tìm kiếm..." /></div>
              ) : results.length === 0 ? (
                <div style={{ padding: 32, textAlign: 'center' }}>
                  <Command size={32} color="#d9d9d9" style={{ marginBottom: 8 }} />
                  <p style={{ color: '#8c8c8c', margin: 0 }}>Không tìm thấy kết quả nào</p>
                </div>
              ) : (
                <List
                  header={<div style={{ padding: '8px 16px', fontSize: 11, color: '#bfbfbf', fontWeight: 600 }}>KẾT QUẢ TÌM KIẾM</div>}
                  dataSource={results}
                  renderItem={(item) => (
                    <List.Item
                      onClick={() => handleResultClick(item)}
                      className="search-item-hover"
                      style={{ padding: '12px 16px', cursor: "pointer", border: 'none' }}
                    >
                      <Space size={14} style={{ width: '100%' }}>
                        <div className={`icon-wrapper ${item.type}`}>
                          {item.type === 'customer' ? <User size={16} /> : <ReceiptText size={16} />}
                        </div>
                        <div style={{ flex: 1 }}>
                          <Text strong style={{ display: 'block' }}>
                            {item.name || item.service_name || `Hóa đơn #${item.id}`}
                          </Text>
                          <Text type="secondary" style={{ fontSize: 11 }}>
                            {item.phone || item.code || "Thông tin hệ thống"}
                          </Text>
                        </div>
                        <Tag bordered={false} color={item.type === 'customer' ? 'processing' : 'magenta'}>
                          {item.type}
                        </Tag>
                      </Space>
                    </List.Item>
                  )}
                />
              )}
            </div>
          )}
        </div>

        {/* RIGHT: ACTIONS */}
        <div style={{ width: 280, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <Space size={16}>
            <Tooltip title="Thông báo">
              <Badge count={3} dot offset={[-2, 6]} color="#eb2f96">
                <Button 
                  type="text" 
                  icon={<Bell size={20} />} 
                  className="action-btn-circle"
                />
              </Badge>
            </Tooltip>

            <div className="vertical-divider" />

            <Dropdown menu={{ items: menuItems }} trigger={["click"]} placement="bottomRight">
              <div className="profile-pill">
                <Avatar
                  size={34}
                  src={`https://api.dicebear.com/7.x/micah/svg?seed=${user?.full_name}`}
                  style={{ backgroundColor: '#fff0f6', border: '1px solid #ffadd2' }}
                />
                {!user?.collapsed && (
                  <div className="profile-text">
                    <Text strong style={{ fontSize: 13, lineHeight: 1 }}>{user?.full_name}</Text>
                    <ChevronDown size={12} color="#8c8c8c" />
                  </div>
                )}
              </div>
            </Dropdown>
          </Space>
        </div>
      </Header>

      <style>{`
        .modern-header-search {
          height: 44px;
          border-radius: 12px;
          border: 1px solid transparent;
          background: rgba(0, 0, 0, 0.04) !important;
          transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
        }
        .modern-header-search:hover, .modern-header-search:focus {
          background: #fff !important;
          border-color: #eb2f96 !important;
          box-shadow: 0 4px 12px rgba(235, 47, 150, 0.08) !important;
        }
        .search-kbd {
          background: #fff;
          border: 1px solid #d9d9d9;
          border-radius: 4px;
          padding: 2px 6px;
          font-size: 10px;
          color: #bfbfbf;
          font-family: sans-serif;
        }
        .search-dropdown-overlay {
          position: absolute;
          top: 52px;
          left: 0;
          right: 0;
          background: #fff;
          border-radius: 14px;
          box-shadow: 0 12px 30px rgba(0,0,0,0.1);
          border: 1px solid #f0f0f0;
          overflow: hidden;
          animation: slideIn 0.2s ease-out;
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .search-item-hover:hover {
          background: #fafafa;
        }
        .icon-wrapper {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .icon-wrapper.customer { background: #e6f7ff; color: #1890ff; }
        .icon-wrapper.invoice { background: #fff0f6; color: #eb2f96; }
        
        .action-btn-circle {
          width: 40px;
          height: 40px;
          border-radius: 50% !important;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #595959;
        }
        .profile-pill {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 4px;
          padding-right: 12px;
          background: #fff;
          border: 1px solid #f0f0f0;
          border-radius: 30px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .profile-pill:hover {
          border-color: #eb2f96;
          background: #fff0f6;
        }
        .profile-text {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .vertical-divider {
          width: 1px;
          height: 24px;
          background: #f0f0f0;
          margin: 0 8px;
        }
      `}</style>

      <SearchResultModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        loading={modalLoading}
        type={modalType}
        data={modalData}
      />
    </>
  );
}

// Giả định thêm icon nếu chưa có
const ReceiptText = (props) => <Command {...props} />;