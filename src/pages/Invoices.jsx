import React, { useEffect, useState } from "react";
import {
  Table, Tag, Button, Modal, Select, message, Divider, Card,
  Typography, Space, Form, Tooltip, Row, Col, Statistic, Badge,InputNumber
} from "antd";
import {
  Wallet, Printer, CheckCircle2, Clock, CreditCard,
  Banknote, FileText, Receipt, Percent, ShieldCheck
} from "lucide-react";
import invoicesApi from "../api/invoicesApi";
import { getSettingsAPI } from "../api/settingsApi";
import Pusher from "pusher-js";
import { getProducts } from "../api/productApi";
const { Option } = Select;
const { Title, Text, Paragraph } = Typography;

const pusherClient = new Pusher("c258d7dc53d4386b3659", {
  cluster: "ap1",
  forceTLS: true,
});

export default function Invoices() {
  const [data, setData] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(false);
  const [vatPercent, setVatPercent] = useState(8);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [paying, setPaying] = useState(null);
  const [method, setMethod] = useState("cash");
  const [showQR, setShowQR] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [products, setProducts] = useState([]);
const [selectedItems, setSelectedItems] = useState([]);
  const [printDetail, setPrintDetail] = useState(null);

  const MY_BANK = {
    BANK_ID: "MB",
    ACCOUNT_NO: settings?.bank_account_number,
    TEMPLATE: "compact",
  };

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
const loadProducts = async () => {
  try {
    const res = await getProducts({ page: 1, limit: 100 });

    setProducts(
      (res.data.data || []).map(p => ({
        ...p,
        type: p.category === "service" ? "service" : "product"
      }))
    );
  } catch {
    message.error("Không tải được dịch vụ");
  }
};
useEffect(() => {
  loadData();
  loadProducts();
}, []);
console.log("selectedItems:", selectedItems);

const amounts = React.useMemo(() => {
  const original = selectedItems.reduce(
    (sum, i) => sum + Number(i.total || 0),
    0
  );

  const discountAmount =
    discountPercent > 0 ? original * (discountPercent / 100) : 0;

  const afterDiscount = original - discountAmount;

  const vatAmount =
    vatPercent > 0 ? afterDiscount * (vatPercent / 100) : 0;

  const final = afterDiscount + vatAmount;

  return {
    original,
    discountAmount,
    vatAmount,
    final: Math.round(final),
  };
}, [selectedItems, discountPercent, vatPercent]);

 const getQrCodeUrl = () => {
  if (!paying || !settings?.bank_account_number) return "";

  const description = `THANH TOAN HOA DON INV${paying.id}`;

  return `https://img.vietqr.io/image/MB-${settings.bank_account_number}-compact.png?amount=${amounts.final}&addInfo=${encodeURIComponent(description)}`;
};

 const resetPayment = () => {
  setPaying(null);
  setMethod("cash");
  setShowQR(false);
  setDiscountPercent(0);
  setVatPercent(8);
  setSelectedItems([]);   // 🔥 QUAN TRỌNG
};

const handlePay = async () => {
  if (!selectedItems.length) {
    return message.warning("Chưa có dịch vụ nào được chọn");
  }

  try {
    await invoicesApi.pay(paying.id, {
      payment_method: method,
      discount_percent: discountPercent,
      vat_percent: vatPercent,
      vat_amount: amounts.vatAmount,
      final_amount: amounts.final,
      items: selectedItems.map(i => ({
  product_id: i.product_id || null,
  service_id: i.service_id || null,
  service_name: i.service_name || null,
  quantity: i.quantity,
  price: i.price,
  total: i.total
}))
    });

    message.success("Thanh toán thành công");
    resetPayment();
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
console.log("selectedItems:::",selectedItems);

  const columns = [
    {
      title: "HÓA ĐƠN",
      dataIndex: "id",
      key: "id",
      render: (id) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <Text strong>#INV-{id}</Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>Hôm nay</Text>
        </div>
      ),
    },
    {
      title: "KHÁCH HÀNG",
      dataIndex: "customer_name",
      render: (name) => (
        <Space>
          <div style={{ padding: '8px', background: '#f5f5f5', borderRadius: '50%' }}>
            <FileText size={16} color="#1890ff" />
          </div>
          <Text strong>{name}</Text>
        </Space>
      ),
    },
    {
      title: "TỔNG TIỀN",
      dataIndex: "total_amount",
      render: (v) => (
        <Text strong style={{ color: "#2f54eb" }}>
          {Number(v).toLocaleString()}đ
        </Text>
      ),
    },
    {
      title: "TRẠNG THÁI",
      dataIndex: "payment_status",
      render: (s) => (
        <Badge status={s === "paid" ? "success" : "warning"} text={
          <Tag color={s === "paid" ? "green" : "orange"} bordered={false} style={{ borderRadius: '12px', padding: '0 10px' }}>
            {s === "paid" ? "Đã thanh toán" : "Chờ thu"}
          </Tag>
        } />
      ),
    },
    {
      title: "",
      align: "right",
      render: (_, r) => (
        <Space size="middle">
          {r.payment_status === "unpaid" ? (
            <Button
              type="primary"
              shape="round"
              icon={<Wallet size={16} />}
              onClick={async () => {
  try {
    const res = await invoicesApi.getDetail(r.id);
    console.log("res:::",res);
    
    setSelectedItems(
      (res.data.items || []).map(i => ({
        product_id: i.product_id,
        service_name: i.service_name,
        service_id: i.service_id,
        price: Number(i.price),
        quantity: i.quantity,
        total: Number(i.total)
      }))
    );

    setDiscountPercent(res.data.discount_percent || 0);
    setVatPercent(res.data.vat_percent ?? 8);

    setPaying(r);
  } catch {
    message.error("Không tải được chi tiết hóa đơn");
  }
}}
              style={{ background: '#52c41a', borderColor: '#52c41a' }}
            >
              Thu tiền
            </Button>
          ) : (
             <Button type="text" disabled icon={<CheckCircle2 size={16} />}>Hoàn tất</Button>
          )}
          <Tooltip title="In hóa đơn">
            <Button 
              type="default" 
              shape="circle" 
              icon={<Printer size={18} />} 
              onClick={() => openPrint(r)} 
            />
          </Tooltip>
        </Space>
      ),
    },
  ];
console.log("printDetail:::",printDetail);

  return (
    <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh' }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Title level={2} style={{ marginBottom: 0 }}>Hóa đơn & Thanh toán</Title>
          <Text type="secondary">Theo dõi và xử lý các giao dịch trong ngày</Text>
        </div>
        <Space>
            <Statistic title="Tổng chờ thu" value={data.filter(x => x.payment_status !== 'paid').length} prefix={<Clock size={18} />} valueStyle={{ color: '#faad14' }} />
        </Space>
      </div>

      <Card bordered={false} style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={{ pageSize: 8 }}
        />
      </Card>

      {/* ================= MODERN PAYMENT MODAL ================= */}
      <Modal
        open={!!paying}
        title={null}
        onCancel={resetPayment}
        onOk={handlePay}
        okText="Xác nhận thanh toán"
        cancelText="Để sau"
        width={700}
        centered
        bodyStyle={{ padding: 0 }}
        okButtonProps={{ size: 'large', style: { borderRadius: '8px' } }}
        cancelButtonProps={{ size: 'large', style: { borderRadius: '8px' } }}
      >
        {paying && (
          <Row gutter={0}>
            {/* Cột trái: Form cấu hình */}
            <Col span={14} style={{ padding: '32px' }}>
              <div style={{ marginBottom: 24 }}>
                <Tag color="blue">#INV-{paying.id}</Tag>
                <Title level={4} style={{ marginTop: 8 }}>Chi tiết thu tiền</Title>
              </div>

              <Form layout="vertical">
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label={<Space><Percent size={14} /> Giảm giá</Space>}>
                      <Select size="large" value={discountPercent} onChange={setDiscountPercent} style={{ width: '100%' }}>
                        <Option value={0}>0%</Option>
                        <Option value={5}>5%</Option>
                        <Option value={10}>10%</Option>
                        <Option value={20}>20%</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label={<Space><ShieldCheck size={14} /> Thuế VAT</Space>}>
                      <Select size="large" value={vatPercent} disabled onChange={setVatPercent} style={{ width: '100%' }}>
                        <Option value={0}>Không VAT</Option>
                        <Option value={8}>8% (Mặc định)</Option>
                        <Option value={10}>10%</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
<Form.Item label="Thêm dịch vụ">
  <Select
    showSearch
    placeholder="Chọn dịch vụ"
onChange={(value) => {
  const product = products.find(p => p.id === value);
  if (!product) return;

  const isService = product.type === "service";
  console.log(isService);
  
  setSelectedItems(prev => {
    const exist = prev.find(i =>
      isService ? i.service_id === product.id : i.product_id === product.id
    );

    if (exist) {
      return prev.map(i => {
        if (isService ? i.service_id === product.id : i.product_id === product.id) {
          return {
            ...i,
            quantity: i.quantity + 1,
            total: (i.quantity + 1) * i.price
          };
        }
        return i;
      });
    }

    return [
      ...prev,
      {
        product_id: isService ? null : product.id,
        service_id: isService ? product.id : null,
        service_name: product.name,
        price: Number(product.price),
        quantity: 1,
        total: Number(product.price)
      }
    ];
  });
}}
  >
    {products.map(p => (
      <Option key={p.id} value={p.id}>
        {p.name} - {Number(p.price).toLocaleString()}đ
      </Option>
    ))}
  </Select>
</Form.Item>
{selectedItems.map((item, index) => (
  <div
    key={item.product_id}
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
      background: '#fafafa',
      padding: '8px',
      borderRadius: '6px'
    }}
  >
    <div style={{ flex: 1 }}>
      <Text strong>{item.service_name}</Text>
      <div style={{ fontSize: 12, color: '#999' }}>
        {Number(item.price).toLocaleString()}đ
      </div>
    </div>

    <InputNumber
      min={1}
      value={item.quantity}
    onChange={(qty) => {
  if (!qty || qty <= 0) return;

  setSelectedItems(prev =>
    prev.map((i, idx) =>
      idx === index
        ? {
            ...i,
            quantity: qty,
            total: qty * i.price
          }
        : i
    )
  );
}}
    />

    <Text strong style={{ width: 100, textAlign: 'right' }}>
      {Number(item.total).toLocaleString()}đ
    </Text>

    <Button
      danger
      type="text"
      onClick={() => {
        setSelectedItems(prev =>
          prev.filter(i => i.product_id !== item.product_id)
        );
      }}
    >
      X
    </Button>
  </div>
))}
                <Form.Item label="Phương thức thanh toán">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div 
                      onClick={() => {setMethod("cash"); setShowQR(false)}}
                      style={{
                        padding: '12px', border: `2px solid ${method === 'cash' ? '#1890ff' : '#f0f0f0'}`,
                        borderRadius: '8px', cursor: 'pointer', textAlign: 'center', background: method === 'cash' ? '#e6f7ff' : '#fff'
                      }}
                    >
                      <Banknote size={20} style={{ marginBottom: 4 }} />
                      <div>Tiền mặt</div>
                    </div>
                    <div 
                      onClick={() => {setMethod("banking"); setShowQR(true)}}
                      style={{
                        padding: '12px', border: `2px solid ${method === 'banking' ? '#1890ff' : '#f0f0f0'}`,
                        borderRadius: '8px', cursor: 'pointer', textAlign: 'center', background: method === 'banking' ? '#e6f7ff' : '#fff'
                      }}
                    >
                      <CreditCard size={20} style={{ marginBottom: 4 }} />
                      <div>Chuyển khoản</div>
                    </div>
                  </div>
                </Form.Item>
              </Form>
            </Col>

            {/* Cột phải: Tổng kết tiền */}
            <Col span={10} style={{ background: '#fafafa', padding: '32px', borderLeft: '1px solid #f0f0f0', borderTopRightRadius: '8px', borderBottomRightRadius: '8px' }}>
              <Title level={5}>Tạm tính</Title>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text type="secondary">Tiền dịch vụ</Text>
                <Text>{Number(amounts.original).toLocaleString()}đ</Text>
              </div>
              {discountPercent > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text type="danger">Giảm giá ({discountPercent}%)</Text>
                  <Text type="danger">-{Number(amounts.discountAmount).toLocaleString()}đ</Text>
                </div>
              )}
              {vatPercent > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text type="secondary">Thuế ({vatPercent}%)</Text>
                  <Text>+{Number(amounts.vatAmount).toLocaleString()}đ</Text>
                </div>
              )}
              
              <Divider />
              <div style={{ textAlign: 'right' }}>
                <Text strong>CẦN THANH TOÁN</Text>
                <Title level={2} style={{ color: '#52c41a', marginTop: 4 }}>
                  {Number(amounts.final).toLocaleString()}đ
                </Title>
              </div>

              {showQR && (
                <div style={{ marginTop: 24, textAlign: 'center', padding: '12px', background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                  <img src={getQrCodeUrl()} alt="QR" style={{ width: '100%', maxWidth: 160 }} />
                  <div style={{ fontSize: '12px', marginTop: 8, color: '#8c8c8c' }}>Quét mã để thanh toán nhanh</div>
                </div>
              )}
            </Col>
          </Row>
        )}
      </Modal>

      {/* ================= MODERN PRINT MODAL ================= */}
      <Modal
        open={printing}
        width={400}
        onCancel={() => setPrinting(false)}
        footer={[
          <Button key="print" type="primary" block size="large" icon={<Printer size={16} />} onClick={() => window.print()}>
            In hóa đơn ngay
          </Button>
        ]}
      >
        {printDetail && (
          <div id="invoice-print" style={{ padding: '10px' }}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <Title level={3} style={{ margin: 0 }}>HIGHSKIN SPA</Title>
              <Text type="secondary">Dịch vụ chăm sóc da chuyên sâu</Text>
            </div>
            
            <div style={{ marginBottom: 16, fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>Mã đơn: #INV-{printDetail.id}</Text>
                <Text>{new Date().toLocaleDateString('vi-VN')}</Text>
              </div>
              <Text>Khách hàng: {printDetail.customer_name}</Text>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>VAT: 8% tổng bill</Text>
              </div>
              
            </div>

            <Divider dashed style={{ margin: '12px 0' }} />

            {printDetail.items?.map((i) => (
              <div key={i.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <Text style={{ flex: 1 }}>{i.service_name} <small>x{i.quantity}</small></Text>
                <Text strong>{Number(i.total).toLocaleString()}đ</Text>
              </div>
            ))}

            <Divider dashed style={{ margin: '12px 0' }} />

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Text>Tổng cộng</Text>
              <Text>{Number(printDetail.total_amount).toLocaleString()}đ</Text>
            </div>
            {printDetail.discount_percent > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Text>Giảm giá ({printDetail.discount_percent}%)</Text>
                <Text>-{Number(printDetail.total_amount * printDetail.discount_percent / 100).toLocaleString()}đ</Text>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
              <Text strong>THÀNH TIỀN</Text>
              <Text strong style={{ fontSize: '18px' }}>
                {Number(printDetail.final_amount || printDetail.total_amount).toLocaleString()}đ
              </Text>
            </div>

            <div style={{ textAlign: 'center', marginTop: 30, fontSize: '12px', fontStyle: 'italic' }}>
              <Paragraph>Cảm ơn quý khách! Hẹn gặp lại.</Paragraph>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}