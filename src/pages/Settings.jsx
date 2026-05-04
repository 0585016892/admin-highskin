import { useEffect, useState } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Row,
  Col,
  Divider,
  message,
  Spin,
} from "antd";
import { SettingOutlined, SaveOutlined } from "@ant-design/icons";
import {
  getSettingsAPI,
  updateSettingsAPI,
} from "../api/settingsApi";

const Settings = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const data = await getSettingsAPI();
        
        form.setFieldsValue(data.data);
      } catch {
        message.error("Không tải được cấu hình");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [form]);

  const onFinish = async (values) => {
    try {
      setLoading(true);
      await updateSettingsAPI(values);
      message.success("Lưu cấu hình thành công");
    } catch {
      message.error("Lưu cấu hình thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Spin spinning={loading} >
      <Card
        title={
          <>
            <SettingOutlined /> Cấu hình hệ thống
          </>
        }
      >
        <Form layout="vertical" form={form} onFinish={onFinish}>
          <Divider>Website</Divider>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Tên website"
                name="site_name"
                rules={[{ required: true }]}
              >
                <Input />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item label="Email admin" name="admin_gmail">
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Divider>Ngân hàng</Divider>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Số tài khoản" name="bank_account_number">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Ngân hàng" name="bank_name">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Chủ tài khoản" name="bank_account_name">
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Footer" name="footer_note">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Button type="primary" icon={<SaveOutlined />} htmlType="submit">
            Lưu
          </Button>
        </Form>
      </Card>
    </Spin>
  );
};

export default Settings;
