import React, { useEffect, useState, useMemo } from "react";
import {
  Table, Tag, Button, Modal, Select, message, Divider, Card,
  Typography, Space, Form, Tooltip, Row, Col, Statistic, Badge,
  InputNumber, Empty, List, Avatar
} from "antd";
import {
  Wallet, Printer, CheckCircle2, Clock, CreditCard,
  Banknote, FileText, Receipt, Percent, ShieldCheck, 
  ShoppingCart, Trash2, Plus, Info
} from "lucide-react";
import invoicesApi from "../api/invoicesApi";
import { getSettingsAPI } from "../api/settingsApi";
import Pusher from "pusher-js";
import { getProducts } from "../api/productApi";

const { Option } = Select;
const { Title, Text, Paragraph } = Typography;

// Giữ nguyên Pusher config
const pusherClient = new Pusher("c258d7dc53d4386b3659", {
  cluster: "ap1",
  forceTLS: true,
});

export default function Invoices() {
  // --- Giữ nguyên Logic States ---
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

  // --- Giữ nguyên Logic Functions ---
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
      setProducts((res.data.data || []).map(p => ({
        ...p,
        type: p.category === "service" ? "service" : "product"
      })));
    } catch {
      message.error("Không tải được dịch vụ");
    }
  };

  useEffect(() => {
    loadData();
    loadProducts();
  }, []);

  const amounts = useMemo(() => {
    const original = selectedItems.reduce((sum, i) => sum + Number(i.total || 0), 0);
    const discountAmount = discountPercent > 0 ? original * (discountPercent / 100) : 0;
    const afterDiscount = original - discountAmount;
    const vatAmount = vatPercent > 0 ? afterDiscount * (vatPercent / 100) : 0;
    return {
      original,
      discountAmount,
      vatAmount,
      final: Math.round(afterDiscount + vatAmount),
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
    setSelectedItems([]);
  };

  const handlePay = async () => {
    if (!selectedItems.length) return message.warning("Chưa có dịch vụ nào được chọn");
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

  const columns = [
    {
      title: "HÓA ĐƠN",
      dataIndex: "id",
      key: "id",
      render: (id) => (
        <Space direction="vertical" size={0}>
          <Text strong>#INV-{id}</Text>
          <Text type="secondary" style={{ fontSize: '11px' }}>Giao dịch hệ thống</Text>
        </Space>
      ),
    },
    {
      title: "KHÁCH HÀNG",
      dataIndex: "customer_name",
      render: (name) => (
        <Space>
          <Avatar size="small" icon={<FileText size={14} />} style={{ backgroundColor: '#e6f7ff', color: '#1890ff' }} />
          <Text strong>{name}</Text>
        </Space>
      ),
    },
    {
      title: "TỔNG TIỀN",
      dataIndex: "total_amount",
      render: (v) => <Text strong style={{ color: "#1d39c4" }}>{Number(v).toLocaleString()}đ</Text>,
    },
    {
      title: "TRẠNG THÁI",
      dataIndex: "payment_status",
      render: (s) => (
        <Tag color={s === "paid" ? "cyan" : "gold"} style={{ borderRadius: '20px', border: 'none', padding: '2px 12px' }}>
          {s === "paid" ? "Hoàn tất" : "Chờ thu"}
        </Tag>
      ),
    },
    {
      title: "THAO TÁC",
      align: "right",
      render: (_, r) => (
        <Space>
          {r.payment_status === "unpaid" ? (
            <Button
              type="primary"
              size="small"
              icon={<Wallet size={14} />}
              onClick={async () => {
                const res = await invoicesApi.getDetail(r.id);
                setSelectedItems((res.data.items || []).map(i => ({
                  product_id: i.product_id,
                  service_name: i.service_name,
                  service_id: i.service_id,
                  price: Number(i.price),
                  quantity: i.quantity,
                  total: Number(i.total)
                })));
                setDiscountPercent(res.data.discount_percent || 0);
                setVatPercent(res.data.vat_percent ?? 8);
                setPaying(r);
              }}
              style={{ borderRadius: '6px', background: '#2f54eb' }}
            >
              Thu tiền
            </Button>
          ) : (
             <Badge status="success" text="Đã xong" style={{ color: '#8c8c8c' }} />
          )}
          <Button 
            type="text" 
            shape="circle" 
            icon={<Printer size={16} />} 
            onClick={() => openPrint(r)} 
          />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px', background: '#f5f7fa', minHeight: '100vh' }}>
      {/* Header Section */}
      <Row gutter={[16, 16]} align="bottom" style={{ marginBottom: 24 }}>
        <Col flex="auto">
          <Title level={3} style={{ margin: 0 }}>Hóa đơn & Thanh toán</Title>
          <Text type="secondary">Quản lý dòng tiền và lịch sử giao dịch khách hàng</Text>
        </Col>
        <Col>
          <Card size="small" bordered={false} style={{ borderRadius: 12 }}>
            <Statistic 
                title="Đang chờ xử lý" 
                value={data.filter(x => x.payment_status !== 'paid').length} 
                prefix={<Clock size={16} style={{ marginRight: 8 }} />} 
                valueStyle={{ color: '#fa8c16', fontWeight: 'bold' }} 
            />
          </Card>
        </Col>
      </Row>

      <Card bordered={false} bodyStyle={{ padding: 0 }} style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: false }}
        />
      </Card>

      {/* ================= REFACTORED PAYMENT MODAL ================= */}
      <Modal
        open={!!paying}
        onCancel={resetPayment}
        onOk={handlePay}
        width={900}
        centered
        footer={null}
        bodyStyle={{ padding: 0 }}
        closable={false}
      >
        {paying && (
          <Row gutter={0} style={{ minHeight: '550px' }}>
            {/* Cột trái: Soạn đơn */}
            <Col span={15} style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <Space>
                    <div style={{ background: '#2f54eb', padding: 8, borderRadius: 8 }}><ShoppingCart color="white" size={20}/></div>
                    <div>
                        <Title level={4} style={{ margin: 0 }}>Thanh toán đơn #INV-{paying.id}</Title>
                        <Text type="secondary">Khách hàng: {paying.customer_name}</Text>
                    </div>
                </Space>
                <Button type="text" onClick={resetPayment}>Đóng</Button>
              </div>

              {/* Input thêm nhanh */}
              <div style={{ background: '#f5f5f5', padding: '12px', borderRadius: '12px', marginBottom: 16 }}>
                <Text strong size="small">Thêm dịch vụ/sản phẩm</Text>
                <Select
                    showSearch
                    placeholder="Tìm theo tên hoặc mã..."
                    style={{ width: '100%', marginTop: 8 }}
                    size="large"
                    suffixIcon={<Plus size={16}/>}
                    onChange={(value) => {
                        const product = products.find(p => p.id === value);
                        if (!product) return;
                        const isService = product.type === "service";
                        setSelectedItems(prev => {
                            const exist = prev.find(i => isService ? i.service_id === product.id : i.product_id === product.id);
                            if (exist) {
                                return prev.map(i => (isService ? i.service_id === product.id : i.product_id === product.id) 
                                    ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.price } : i);
                            }
                            return [...prev, {
                                product_id: isService ? null : product.id,
                                service_id: isService ? product.id : null,
                                service_name: product.name,
                                price: Number(product.price),
                                quantity: 1,
                                total: Number(product.price)
                            }];
                        });
                    }}
                >
                    {products.map(p => (
                        <Option key={p.id} value={p.id}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>{p.name}</span>
                                <Text type="secondary">{Number(p.price).toLocaleString()}đ</Text>
                            </div>
                        </Option>
                    ))}
                </Select>
              </div>

              {/* Danh sách items có Scroll */}
              <div style={{ flex: 1, overflowY: 'auto', maxHeight: '300px', paddingRight: '8px' }}>
                {selectedItems.length === 0 ? (
                    <Empty description="Chưa có mục nào được chọn" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ) : (
                    <List
                        dataSource={selectedItems}
                        renderItem={(item, index) => (
                            <div style={{ 
                                display: 'flex', alignItems: 'center', padding: '12px', 
                                background: '#fff', border: '1px solid #f0f0f0', 
                                borderRadius: '12px', marginBottom: 8 
                            }}>
                                <div style={{ flex: 1 }}>
                                    <Text strong>{item.service_name}</Text>
                                    <div style={{ color: '#8c8c8c', fontSize: '12px' }}>{Number(item.price).toLocaleString()}đ / đơn vị</div>
                                </div>
                                <Space size="large">
                                    <InputNumber
                                        min={1}
                                        value={item.quantity}
                                        onChange={(qty) => {
                                            if (!qty) return;
                                            setSelectedItems(prev => prev.map((i, idx) => 
                                                idx === index ? { ...i, quantity: qty, total: qty * i.price } : i
                                            ));
                                        }}
                                        style={{ width: 60, borderRadius: 6 }}
                                    />
                                    <div style={{ width: 100, textAlign: 'right' }}>
                                        <Text strong>{Number(item.total).toLocaleString()}đ</Text>
                                    </div>
                                    <Button 
                                        type="text" 
                                        danger 
                                        icon={<Trash2 size={16} />} 
                                        onClick={() => setSelectedItems(prev => prev.filter((_, idx) => idx !== index))}
                                    />
                                </Space>
                            </div>
                        )}
                    />
                )}
              </div>
            </Col>

            {/* Cột phải: Checkout Section */}
            <Col span={9} style={{ background: '#f8f9ff', padding: '24px', borderLeft: '1px solid #edf0ff' }}>
                <Title level={5} style={{ marginBottom: 20 }}>Chi tiết thanh toán</Title>
                
                <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Row>
                        <Col span={12}><Text type="secondary">Tạm tính</Text></Col>
                        <Col span={12} style={{ textAlign: 'right' }}><Text strong>{amounts.original.toLocaleString()}đ</Text></Col>
                    </Row>

                    <Row gutter={8} align="middle">
                        <Col span={10}><Text type="secondary">Giảm giá</Text></Col>
                        <Col span={14}>
                            <Select size="small" value={discountPercent} onChange={setDiscountPercent} style={{ width: '100%' }} bordered={false} suffixIcon={<Percent size={12}/>}>
                                <Option value={0}>0%</Option>
                                <Option value={5}>5%</Option>
                                <Option value={10}>10%</Option>
                                <Option value={20}>20%</Option>
                            </Select>
                        </Col>
                    </Row>

                    <Row>
                        <Col span={12}><Text type="secondary">Thuế (VAT)</Text></Col>
                        <Col span={12} style={{ textAlign: 'right' }}><Text>{vatPercent}%</Text></Col>
                    </Row>

                    <Divider style={{ margin: '12px 0' }} />

                    <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', textAlign: 'center', border: '1px dashed #d6e4ff' }}>
                        <Text type="secondary" style={{ fontSize: '12px', textTransform: 'uppercase' }}>Tổng thanh toán</Text>
                        <div style={{ fontSize: '28px', fontWeight: '800', color: '#2f54eb' }}>
                            {amounts.final.toLocaleString()}đ
                        </div>
                    </div>

                    <div style={{ marginTop: 12 }}>
                        <Text strong style={{ fontSize: '12px', marginBottom: 8, display: 'block' }}>PHƯƠNG THỨC</Text>
                        <Row gutter={8}>
                            <Col span={12}>
                                <Card 
                                    hoverable size="small" 
                                    style={{ textAlign: 'center', borderColor: method === 'cash' ? '#2f54eb' : '#f0f0f0', background: method === 'cash' ? '#f0f5ff' : '#fff' }}
                                    onClick={() => {setMethod("cash"); setShowQR(false)}}
                                >
                                    <Banknote size={16} color={method === 'cash' ? '#2f54eb' : '#8c8c8c'} />
                                    <div style={{ fontSize: '12px', marginTop: 4 }}>Tiền mặt</div>
                                </Card>
                            </Col>
                            <Col span={12}>
                                <Card 
                                    hoverable size="small" 
                                    style={{ textAlign: 'center', borderColor: method === 'banking' ? '#2f54eb' : '#f0f0f0', background: method === 'banking' ? '#f0f5ff' : '#fff' }}
                                    onClick={() => {setMethod("banking"); setShowQR(true)}}
                                >
                                    <CreditCard size={16} color={method === 'banking' ? '#2f54eb' : '#8c8c8c'} />
                                    <div style={{ fontSize: '12px', marginTop: 4 }}>Chuyển khoản</div>
                                </Card>
                            </Col>
                        </Row>
                    </div>

                    {showQR && (
                        <div style={{ textAlign: 'center', padding: '12px', background: '#fff', borderRadius: '8px', border: '1px solid #f0f0f0' }}>
                            <img src={getQrCodeUrl()} alt="QR" style={{ width: '120px' }} />
                            <div style={{ fontSize: '10px', color: '#bfbfbf' }}>Quét để nhận tiền</div>
                        </div>
                    )}

                    <Button 
                        type="primary" 
                        size="large" 
                        block 
                        icon={<CheckCircle2 size={18} />}
                        onClick={handlePay}
                        style={{ height: '50px', borderRadius: '12px', marginTop: 10, background: '#2f54eb', boxShadow: '0 4px 12px rgba(47, 84, 235, 0.2)' }}
                    >
                        XÁC NHẬN THU TIỀN
                    </Button>
                </Space>
            </Col>
          </Row>
        )}
      </Modal>

      {/* Modern Print Modal - Giữ nguyên logic in */}
     <Modal
  open={printing}
  width={500} // Tăng chiều rộng Modal hiển thị trên màn hình
  onCancel={() => setPrinting(false)}
  footer={[
    <Button 
      key="print" 
      type="primary" 
      block 
      size="large" 
      icon={<Printer size={20} />} 
      onClick={() => window.print()}
      style={{ height: '50px', fontSize: '16px', borderRadius: '8px' }}
    >
      In hóa đơn (K80)
    </Button>
  ]}
>
  {printDetail && (
    <div 
      id="invoice-print" 
      style={{ 
        padding: '20px', 
        fontFamily: '"Courier New", Courier, monospace', // Font đặc trưng hóa đơn
        color: '#000',
        lineHeight: 1.4
      }}
    >
      {/* Header Hóa Đơn */}
      <div style={{ textAlign: 'center', marginBottom: 25 }}>
        <Title level={2} style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>
          HIGHSKIN SPA
        </Title>
        <Text style={{ fontSize: 14, display: 'block' }}>Dịch vụ chăm sóc da chuyên sâu</Text>
        <Text style={{ fontSize: 12 }}>Đ/C: Trường Đại học Mỏ Địa chất</Text>
        <br />
        <Text style={{ fontSize: 12 }}>Hotline: 1900.6789</Text>
      </div>

      <Divider style={{ margin: '15px 0', borderBlockStart: '2px solid #000' }}>
        <Title level={4} style={{ margin: 0 }}>HÓA ĐƠN</Title>
      </Divider>

      {/* Thông tin khách hàng */}
      <div style={{ fontSize: 14, marginBottom: 20 }}>
        <Row gutter={[0, 8]}>
          <Col span={10}><Text strong>Mã hóa đơn:</Text></Col>
          <Col span={14} style={{ textAlign: 'right' }}>#INV-{printDetail.id}</Col>
          
          <Col span={10}><Text strong>Khách hàng:</Text></Col>
          <Col span={14} style={{ textAlign: 'right' }}>{printDetail.customer_name}</Col>
          
          <Col span={10}><Text strong>Ngày in:</Text></Col>
          <Col span={14} style={{ textAlign: 'right' }}>{new Date().toLocaleString('vi-VN')}</Col>
        </Row>
      </div>

      {/* Danh sách dịch vụ */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20 }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #000' }}>
            <th style={{ textAlign: 'left', padding: '8px 0', fontSize: 14 }}>Tên dịch vụ</th>
            <th style={{ textAlign: 'right', padding: '8px 0', fontSize: 14 }}>T.Tiền</th>
          </tr>
        </thead>
        <tbody>
          {printDetail.items?.map((i) => (
            <tr key={i.id}>
              <td style={{ padding: '8px 0', verticalAlign: 'top' }}>
                <div style={{ fontSize: 14, fontWeight: 'bold' }}>{i.service_name}</div>
                <div style={{ fontSize: 12 }}>{i.quantity} x {Number(i.price).toLocaleString()}</div>
              </td>
              <td style={{ textAlign: 'right', padding: '8px 0', fontSize: 14, fontWeight: 'bold' }}>
                {Number(i.total).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Divider dashed style={{ margin: '10px 0', borderColor: '#000' }} />

      {/* Phần tổng tiền */}
      <div style={{ fontSize: 15 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
          <Text>Tổng cộng:</Text>
          <Text>{Number(printDetail.total_amount).toLocaleString()}đ</Text>
        </div>
        
        {printDetail.discount_percent > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
            <Text>Giảm giá ({printDetail.discount_percent}%):</Text>
            <Text>-{Number((printDetail.total_amount * printDetail.discount_percent) / 100).toLocaleString()}đ</Text>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
          <Title level={3} style={{ margin: 0 }}>THÀNH TIỀN:</Title>
          <Title level={3} style={{ margin: 0 }}>
            {(printDetail.final_amount || printDetail.total_amount).toLocaleString()}đ
          </Title>
        </div>
      </div>

      <Divider dashed style={{ margin: '20px 0', borderColor: '#000' }} />

      {/* Footer */}
      <div style={{ textAlign: 'center', marginTop: 10 }}>
        <Text italic style={{ fontSize: 13 }}>Cảm ơn quý khách đã tin tưởng HighSkin Spa!</Text>
        <div style={{ marginTop: 5 }}>
            <Text style={{ fontSize: 11 }}>Hẹn gặp lại quý khách lần sau</Text>
        </div>
        {/* Có thể thêm QR Code website hoặc Zalo ở đây nếu cần */}
      </div>
    </div>
  )}
</Modal>
    </div>
  );
}