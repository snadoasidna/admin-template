import { useEffect, useState } from "react";
import { Card, Col, Row, Statistic, Spin, message } from "antd";
import { UserOutlined, FileTextOutlined, PlusOutlined } from "@ant-design/icons";
import ReactECharts from "echarts-for-react";
import client from "../api/client";

interface Stats {
  total_users: number;
  total_articles: number;
  today_articles: number;
  daily_trend: { date: string; count: number }[];
  role_distribution: { name: string; value: number }[];
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    client.get("/api/dashboard/stats")
      .then((res) => setStats(res.data))
      .catch(() => message.error("加载仪表盘失败"));
  }, []);

  if (!stats) return <Spin size="large" style={{ display: "block", margin: "100px auto" }} />;

  const trendOption = {
    tooltip: { trigger: "axis" },
    xAxis: { type: "category", data: stats.daily_trend.map((d) => d.date) },
    yAxis: { type: "value" },
    series: [{ data: stats.daily_trend.map((d) => d.count), type: "line", smooth: true, areaStyle: { opacity: 0.3 } }],
  };

  const pieOption = {
    tooltip: { trigger: "item" },
    series: [{
      type: "pie", radius: ["40%", "70%"],
      data: stats.role_distribution,
      label: { show: true },
    }],
  };

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card><Statistic title="用户总数" value={stats.total_users} prefix={<UserOutlined />} /></Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card><Statistic title="文章总数" value={stats.total_articles} prefix={<FileTextOutlined />} /></Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card><Statistic title="今日新增" value={stats.today_articles} prefix={<PlusOutlined />} /></Card>
        </Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card title="近7天文章趋势"><ReactECharts option={trendOption} /></Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="用户角色分布"><ReactECharts option={pieOption} /></Card>
        </Col>
      </Row>
    </div>
  );
}
