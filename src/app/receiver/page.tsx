"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Users, Search, Filter, RefreshCw, Clock, Package, StickyNote, CheckCircle2, AlertCircle, XCircle } from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"

interface OrderItem {
  id: string
  itemName: string
  quantity: number
  isCompleted: boolean
}

interface Order {
  id: string
  orderNumber: number
  customerName: string
  specialNotes?: string | null
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
  createdAt: string
  items: OrderItem[]
}

interface OrdersResponse {
  orders: Order[]
  total: number
  page: number
  totalPages: number
}

export default function ReceiverPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("ALL")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [isConnected, setIsConnected] = useState(false)
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set())

  const fetchOrders = useCallback(async (pageNum: number = 1, refresh: boolean = false) => {
    if (refresh) setIsRefreshing(true)
    else if (pageNum === 1) setIsLoading(true)

    try {
      const params = new URLSearchParams({
        page: pageNum.toString(),
        limit: "20",
      })

      if (searchTerm) params.append("search", searchTerm)
      if (statusFilter && statusFilter !== "ALL") params.append("status", statusFilter)

      const response = await fetch(`/api/orders?${params}`)
      if (!response.ok) throw new Error("Failed to fetch orders")

      const data: OrdersResponse = await response.json()
      
      if (pageNum === 1) {
        setOrders(data.orders)
      } else {
        setOrders(prev => [...prev, ...data.orders])
      }
      
      setPage(pageNum)
      setTotalPages(data.totalPages)
    } catch (error) {
      toast.error("Failed to fetch orders")
      console.error("Error fetching orders:", error)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [searchTerm, statusFilter])

  // Set up Server-Sent Events for real-time updates
  useEffect(() => {
    const eventSource = new EventSource("/api/orders/stream")

    eventSource.onopen = () => {
      setIsConnected(true)
      console.log("SSE connection opened")
    }

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        
        if (data.type === "initial" && data.orders) {
          setOrders(data.orders)
          setIsLoading(false)
        } else if (data.type === "new_orders" && data.orders) {
          // Add new orders to the top of the list
          setOrders(prev => {
            const newOrders = data.orders.filter(
              (newOrder: Order) => !prev.some(existing => existing.id === newOrder.id)
            )
            return [...newOrders, ...prev]
          })
          
          // Show notification for new orders
          if (data.orders.length > 0) {
            toast.success(`${data.orders.length} new order(s) received!`, {
              description: data.orders.map((order: Order) => 
                `Order #${order.orderNumber} - ${order.customerName}`
              ).join(", ")
            })
          }
        }
      } catch (error) {
        console.error("Error parsing SSE data:", error)
      }
    }

    eventSource.onerror = (error) => {
      setIsConnected(false)
      console.error("SSE error:", error)
      
      // Fallback to regular polling if SSE fails
      setTimeout(() => {
        fetchOrders(1, false)
      }, 5000)
    }

    return () => {
      eventSource.close()
      setIsConnected(false)
    }
  }, [fetchOrders])

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== "" || statusFilter !== "ALL") {
        fetchOrders(1, false)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [searchTerm, statusFilter, fetchOrders])

  // Initial load when filters are cleared
  useEffect(() => {
    if (searchTerm === "" && statusFilter === "ALL") {
      fetchOrders(1, false)
    }
  }, [searchTerm, statusFilter, fetchOrders])

  const handleRefresh = () => {
    fetchOrders(1, true)
  }

  const loadMore = () => {
    if (page < totalPages) {
      fetchOrders(page + 1, false)
    }
  }

  const handleItemToggle = async (itemId: string, isCompleted: boolean) => {
    setUpdatingItems(prev => new Set(prev).add(itemId))
    
    try {
      const response = await fetch(`/api/order-items/${itemId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isCompleted }),
      })

      if (!response.ok) {
        throw new Error('Failed to update item')
      }

      // Update the local state
      setOrders(prev => 
        prev.map(order => ({
          ...order,
          items: order.items.map(item => 
            item.id === itemId ? { ...item, isCompleted } : item
          )
        }))
      )

      toast.success(`Item marked as ${isCompleted ? 'completed' : 'pending'}`)
      
      // Refresh orders to get updated status
      setTimeout(() => {
        fetchOrders(1, true)
      }, 500)
    } catch (error) {
      toast.error("Failed to update item")
    } finally {
      setUpdatingItems(prev => {
        const next = new Set(prev)
        next.delete(itemId)
        return next
      })
    }
  }

  const handleCompleteOrder = async (orderId: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'COMPLETED' }),
      })

      if (!response.ok) {
        throw new Error('Failed to complete order')
      }

      toast.success("Order completed successfully!")
      fetchOrders(1, true)
    } catch (error) {
      toast.error("Failed to complete order")
    }
  }

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), "MMM dd, HH:mm")
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-500'
      case 'IN_PROGRESS': return 'bg-blue-500'
      case 'COMPLETED': return 'bg-green-500'
      case 'CANCELLED': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <AlertCircle className="h-4 w-4" />
      case 'IN_PROGRESS': return <Clock className="h-4 w-4" />
      case 'COMPLETED': return <CheckCircle2 className="h-4 w-4" />
      case 'CANCELLED': return <XCircle className="h-4 w-4" />
      default: return <AlertCircle className="h-4 w-4" />
    }
  }

  const getTotalItems = (order: Order) => {
    return order.items.reduce((sum, item) => sum + item.quantity, 0)
  }

  const getCompletedItems = (order: Order) => {
    return order.items.reduce((sum, item) => sum + (item.isCompleted ? item.quantity : 0), 0)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Users className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Receiver Dashboard</h1>
          </div>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
            <span>{isConnected ? "Connected (Real-time)" : "Disconnected"}</span>
          </div>
        </div>
        <Button
          onClick={handleRefresh}
          disabled={isRefreshing}
          variant="outline"
          size="sm"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by customer name or order number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Status</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Orders Grid */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-muted rounded"></div>
                  <div className="h-3 bg-muted rounded w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No orders found</h3>
            <p className="text-muted-foreground">
              {searchTerm || (statusFilter && statusFilter !== "ALL")
                ? "Try adjusting your search criteria"
                : "New orders will appear here automatically"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {orders.map((order) => (
              <Card key={order.id} className="transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Order #{order.orderNumber}
                    </CardTitle>
                    <Badge
                      variant="secondary"
                      className={`text-white ${getStatusColor(order.status)}`}
                    >
                      <span className="flex items-center space-x-1">
                        {getStatusIcon(order.status)}
                        <span>{order.status}</span>
                      </span>
                    </Badge>
                  </div>
                  <CardDescription className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>{formatTime(order.createdAt)}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="font-semibold text-lg">{order.customerName}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Items:</span>
                      <span className="text-sm text-muted-foreground">
                        {getCompletedItems(order)}/{getTotalItems(order)} completed
                      </span>
                    </div>
                    
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`item-${item.id}`}
                            checked={item.isCompleted}
                            onCheckedChange={(checked) => 
                              handleItemToggle(item.id, checked as boolean)
                            }
                            disabled={updatingItems.has(item.id) || order.status === 'COMPLETED' || order.status === 'CANCELLED'}
                          />
                          <label
                            htmlFor={`item-${item.id}`}
                            className={`text-sm flex-1 cursor-pointer ${
                              item.isCompleted ? 'line-through text-muted-foreground' : ''
                            }`}
                          >
                            {item.quantity}x {item.itemName}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {order.specialNotes && (
                    <div className="flex items-start space-x-2">
                      <StickyNote className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {order.specialNotes}
                      </p>
                    </div>
                  )}

                  {/* Complete Order Button */}
                  {(order.status === 'PENDING' || order.status === 'IN_PROGRESS') && (
                    <Button
                      onClick={() => handleCompleteOrder(order.id)}
                      className="w-full"
                      size="sm"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Complete Order
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {page < totalPages && (
            <div className="text-center">
              <Button onClick={loadMore} variant="outline">
                Load More Orders
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}