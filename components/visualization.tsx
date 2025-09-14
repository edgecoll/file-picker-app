"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"

// Sample data for different chart types
const fileTypeData = [
  { name: "Documents", value: 45, count: 234 },
  { name: "Images", value: 30, count: 156 },
  { name: "Videos", value: 15, count: 78 },
  { name: "Audio", value: 10, count: 52 },
]

const storageUsageData = [
  { month: "Jan", used: 2.1, total: 15 },
  { month: "Feb", used: 3.2, total: 15 },
  { month: "Mar", used: 4.8, total: 15 },
  { month: "Apr", used: 6.1, total: 15 },
  { month: "May", used: 7.9, total: 15 },
  { month: "Jun", used: 9.2, total: 15 },
]

const activityData = [
  { day: "Mon", uploads: 12, downloads: 8 },
  { day: "Tue", uploads: 19, downloads: 15 },
  { day: "Wed", uploads: 8, downloads: 12 },
  { day: "Thu", uploads: 25, downloads: 18 },
  { day: "Fri", uploads: 22, downloads: 20 },
  { day: "Sat", uploads: 15, downloads: 10 },
  { day: "Sun", uploads: 9, downloads: 6 },
]

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"]

const Visualization = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
      {/* File Types Distribution */}
      <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">File Types Distribution</CardTitle>
          <CardDescription>Breakdown of your files by type</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={fileTypeData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
              >
                {fileTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [`${value}%`, name]}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {fileTypeData.map((item, index) => (
              <div key={item.name} className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-sm text-muted-foreground">
                  {item.name}: {item.count} files
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Storage Usage Over Time */}
      <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Storage Usage Trend</CardTitle>
          <CardDescription>Your storage consumption over the last 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={storageUsageData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                label={{ value: "GB", angle: -90, position: "insideLeft" }}
              />
              <Tooltip
                formatter={(value, name) => [`${value} GB`, name === "used" ? "Used Storage" : "Total Storage"]}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Line
                type="monotone"
                dataKey="used"
                stroke="hsl(var(--chart-1))"
                strokeWidth={3}
                dot={{ fill: "hsl(var(--chart-1))", strokeWidth: 2, r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke="hsl(var(--chart-2))"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Weekly Activity */}
      <Card className="lg:col-span-2 shadow-lg border-0 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Weekly Activity</CardTitle>
          <CardDescription>Your upload and download activity for the past week</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={activityData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                label={{ value: "Files", angle: -90, position: "insideLeft" }}
              />
              <Tooltip
                formatter={(value, name) => [value, name === "uploads" ? "Uploads" : "Downloads"]}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="uploads" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="uploads" />
              <Bar dataKey="downloads" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} name="downloads" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

export default Visualization
