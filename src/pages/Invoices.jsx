import React, { useEffect, useState, useCallback } from "react";
import { 
  Table, Tag, Button, Modal, Select, message, Divider, 
  Card, Typography, Space, Form, Tooltip 
} from "antd";
import { 
  Wallet, Printer, CheckCircle2, 
  Clock, CreditCard, Banknote, FileText, Smartphone 
} from "lucide-react";
import dayjs from "dayjs";
import invoicesApi from "../api/invoicesApi";
import Pusher from "pusher-js";

const { Option } = Select;
const { Title, Text } = Typography;

// 1. Khởi tạo Pusher bên ngoài để dùng chung, tránh tạo nhiều kết nối gây tốn tài nguyên
const pusherClient = new Pusher("c258d7dc53d4386b3659", {
  cluster: "ap1",
  forceTLS: true
});

const MY_BANK = {
  BANK_ID: "MB",
  ACCOUNT_NO: "200318076666",
  TEMPLATE: "compact",
};

export default function Invoices() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const [method, setMethod] = useState("cash");
  const [printing, setPrinting] = useState(false);
  const [printDetail, setPrintDetail] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await invoicesApi.getAll();
      setData(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      message.error("Không tải được hoá đơn");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // 2. Logic lắng nghe Pusher - Chống Spam & Rác bộ nhớ
  useEffect(() => {
    if (!paying) return; // Nếu không ở trong modal thanh toán thì không lắng nghe

    const channel = pusherClient.subscribe("payment-channel");

    const onPaymentConfirmed = (eventData) => {
      // Dùng == để so sánh linh hoạt String và Number
      if (eventData.invoiceId == paying.id) {
        message.success({
          content: `Ting ting! Đã nhận thanh toán cho hóa đơn #INV-${paying.id}`,
          duration: 4,
          icon: <CheckCircle2 color="#52c41a" />,
          key: 'payment-msg' // Key cố định để chống hiện nhiều message trùng lặp
        });
        
        // Đóng modal và refresh data
        setPaying(null);
        setShowQR(false);
        loadData();
      }
    };

    channel.bind("payment-confirmed", onPaymentConfirmed);

    // Cleanup function: Tự động dọn dẹp listener khi đóng modal hoặc chuyển trang
    return () => {
      channel.unbind("payment-confirmed", onPaymentConfirmed);
      pusherClient.unsubscribe("payment-channel");
    };
  }, [paying]); // Chỉ đăng ký lại khi 'paying' (ID hóa đơn đang mở) thay đổi

  const getQrCodeUrl = (amount, invoiceId) => {
    const description = `THANH TOAN HOA DON INV${invoiceId}`;
    return `https://img.vietqr.io/image/${MY_BANK.BANK_ID}-${MY_BANK.ACCOUNT_NO}-${MY_BANK.TEMPLATE}.png?amount=${amount}&addInfo=${encodeURIComponent(description)}`;
  };

  const handlePay = async () => {
    try {
      await invoicesApi.pay(paying.id, { payment_method: method });
      message.success("Thanh toán thành công");
      setPaying(null);
      setShowQR(false);
      loadData();
    } catch (err) {
      message.error("Thanh toán thất bại");
    }
  };

  const openPrint = async (record) => {
    try {
      const res = await invoicesApi.getDetail(record.id);
      setPrintDetail(res.data);
      setPrinting(true);
    } catch (err) {
      message.error("Không tải được chi tiết");
    }
  };

  const columns = [
    {
      title: "Mã HĐ",
      dataIndex: "id",
      render: (id) => <Text strong style={{ color: '#eb2f96' }}>#INV-{id}</Text>
    },
    {
      title: "Khách hàng",
      dataIndex: "customer_name",
      render: (name) => <Space><FileText size={16} color="#bfbfbf" /><Text strong>{name}</Text></Space>
    },
    {
      title: "Tổng tiền",
      dataIndex: "total_amount",
      render: (v) => <Text strong style={{ color: '#52c41a' }}>{Number(v).toLocaleString()} đ</Text>,
    },
    {
      title: "Trạng thái",
      dataIndex: "payment_status",
      render: (s) => (
        <Tag 
          icon={s === "paid" ? <CheckCircle2 size={12} /> : <Clock size={12} />} 
          color={s === "paid" ? "green" : "orange"}
          style={{ borderRadius: '6px' }}
        >
          {s === "paid" ? "Đã trả" : "Chờ thu"}
        </Tag>
      ),
    },
    {
      title: "Thao tác",
      align: 'right',
      render: (_, r) => (
        <Space>
          {r.payment_status === "unpaid" && (
            <Button 
              type="primary" 
              icon={<Wallet size={16} />} 
              onClick={() => {
                setPaying(r);
                setMethod("cash");
                setShowQR(false);
              }}
            >
              Thu tiền
            </Button>
          )}
          <Tooltip title="Xem & In">
            <Button icon={<Printer size={18} />} onClick={() => openPrint(r)} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ animation: 'fadeIn 0.5s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3}>Quản lý Hóa đơn</Title>
        <Text type="secondary">Theo dõi nguồn thu và lịch sử giao dịch tại cửa hàng</Text>
      </div>

      <Card bordered={false} style={{ borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={{ pageSize: 8 }}
        />
      </Card>

      {/* MODAL THANH TOÁN */}
      <Modal
        open={!!paying}
        title={<Space><Wallet color="#eb2f96" /> <Text strong>Thanh toán hóa đơn #INV-{paying?.id}</Text></Space>}
        onCancel={() => { setPaying(null); setShowQR(false); }}
        onOk={handlePay}
        okText="Xác nhận đã thu tiền"
        cancelText="Bỏ qua"
        width={showQR ? 500 : 400}
        centered
        destroyOnClose // Chống spam: reset hoàn toàn modal khi đóng
      >
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <Text type="secondary">Số tiền cần thu:</Text>
          <Title level={2} style={{ margin: '4px 0', color: '#52c41a' }}>
            {Number(paying?.total_amount).toLocaleString()} đ
          </Title>
        </div>

        <Form layout="vertical">
          <Form.Item label="Phương thức thanh toán:">
            <Select 
              value={method} 
              size="large"
              onChange={(v) => {
                setMethod(v);
                setShowQR(v === 'banking');
              }} 
            >
              <Option value="cash"><Space><Banknote size={16}/> Tiền mặt</Space></Option>
              <Option value="banking"><Space><CreditCard size={16}/> Chuyển khoản (VietQR)</Space></Option>
              <Option value="momo"><Space><Smartphone size={16}/> Ví MoMo</Space></Option>
            </Select>
          </Form.Item>
        </Form>

        {showQR && paying && (
          <div style={{ 
            marginTop: 15, padding: '20px', background: '#f8f9ff', 
            borderRadius: '12px', border: '1px solid #e6f7ff', textAlign: 'center' 
          }}>
            <Text strong style={{ color: '#1890ff', display: 'block', marginBottom: 12 }}>QUÉT MÃ ĐỂ CHUYỂN KHOẢN</Text>
            <img 
              src={getQrCodeUrl(paying.total_amount, paying.id)} 
              alt="QR Code"
              style={{ width: '220px', height: '220px', borderRadius: '8px', border: '5px solid #fff', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}
            />
            <div style={{ marginTop: 12 }}>
              <Text type="secondary" style={{ fontSize: '11px' }}>Hệ thống tự động xác nhận sau khi nhận tiền</Text>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL IN HÓA ĐƠN */}
      <Modal
        open={printing}
        width={450}
        title="Biên lai dịch vụ"
        onCancel={() => setPrinting(false)}
        footer={[
          <Button key="close" onClick={() => setPrinting(false)}>Đóng</Button>,
          <Button key="print" type="primary" icon={<Printer size={16} />} onClick={() => window.print()}>In ngay</Button>,
        ]}
      >
        {printDetail && (
          <div id="invoice-print" style={{ padding: '10px', color: '#000' }}>
            <div style={{ textAlign: "center", marginBottom: 15 }}>
              <Title level={4} style={{ margin: 0 }}>HIGHSKIN SPA</Title>
              <Text style={{ fontSize: '11px' }}>MB Bank: 200318076666</Text>
            </div>
            <Divider style={{ margin: '10px 0' }} dashed />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <Text>Khách: <b>{printDetail.customer_name}</b></Text>
              <Text>HĐ: <b>#INV-{printDetail.id}</b></Text>
            </div>
            <table style={{ width: '100%', marginTop: 15, fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <th style={{ textAlign: 'left', paddingBottom: 5 }}>Dịch vụ</th>
                  <th style={{ textAlign: 'right', paddingBottom: 5 }}>Tiền</th>
                </tr>
              </thead>
              <tbody>
                {printDetail.items?.map(item => (
                  <tr key={item.id}>
                    <td style={{ paddingTop: 5 }}>{item.service_name} x{item.quantity}</td>
                    <td style={{ textAlign: 'right', paddingTop: 5 }}>{Number(item.total).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Divider style={{ margin: '15px 0' }} dashed />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text strong>TỔNG CỘNG:</Text>
              <Title level={4} style={{ margin: 0 }}>{Number(printDetail.total_amount).toLocaleString()} đ</Title>
            </div>
            <div style={{ textAlign: 'center', marginTop: 20 }}>
              <Text italic style={{ fontSize: '11px' }}>Cảm ơn quý khách đã tin tưởng!</Text>
            </div>
          </div>
        )}
      </Modal>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          #invoice-print, #invoice-print * { visibility: visible; }
          #invoice-print { position: absolute; left: 0; top: 0; width: 100%; }
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
}