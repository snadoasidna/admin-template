import { useEffect, useState, useCallback } from "react";
import { Table, Button, Drawer, Form, Input, Select, Space, message, Popconfirm, Tag } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import client from "../api/client";
import MarkdownPreview from "../components/MarkdownPreview";

interface Article {
  id: number; title: string; content: string; status: string; author_id: number; created_at: string;
}

export default function Articles() {
  const [list, setList] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Article | null>(null);
  const [form] = Form.useForm();
  const [previewContent, setPreviewContent] = useState("");

  const fetch = useCallback(async (keyword = "", status = "") => {
    setLoading(true);
    try {
      const res = await client.get("/api/articles", { params: { keyword, status, size: 100 } });
      setList(res.data);
    } catch { message.error("加载失败"); }
    setLoading(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const handleSave = async (values: any) => {
    try {
      if (editing) {
        await client.put(`/api/articles/${editing.id}`, values);
        message.success("编辑成功");
      } else {
        await client.post("/api/articles", values);
        message.success("创建成功");
      }
      setOpen(false);
      form.resetFields();
      setEditing(null);
      setPreviewContent("");
      fetch();
    } catch (err: any) {
      message.error(err.response?.data?.detail || "操作失败");
    }
  };

  const handleDelete = async (id: number) => {
    await client.delete(`/api/articles/${id}`);
    message.success("删除成功");
    fetch();
  };

  const openCreate = () => { setEditing(null); form.resetFields(); setPreviewContent(""); setOpen(true); };
  const openEdit = (article: Article) => {
    setEditing(article);
    form.setFieldsValue(article);
    setPreviewContent(article.content);
    setOpen(true);
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "标题", dataIndex: "title", ellipsis: true },
    { title: "状态", dataIndex: "status", render: (s: string) => <Tag color={s === "published" ? "green" : "default"}>{s === "published" ? "已发布" : "草稿"}</Tag> },
    { title: "创建时间", dataIndex: "created_at", render: (t: string) => new Date(t).toLocaleDateString("zh-CN") },
    {
      title: "操作", render: (_: any, record: Article) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between" }}>
        <Space>
          <Input.Search placeholder="搜索标题" onSearch={(v) => fetch(v)} allowClear style={{ width: 250 }} />
          <Select placeholder="状态筛选" allowClear style={{ width: 120 }} onChange={(v) => fetch("", v || "")}
            options={[{ label: "已发布", value: "published" }, { label: "草稿", value: "draft" }]} />
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>新增文章</Button>
      </div>
      <Table rowKey="id" columns={columns} dataSource={list} loading={loading} size="middle" pagination={{ pageSize: 10 }} />

      <Drawer title={editing ? "编辑文章" : "新增文章"} open={open} onClose={() => setOpen(false)} width={640}
        extra={<Button type="primary" onClick={() => form.submit()}>保存</Button>}>
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="title" label="标题" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select options={[{ label: "已发布", value: "published" }, { label: "草稿", value: "draft" }]} />
          </Form.Item>
          <Form.Item name="content" label="内容 (Markdown)">
            <Input.TextArea rows={12} onChange={(e) => setPreviewContent(e.target.value)} />
          </Form.Item>
        </Form>
        {previewContent && <MarkdownPreview content={previewContent} />}
      </Drawer>
    </div>
  );
}
