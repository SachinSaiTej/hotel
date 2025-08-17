"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BarChart3, TrendingUp, Package, Users, Clock, RefreshCw, Download } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"
import { format } from "date-fns"
import { toast } from "sonner"

interface AnalyticsData {
  today: {
    totalOrders: number
    totalItems: number
    pendingOrders: number
    completedOrders: number
    peakHour: string
  }
  ordersByHour: { hour: number; count: number }[]
  last7Days: { date: string; orders: number; items: number }[]
  recentOrders: {
    id: string
    orderNumber: number
    customerName: string
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
    createdAt: string
    items: {
      id: string
      itemName: string
      quantity: number
      isCompleted: boolean
    }[]
  }[]
}



export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const fetchAnalytics = async (refresh: boolean = false) => {
    if (refresh) setIsRefreshing(true)
    else setIsLoading(true)

    try {
      const response = await fetch("/api/analytics")
      if (!response.ok) throw new Error("Failed to fetch analytics")

      const analyticsData: AnalyticsData = await response.json()
      setData(analyticsData)
    } catch (error) {
      toast.error("Failed to fetch analytics data")
      console.error("Error fetching analytics:", error)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
    
    // Refresh analytics every 30 seconds
    const interval = setInterval(() => {
      fetchAnalytics(true)
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  const handleRefresh = () => {
    fetchAnalytics(true)
  }

  const exportData = () => {
    if (!data) return

    const csvData = [
      ["Date", "Orders", "Items"],
      ...data.last7Days.map(day => [day.date, day.orders.toString(), day.items.toString()])
    ]

    const csvContent = csvData.map(row => row.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `tiffin-analytics-${format(new Date(), "yyyy-MM-dd")}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
    
    toast.success("Analytics data exported successfully!")
  }

  const getStatusData = () => {
    if (!data) return []
    
    return [
      { name: "Pending", value: data.today.pendingOrders, color: "#f59e0b" },
      { name: "Completed", value: data.today.completedOrders, color: "#22c55e" },
    ].filter(item => item.value > 0)
  }

  const getOrdersByHourData = () => {
    if (!data) return []
    
    const hours = Array.from({ length: 24 }, (_, i) => i)
    return hours.map(hour => {
      const existing = data.ordersByHour.find(item => item.hour === hour)
      return {
        hour: `${hour.toString().padStart(2, "0")}:00`,
        orders: existing ? existing.count : 0,
      }
    })
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-2/3"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <BarChart3 className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={exportData} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button onClick={handleRefresh} disabled={isRefreshing} variant="outline" size="sm">
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders Today</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.today.totalOrders}</div>
            <p className="text-xs text-muted-foreground">
              {data.today.totalOrders > 0 ? "Active day" : "No orders yet"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items Today</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.today.totalItems}</div>
            <p className="text-xs text-muted-foreground">
              {data.today.totalOrders > 0 
                ? `Avg ${(data.today.totalItems / data.today.totalOrders).toFixed(1)} per order`
                : "No items processed"
              }
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Peak Hour</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.today.peakHour === "No orders today" ? "N/A" : data.today.peakHour}
            </div>
            <p className="text-xs text-muted-foreground">
              Busiest time of the day
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Order Status</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="bg-yellow-500 text-white">
                Pending: {data.today.pendingOrders}
              </Badge>
              <Badge variant="secondary" className="bg-green-500 text-white">
                Completed: {data.today.completedOrders}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Today&apos;s status
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Orders by Hour */}
        <Card>
          <CardHeader>
            <CardTitle>Orders by Hour (Today)</CardTitle>
            <CardDescription>Hourly order distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getOrdersByHourData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="hour" 
                  fontSize={12}
                  interval="preserveStartEnd"
                />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="orders" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Order Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Order Status Distribution (Today)</CardTitle>
            <CardDescription>Pending vs Completed orders</CardDescription>
          </CardHeader>
          <CardContent>
            {getStatusData().length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={getStatusData()}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {getStatusData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                <div className="text-center">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No orders today</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 7-Day Trend */}
      <Card>
        <CardHeader>
          <CardTitle>7-Day Trend</CardTitle>
          <CardDescription>Orders and items over the last 7 days</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={data.last7Days}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="orders" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="Orders"
              />
              <Line 
                type="monotone" 
                dataKey="items" 
                stroke="#22c55e" 
                strokeWidth={2}
                name="Items"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription>Latest 5 orders across all time</CardDescription>
        </CardHeader>
        <CardContent>
          {data.recentOrders.length > 0 ? (
            <div className="space-y-4">
              {data.recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between border rounded-lg p-4">
                  <div className="flex items-center space-x-4">
                    <div className="font-semibold">
                      #{order.orderNumber}
                    </div>
                    <div>{order.customerName}</div>
                    <Badge variant="secondary" className={`text-white ${
                      order.status === 'PENDING' ? 'bg-yellow-500' :
                      order.status === 'IN_PROGRESS' ? 'bg-blue-500' :
                      order.status === 'COMPLETED' ? 'bg-green-500' : 'bg-red-500'
                    }`}>
                      {order.status}
                    </Badge>
                    <div className="text-sm text-muted-foreground">
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)} item{order.items.reduce((sum, item) => sum + item.quantity, 0) !== 1 ? "s" : ""}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {format(new Date(order.createdAt), "MMM dd, HH:mm")}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No orders found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
