import { useEffect, useState } from "react";
import { Card, Form, Input, Button, Tabs, message, Descriptions, Tag } from "antd";
import client from "../api/client";

interface UserInfo {
  id: number; username: string; email: string; role: string; avatar: string; created_at: string;
}

export default function Settings() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [pwdForm] = Form.useForm();
  const [profileForm] = Form.useForm();

  useEffect(() => {
    const cached = localStorage.getItem("user");
    if (cached) setUser(JSON.parse(cached));
    client.get("/api/auth/me").then((res) => {
      setUser(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
      profileForm.setFieldsValue(res.data);
    }).catch(() => {});
  }, [profileForm]);

  const changePassword = async (values: any) => {
    setPwdLoading(true);
    try {
      await client.put("/api/auth/password", values);
      message.success("密码修改成功，请重新登录");
      pwdForm.resetFields();
      localStorage.removeItem("token");
      setTimeout(() => { window.location.href = "/login"; }, 1000);
    } catch (err: any) {
      message.error(err.response?.data?.detail || "修改失败");
    }
    setPwdLoading(false);
  };

  const updateProfile = async (values: any) => {
    setProfileLoading(true);
    try {
      await client.put(`/api/users/${user?.id}`, values);
      message.success("信息更新成功");
      const updated = { ...user, ...values };
      setUser(updated);
      localStorage.setItem("user", JSON.stringify(updated));
    } catch (err: any) {
      message.error(err.response?.data?.detail || "更新失败");
    }
    setProfileLoading(false);
  };

  if (!user) return null;

  return (
    <div style={{ maxWidth: 600 }}>
      <Tabs items={[
        {
          key: "profile", label: "基本信息",
          children: (
            <Card>
              <Descriptions column={1} bordered size="small" style={{ marginBottom: 24 }}>
                <Descriptions.Item label="用户名">{user.username}</Descriptions.Item>
                <Descriptions.Item label="邮箱">{user.email}</Descriptions.Item>
                <Descriptions.Item label="角色"><Tag color={user.role === "admin" ? "red" : "blue"}>{user.role}</Tag></Descriptions.Item>
                <Descriptions.Item label="注册时间">{new Date(user.created_at).toLocaleDateString("zh-CN")}</Descriptions.Item>
              </Descriptions>
              <Form form={profileForm} layout="vertical" onFinish={updateProfile}>
                <Form.Item name="email" label="邮箱" rules={[{ type: "email" }]}>
                  <Input />
                </Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={profileLoading}>保存修改</Button>
                </Form.Item>
              </Form>
            </Card>
          ),
        },
        {
          key: "password", label: "修改密码",
          children: (
            <Card>
              <Form form={pwdForm} layout="vertical" onFinish={changePassword}>
                <Form.Item name="old_password" label="原密码" rules={[{ required: true }]}>
                  <Input.Password />
                </Form.Item>
                <Form.Item name="new_password" label="新密码" rules={[{ required: true, min: 6 }]}>
                  <Input.Password />
                </Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={pwdLoading}>修改密码</Button>
                </Form.Item>
              </Form>
            </Card>
          ),
        },
      ]} />
    </div>
  );
}
