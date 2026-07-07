import { useEffect, useState, useCallback } from "react";
import { Table, Button, Modal, Form, Input, Select, Space, message, Popconfirm, Tag } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import client from "../api/client";

interface User {
  id: number; username: string; email: string; role: string; avatar: string; created_at: string;
}

export default function Users() {
  const [list, setList] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form] = Form.useForm();

  const fetch = useCallback(async (keyword = "") => {
    setLoading(true);
    try {
      const res = await client.get("/api/users", { params: { keyword, size: 100 } });
      setList(res.data);
    } catch { message.error("加载失败"); }
    setLoading(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const handleSave = async (values: any) => {
    try {
      if (editing) {
        await client.put(`/api/users/${editing.id}`, values);
        message.success("编辑成功");
      } else {
        await client.post("/api/users", values);
        message.success("创建成功");
      }
      setOpen(false);
      form.resetFields();
      setEditing(null);
      fetch();
    } catch (err: any) {
      message.error(err.response?.data?.detail || "操作失败");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await client.delete(`/api/users/${id}`);
      message.success("删除成功");
      fetch();
    } catch (err: any) {
      message.error(err.response?.data?.detail || "删除失败");
    }
  };

  const openCreate = () => { setEditing(null); form.resetFields(); setOpen(true); };
  const openEdit = (user: User) => { setEditing(user); form.setFieldsValue(user); setOpen(true); };

  const columns = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "用户名", dataIndex: "username" },
    { title: "邮箱", dataIndex: "email" },
    { title: "角色", dataIndex: "role", render: (r: string) => <Tag color={r === "admin" ? "red" : "blue"}>{r}</Tag> },
    { title: "创建时间", dataIndex: "created_at", render: (t: string) => new Date(t).toLocaleDateString("zh-CN") },
    {
      title: "操作", render: (_: any, record: User) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除此用户？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between" }}>
        <Input.Search placeholder="搜索用户名或邮箱" onSearch={(v) => fetch(v)} allowClear style={{ width: 300 }} />
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>新增用户</Button>
      </div>
      <Table rowKey="id" columns={columns} dataSource={list} loading={loading} size="middle" pagination={{ pageSize: 10 }} />

      <Modal title={editing ? "编辑用户" : "新增用户"} open={open} onOk={() => form.submit()} onCancel={() => setOpen(false)}>
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="username" label="用户名" rules={[{ required: true }]}>
            <Input disabled={!!editing} />
          </Form.Item>
          {!editing && (
            <Form.Item name="password" label="密码" rules={[{ required: true, min: 6 }]}>
              <Input.Password />
            </Form.Item>
          )}
          <Form.Item name="email" label="邮箱" rules={[{ required: true, type: "email" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="role" label="角色" rules={[{ required: true }]}>
            <Select options={[{ label: "管理员", value: "admin" }, { label: "编辑", value: "editor" }]} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
