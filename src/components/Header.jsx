import React, { useEffect, useRef, useState } from "react";
import { Layout, Dropdown, Avatar, Space, Badge, Button, Typography, Input, Tag, List, Spin, message } from "antd";
import { User, LogOut, Bell, Settings, ChevronDown, Search, Sparkles, Command } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import dashboardApi from "../api/dashboardApi";
import SearchResultModal from "./SearchResultModal";
import { Link } from "react-router-dom"; // Đảm bảo đã import Link
const { Header } = Layout;
const { Text, Title } = Typography;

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
console.log(user);

  /* ================= SEARCH LOGIC ================= */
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

const menu = {
  onClick: ({ key }) => {
    // Chỉ xử lý logout bằng code, các key khác đã có <Link> lo
    if (key === "logout") logout();
  },
  items: [
    { 
      key: "profile", 
      icon: <User size={14} />, 
      label: <Link to="/profile">Hồ sơ cá nhân</Link> // Thêm thẻ Link vào đây
    },
    { 
      key: "settings", 
      icon: <Settings size={14} />, 
      label: <Link to="/settings">Cài đặt tài khoản</Link> // Thêm thẻ Link vào đây
    },
    { type: "divider" },
    { 
      key: "logout", 
      icon: <LogOut size={14} />, 
      label: "Đăng xuất", 
      danger: true 
    },
  ],
};

  return (
    <>
      <Header
        style={{
          background: "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(10px)",
          padding: "0 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 72,
          position: "sticky",
          top: 0,
          zIndex: 1000,
          borderBottom: "1px solid rgba(235, 47, 150, 0.1)",
          boxShadow: "0 2px 10px rgba(0,0,0,0.02)"
        }}
      >
        {/* LEFT: BRANDING */}
        <Space size={12}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: "linear-gradient(135deg, #eb2f96 0%, #722ed1 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(235, 47, 150, 0.3)"
          }}>
            <Sparkles size={22} color="#fff" fill="#fff" />
          </div>
          <div style={{ lineHeight: 1 }}>
            <Title level={4} style={{ margin: 0, letterSpacing: '1px' }}>
              HIGHSKIN <Text style={{ color: "#eb2f96", fontWeight: 300 }}>SPA</Text>
            </Title>
            <Text style={{ fontSize: 10, color: '#999', textTransform: 'uppercase', letterSpacing: '2px' }}>Management Tool</Text>
          </div>
        </Space>

        {/* CENTER: SEARCH BAR (REDESIGNED) */}
        <div ref={searchRef} style={{ position: "relative", width: 450 }}>
          <Input
            placeholder="Tìm kiếm nhanh (Ctrl + K)..."
            prefix={<Search size={18} color="#eb2f96" style={{ marginRight: 8 }} />}
            suffix={<Tag style={{ borderRadius: 4, margin: 0, fontSize: 10, background: '#f5f5f5' }}>⌘ K</Tag>}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{
              height: 42,
              borderRadius: 20,
              border: "1px solid #f0f0f0",
              background: "#f8f9fa",
              paddingLeft: 15,
            }}
            className="header-search-input"
          />

          {keyword && (
            <div style={{
              position: "absolute",
              top: 50,
              width: "100%",
              background: "#fff",
              borderRadius: 16,
              boxShadow: "0 10px 40px rgba(0,0,0,0.12)",
              zIndex: 1000,
              maxHeight: 400,
              overflow: "hidden",
              border: "1px solid #f0f0f0"
            }}>
              {loading ? (
                <div style={{ padding: 24, textAlign: "center" }}><Spin /></div>
              ) : results.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center' }}>
                    <Text type="secondary">Không tìm thấy kết quả cho "{keyword}"</Text>
                </div>
              ) : (
                <List
                  dataSource={results}
                  renderItem={(item) => (
                    <List.Item
                      onClick={() => handleResultClick(item)}
                      className="search-result-item"
                      style={{ padding: '12px 20px', cursor: "pointer", transition: 'all 0.2s' }}
                    >
                      <Space size={12}>
                        <div style={{ 
                            width: 32, height: 32, borderRadius: 8, 
                            background: item.type === 'customer' ? '#e6f7ff' : '#fff0f6',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <Command size={14} color={item.type === 'customer' ? '#1890ff' : '#eb2f96'} />
                        </div>
                        <div>
                            <Text strong style={{ display: 'block' }}>
                                {item.name || item.service_name || `Hóa đơn #${item.id}`}
                            </Text>
                            <Tag color={item.type === 'customer' ? 'blue' : 'magenta'} style={{ fontSize: 9, borderRadius: 4 }}>
                                {item.type?.toUpperCase()}
                            </Tag>
                        </div>
                      </Space>
                    </List.Item>
                  )}
                />
              )}
            </div>
          )}
        </div>

        {/* RIGHT: USER ACTIONS */}
        <Space size={24}>
          <Badge count={3} offset={[-2, 8]} color="#eb2f96">
            <Button 
                type="text" 
                icon={<Bell size={22} color="#595959" />} 
                style={{ width: 40, height: 40, borderRadius: 10 }}
            />
          </Badge>

          <Dropdown menu={menu} trigger={["click"]} placement="bottomRight">
            <Space className="user-profile-trigger" style={{ cursor: "pointer", padding: '4px 8px', borderRadius: 12 }}>
              <Avatar
                size={40}
                src={`https://api.dicebear.com/7.x/micah/svg?seed=${user?.full_name || "admin"}`}
                style={{ border: '2px solid #eb2f96', boxShadow: '0 2px 8px rgba(235, 47, 150, 0.2)' }}
              />
              <div style={{ lineHeight: 1.2 }}>
                <Text strong style={{ display: 'block', fontSize: 14 }}>{user?.full_name || "Quản trị viên"}</Text>
                <Text type="secondary" style={{ fontSize: 11 }}>{user?.role || "Manager"}</Text>
              </div>
              <ChevronDown size={14} color="#bfbfbf" />
            </Space>
          </Dropdown>
        </Space>
      </Header>

      <style>{`
        .header-search-input:hover, .header-search-input:focus {
            background: #fff !important;
            border-color: #eb2f96 !important;
            box-shadow: 0 0 0 2px rgba(235, 47, 150, 0.1) !important;
        }
        .search-result-item:hover {
            background: #fff0f6;
        }
        .user-profile-trigger:hover {
            background: #f5f5f5;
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