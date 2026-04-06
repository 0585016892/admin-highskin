import React, { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Button,
  Modal,
  Select,
  message,
  Divider,
  Card,
  Typography,
  Space,
  Form,
  Tooltip,
} from "antd";

import {
  Wallet,
  Printer,
  CheckCircle2,
  Clock,
  CreditCard,
  Banknote,
  FileText,
} from "lucide-react";

import dayjs from "dayjs";
import invoicesApi from "../api/invoicesApi";
import { getSettingsAPI } from "../api/settingsApi";
import Pusher from "pusher-js";

const { Option } = Select;
const { Title, Text } = Typography;

const pusherClient = new Pusher("c258d7dc53d4386b3659", {
  cluster: "ap1",
  forceTLS: true,
});

export default function Invoices() {

  const [data, setData] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(false);

  const [paying, setPaying] = useState(null);
  const [method, setMethod] = useState("cash");
  const [showQR, setShowQR] = useState(false);

  const [discountPercent, setDiscountPercent] = useState(0);

  const [printing, setPrinting] = useState(false);
  const [printDetail, setPrintDetail] = useState(null);

  const MY_BANK = {
    BANK_ID: "MB",
    ACCOUNT_NO: settings?.bank_account_number,
    TEMPLATE: "compact",
  };

  // LOAD DATA
  const loadData = async () => {
    try {
      setLoading(true);

      const resInvoices = await invoicesApi.getAll();
      const resSettings = await getSettingsAPI();

      setData(Array.isArray(resInvoices.data) ? resInvoices.data : []);
      setSettings(resSettings.data || {});

    } catch (err) {
      message.error("Không tải được dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // TÍNH TIỀN SAU GIẢM
  const calculateFinalAmount = () => {
    if (!paying) return 0;

    let amount = paying.total_amount;

    if (discountPercent > 0) {
      amount = amount - amount * (discountPercent / 100);
    }

    if (amount < 0) amount = 0;

    return Math.round(amount);
  };

  const finalAmount = calculateFinalAmount();

  // QR CODE
  const getQrCodeUrl = () => {
    if (!paying) return "";

    const description = `THANH TOAN HOA DON INV${paying.id}`;

    return `https://img.vietqr.io/image/${MY_BANK.BANK_ID}-${MY_BANK.ACCOUNT_NO}-${MY_BANK.TEMPLATE}.png?amount=${finalAmount}&addInfo=${encodeURIComponent(
      description
    )}`;
  };

  // PUSHER LISTENER
  useEffect(() => {
    if (!paying) return;

    const channel = pusherClient.subscribe("payment-channel");

    const onPaymentConfirmed = (eventData) => {
      if (eventData.invoiceId == paying.id) {

        message.success({
          content: `Đã nhận thanh toán cho hóa đơn #INV-${paying.id}`,
          icon: <CheckCircle2 color="#52c41a" />,
          duration: 4,
        });

        resetPayment();
        loadData();
      }
    };

    channel.bind("payment-confirmed", onPaymentConfirmed);

    return () => {
      channel.unbind("payment-confirmed", onPaymentConfirmed);
      pusherClient.unsubscribe("payment-channel");
    };

  }, [paying]);

  // RESET MODAL
  const resetPayment = () => {
    setPaying(null);
    setMethod("cash");
    setShowQR(false);
    setDiscountPercent(0);
  };

  // PAY INVOICE
  const handlePay = async () => {

    try {

      await invoicesApi.pay(paying.id, {
        payment_method: method,
        discount_percent: discountPercent,
        final_amount: finalAmount,
      });

      message.success("Thanh toán thành công");

      resetPayment();
      loadData();

    } catch (err) {
      message.error("Thanh toán thất bại");
    }
  };

  // OPEN PRINT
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
      render: (id) => (
        <Text strong style={{ color: "#eb2f96" }}>
          #INV-{id}
        </Text>
      ),
    },
    {
      title: "Khách hàng",
      dataIndex: "customer_name",
      render: (name) => (
        <Space>
          <FileText size={16} color="#bfbfbf" />
          <Text strong>{name}</Text>
        </Space>
      ),
    },
    {
      title: "Tổng tiền",
      dataIndex: "total_amount",
      render: (v) => (
        <Text strong style={{ color: "#52c41a" }}>
          {Number(v).toLocaleString()} đ
        </Text>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "payment_status",
      render: (s) => (
        <Tag
          color={s === "paid" ? "green" : "orange"}
          icon={s === "paid" ? <CheckCircle2 size={12} /> : <Clock size={12} />}
        >
          {s === "paid" ? "Đã trả" : "Chờ thu"}
        </Tag>
      ),
    },
    {
      title: "Thao tác",
      align: "right",
      render: (_, r) => (
        <Space>
          {r.payment_status === "unpaid" && (
            <Button
              type="primary"
              icon={<Wallet size={16} />}
              onClick={() => setPaying(r)}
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
    <div>

      <Title level={3}>Quản lý Hóa đơn</Title>

      <Card>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={{ pageSize: 8 }}
        />

      </Card>

      {/* PAYMENT MODAL */}

      <Modal
        open={!!paying}
        title={`Thanh toán hóa đơn #INV-${paying?.id}`}
        onCancel={resetPayment}
        onOk={handlePay}
        okText="Xác nhận thu tiền"
        cancelText="Hủy"
        centered
      >

        <div style={{ textAlign: "center" }}>

          <Text>Tổng tiền</Text>

          <Title level={2}>
            {Number(paying?.total_amount).toLocaleString()} đ
          </Title>

        </div>

        <Form layout="vertical">

          <Form.Item label="Giảm giá (%)">

            <Select
              value={discountPercent}
              onChange={setDiscountPercent}
            >
              <Option value={0}>Không giảm</Option>
              <Option value={5}>5%</Option>
              <Option value={10}>10%</Option>
              <Option value={15}>15%</Option>
              <Option value={20}>20%</Option>
            </Select>

          </Form.Item>

          <Form.Item label="Phương thức thanh toán">

            <Select
              value={method}
              onChange={(v) => {
                setMethod(v);
                setShowQR(v === "banking");
              }}
            >
              <Option value="cash">
                <Space><Banknote size={16}/>Tiền mặt</Space>
              </Option>

              <Option value="banking">
                <Space><CreditCard size={16}/>Chuyển khoản</Space>
              </Option>

            </Select>

          </Form.Item>

        </Form>

        <Divider />

        <div style={{ textAlign: "center" }}>

          {discountPercent > 0 && (
            <Text delete>
              {Number(paying?.total_amount).toLocaleString()} đ
            </Text>
          )}

          <Title level={2} style={{ color: "#52c41a" }}>
            {Number(finalAmount).toLocaleString()} đ
          </Title>

        </div>

        {showQR && (
          <div style={{ textAlign: "center", marginTop: 20 }}>
            <img
              src={getQrCodeUrl()}
              alt="QR"
              style={{ width: 220 }}
            />
          </div>
        )}

      </Modal>

      {/* PRINT MODAL */}

      <Modal
        open={printing}
        width={420}
        onCancel={() => setPrinting(false)}
        footer={[
          <Button onClick={() => setPrinting(false)}>Đóng</Button>,
          <Button type="primary" icon={<Printer size={16} />} onClick={() => window.print()}>
            In
          </Button>
        ]}
      >

        {printDetail && (

          <div id="invoice-print">

            <Title level={4} style={{ textAlign: "center" }}>
              HIGHSKIN SPA
            </Title>

            <Divider />

            {printDetail.items?.map((i) => (
              <div key={i.id} style={{ display: "flex", justifyContent: "space-between" }}>
                <Text>{i.service_name} x{i.quantity}</Text>
                <Text>{Number(i.total).toLocaleString()}</Text>
              </div>
            ))}

            <Divider />

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Text strong>Tổng cộng</Text>
              <Title level={4}>
                {Number(printDetail.total_amount).toLocaleString()} đ
              </Title>
            </div>

          </div>

        )}

      </Modal>

    </div>
  );
}