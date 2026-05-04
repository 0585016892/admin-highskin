import React, { useEffect, useState } from "react";
import {
  Table, Button, Modal, Form, Input, InputNumber, Space, Popconfirm,
  message, Typography, Upload, Select, Row, Col, Card, Tag, Tooltip, Avatar
} from "antd";
import {
  PlusOutlined, UploadOutlined, EditOutlined, DeleteOutlined, 
  SearchOutlined, ShoppingCartOutlined, InboxOutlined
} from "@ant-design/icons";
import {
  getProducts, createProduct, updateProduct, deleteProduct,
} from "../api/productApi";

const { Title, Text } = Typography;
const { Option } = Select;

const BASE_URL = process.env.REACT_APP_WEB_URL;
const CATEGORY_MAP = {
  1: { label: "Massage thư giãn toàn thân", color: "green" },
  2: { label: "Massage trị liệu đau vai gáy", color: "red" },
  3: { label: "Chăm sóc cơ chuyên sâu", color: "purple" },
  4: { label: "Phục hồi cơ sau vận động", color: "orange" },
  5: { label: "Giãn cơ & kéo giãn chuyên nghiệp", color: "cyan" },
  6: { label: "Bấm huyệt Đông y", color: "gold" },
  7: { label: "Chăm sóc cơ cho dân văn phòng", color: "blue" },
  8: { label: "Liệu trình VIP cao cấp", color: "magenta" },
};
const ProductAdmin = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const limit = 10;

  useEffect(() => {
    fetchProducts();
  }, [page, keyword, category]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await getProducts({ page, limit, keyword, category });
      setProducts(res.data.data);
      setTotal(res.data.total);
    } catch {
      message.error("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  // --- NORMALIZE FILE LIST (Sửa lỗi forEach) ---
  const normFile = (e) => {
    if (Array.isArray(e)) return e;
    return e?.fileList || [];
  };

  // --- CREATE ---
  const handleCreate = async () => {
    try {
      const values = await createForm.validateFields();
      await createProduct(values);
      message.success("Thêm sản phẩm thành công");
      setIsCreateModalOpen(false);
      createForm.resetFields();
      fetchProducts();
    } catch (err) {
      message.error("Vui lòng kiểm tra lại thông tin");
    }
  };

  // --- EDIT ---
  const handleEdit = (record) => {
    setEditingProduct(record);
    // Chuyển string image từ DB thành format của Upload component
    const initialValues = {
      ...record,
      image: record.image ? [{
        uid: '-1',
        name: 'image.png',
        status: 'done',
        url: `${BASE_URL}${record.image}`,
      }] : [],
    };
    editForm.setFieldsValue(initialValues);
    setIsEditModalOpen(true);
  };

  const handleUpdate = async () => {
    try {
      const values = await editForm.validateFields();
      await updateProduct(editingProduct.id, values);
      message.success("Cập nhật thành công");
      setIsEditModalOpen(false);
      setEditingProduct(null);
      editForm.resetFields();
      fetchProducts();
    } catch {
      message.error("Cập nhật thất bại");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteProduct(id);
      message.success("Đã xóa sản phẩm");
      fetchProducts();
    } catch {
      message.error("Xóa thất bại");
    }
  };

  const columns = [
    {
      title: "Sản phẩm",
      key: "product",
      render: (_, record) => (
        <Space>
          <Avatar 
            src={record.image ? `${BASE_URL}${record.image}` : null} 
            icon={!record.image && <ShoppingCartOutlined />}
            shape="square" 
            size={48} 
          />
          <div>
            <Text strong style={{ display: 'block' }}>{record.name}</Text>
            <Text type="secondary" style={{ fontSize: '12px' }}>ID: #{record.id}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: "Danh mục",
      dataIndex: "category_id",
render: (id) => {
  const category = CATEGORY_MAP[id];
  return (
    <Tag color={category?.color || "default"}>
      {category?.label || "Không xác định"}
    </Tag>
  );
}    },
    {
      title: "Giá bán",
      dataIndex: "price",
      sorter: (a, b) => a.price - b.price,
      render: (price) => <Text strong color="red">{new Intl.NumberFormat("vi-VN").format(price)} đ</Text>,
    },
    {
      title: "Kho",
      dataIndex: "stock",
      align: 'center',
      render: (stock) => (
        <Tag color={stock > 10 ? "green" : "volcano"}>
          {stock}
        </Tag>
      ),
    },
    {
      title: "Hành động",
      align: 'right',
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Chỉnh sửa">
            <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          </Tooltip>
          <Popconfirm title="Xác nhận xóa?" onConfirm={() => handleDelete(record.id)}>
            <Tooltip title="Xóa">
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: "24px", background: "#f5f5f5", minHeight: "100vh" }}>
      <Card bordered={false} style={{ borderRadius: 12 }}>
        <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
          <Col>
            <Title level={3} style={{ margin: 0 }}><InboxOutlined /> Quản lý sản phẩm</Title>
          </Col>
          <Col>
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              size="large" 
              style={{background:"linear-gradient(135deg, #eb2f96 0%, #722ed1 100%)", borderRadius: 8}}
              onClick={() => setIsCreateModalOpen(true)}
            >
              Thêm mới
            </Button>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: 20 }}>
          <Col span={8}>
            <Input
              placeholder="Tìm kiếm tên sản phẩm..."
              prefix={<SearchOutlined />}
              onChange={(e) => setKeyword(e.target.value)}
              allowClear
            />
          </Col>
          <Col span={6}>
            <Select
              allowClear
              placeholder="Lọc theo danh mục"
              style={{ width: "100%" }}
              onChange={(value) => setCategory(value)}
            >
             <Option value={1}>Massage thư giãn toàn thân</Option>
<Option value={2}>Massage trị liệu đau vai gáy</Option>
<Option value={3}>Chăm sóc cơ chuyên sâu</Option>
<Option value={4}>Phục hồi cơ sau vận động</Option>
<Option value={5}>Giãn cơ & kéo giãn chuyên nghiệp</Option>
<Option value={6}>Bấm huyệt Đông y</Option>
<Option value={7}>Chăm sóc cơ cho dân văn phòng</Option>
<Option value={8}>Liệu trình VIP cao cấp</Option>
            </Select>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={products}
          rowKey="id"
          loading={loading}
          pagination={{
            current: page,
            pageSize: limit,
            total: total,
            onChange: (p) => setPage(p),
            showTotal: (total) => `Tổng cộng ${total} sản phẩm`,
          }}
        />
      </Card>

      {/* --- MODAL FORM CHUNG --- */}
      <ProductModal 
        open={isCreateModalOpen} 
        title="Thêm sản phẩm mới"
        form={createForm}
        onOk={handleCreate}
        onCancel={() => { setIsCreateModalOpen(false); createForm.resetFields(); }}
        normFile={normFile}
      />

      <ProductModal 
        open={isEditModalOpen} 
        title="Chỉnh sửa sản phẩm"
        form={editForm}
        onOk={handleUpdate}
        onCancel={() => { setIsEditModalOpen(false); setEditingProduct(null); editForm.resetFields(); }}
        normFile={normFile}
      />
    </div>
  );
};

// Component con để tránh lặp code Modal
const ProductModal = ({ open, title, form, onOk, onCancel, normFile }) => (
  <Modal title={title} open={open} onOk={onOk} onCancel={onCancel} width={600} destroyOnClose>
    <Form form={form} layout="vertical" style={{ marginTop: 15 }}>
      <Row gutter={16}>
        <Col span={24}>
          <Form.Item label="Tên sản phẩm" name="name" rules={[{ required: true, message: 'Vui lòng nhập tên!' }]}>
            <Input placeholder="Ví dụ: iPhone 15 Pro Max" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Giá bán" name="price" rules={[{ required: true, message: 'Vui lòng nhập giá!' }]}>
            <InputNumber 
              style={{ width: "100%" }} 
              min={0} 
              formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} 
              addonAfter="đ"
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Số lượng tồn kho" name="stock">
            <InputNumber style={{ width: "100%" }} min={0} />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label="Danh mục" name="category_id">
            <Select placeholder="Chọn danh mục">
              <Option value={1}>Massage thư giãn toàn thân</Option>
<Option value={2}>Massage trị liệu đau vai gáy</Option>
<Option value={3}>Chăm sóc cơ chuyên sâu</Option>
<Option value={4}>Phục hồi cơ sau vận động</Option>
<Option value={5}>Giãn cơ & kéo giãn chuyên nghiệp</Option>
<Option value={6}>Bấm huyệt Đông y</Option>
<Option value={7}>Chăm sóc cơ cho dân văn phòng</Option>
<Option value={8}>Liệu trình VIP cao cấp</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label="Mô tả" name="description">
            <Input.TextArea rows={3} placeholder="Mô tả ngắn về sản phẩm..." />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item
            label="Hình ảnh sản phẩm"
            name="image"
            valuePropName="fileList"
            getValueFromEvent={normFile}
          >
            <Upload listType="picture-card" beforeUpload={() => false} maxCount={1}>
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>Tải ảnh</div>
              </div>
            </Upload>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  </Modal>
);

export default ProductAdmin;