"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Package, Plus, Loader2, X, Users, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react"
import { format } from "date-fns"

interface OrderItem {
  itemName: string
  quantity: number
}

interface OrderForm {
  customerName: string
  items: OrderItem[]
  specialNotes: string
  quickEntry: string
}

interface MenuItem {
  id: string
  name: string
  category: string | null
}

interface Order {
  id: string
  orderNumber: number
  customerName: string
  specialNotes: string | null
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
  createdAt: string
  items: {
    id: string
    itemName: string
    quantity: number
    isCompleted: boolean
  }[]
}

export default function CashierPage() {
  const [form, setForm] = useState<OrderForm>({
    customerName: "",
    items: [{ itemName: "", quantity: 1 }],
    specialNotes: "",
    quickEntry: "",
  })
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingOrders, setIsLoadingOrders] = useState(true)
  const [showOrderActions, setShowOrderActions] = useState(false)

  // Shorthand mapping for quick entry
  const shorthandMap: { [key: string]: string } = {
    'I': 'Idly',
    'V': 'Vada',
    'MD': 'Masala Dosa',
    'PD': 'Plain Dosa',
    'P': 'Poori',
    'GMD': 'Ghee Masala Dosa',
    'UD': 'Uttapam',
    'U': 'Upma',
    'RD': 'Rava Dosa',
    'C': 'Chapati',
    'PA': 'Paratha',
    'CR': 'Curd Rice',
    'SR': 'Sambar Rice',
    'LR': 'Lemon Rice',
    'TR': 'Tamarind Rice',
    'PN': 'Pongal'
  }

  // Fetch menu items
  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        const response = await fetch('/api/menu-items')
        if (response.ok) {
          const items = await response.json()
          setMenuItems(items)
        }
      } catch (error) {
        console.error('Error fetching menu items:', error)
      }
    }
    
    fetchMenuItems()
  }, [])

  // Fetch orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch('/api/orders?limit=20')
        if (response.ok) {
          const data = await response.json()
          setOrders(data.orders)
        }
      } catch (error) {
        console.error('Error fetching orders:', error)
      } finally {
        setIsLoadingOrders(false)
      }
    }

    fetchOrders()
    // Refresh orders every 30 seconds
    const interval = setInterval(fetchOrders, 30000)
    return () => clearInterval(interval)
  }, [])

  const addItem = () => {
    setForm(prev => ({
      ...prev,
      items: [...prev.items, { itemName: "", quantity: 1 }]
    }))
  }

  const removeItem = (index: number) => {
    if (form.items.length > 1) {
      setForm(prev => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index)
      }))
    }
  }

  const updateItem = (index: number, field: keyof OrderItem, value: string | number) => {
    setForm(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }))
  }

  const parseQuickEntry = (input: string): OrderItem[] => {
    const items: OrderItem[] = []
    
    // Split by comma and process each entry
    const entries = input.split(',').map(entry => entry.trim()).filter(entry => entry.length > 0)
    
    for (const entry of entries) {
      // Match pattern like "2I", "3MD", "1GMD" etc.
      const match = entry.match(/^(\d+)([A-Z]+)$/i)
      
      if (match) {
        const [, quantityStr, shorthand] = match
        const quantity = parseInt(quantityStr)
        const itemName = shorthandMap[shorthand.toUpperCase()]
        
        if (itemName && quantity > 0) {
          // Check if item already exists in the array
          const existingItemIndex = items.findIndex(item => item.itemName === itemName)
          if (existingItemIndex >= 0) {
            // Add to existing quantity
            items[existingItemIndex].quantity += quantity
          } else {
            // Add new item
            items.push({ itemName, quantity })
          }
        }
      }
    }
    
    return items
  }

  const handleQuickEntryChange = (value: string) => {
    setForm(prev => ({ ...prev, quickEntry: value }))
    
    // If the value ends with a comma, parse and add items
    if (value.includes(',')) {
      const parsedItems = parseQuickEntry(value)
      
      if (parsedItems.length > 0) {
        // Replace existing items with parsed items, but keep any manually added items that don't conflict
        const manualItems = form.items.filter(item => 
          item.itemName && !parsedItems.some(parsed => parsed.itemName === item.itemName)
        )
        
        setForm(prev => ({
          ...prev,
          items: [...parsedItems, ...manualItems].length > 0 
            ? [...parsedItems, ...manualItems] 
            : [{ itemName: "", quantity: 1 }],
          quickEntry: "" // Clear the quick entry field
        }))
        
        // Show success message
        toast.success(`Added ${parsedItems.length} item${parsedItems.length !== 1 ? 's' : ''} from quick entry`)
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!form.customerName.trim()) {
      toast.error("Customer name is required")
      return
    }

    const validItems = form.items.filter(item => item.itemName && item.quantity > 0)
    if (validItems.length === 0) {
      toast.error("At least one valid item is required")
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerName: form.customerName.trim(),
          items: validItems,
          specialNotes: form.specialNotes.trim() || null,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to create order")
      }

      const order = await response.json()
      
      toast.success(`Order #${order.orderNumber} created successfully!`, {
        description: `Order for ${order.customerName} with ${order.items.length} items`,
      })

      // Reset form
      setForm({
        customerName: "",
        items: [{ itemName: "", quantity: 1 }],
        specialNotes: "",
        quickEntry: "",
      })

      // Refresh orders list
      const ordersResponse = await fetch('/api/orders?limit=20')
      if (ordersResponse.ok) {
        const data = await ordersResponse.json()
        setOrders(data.orders)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create order")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOrderAction = async (orderId: string, action: 'complete' | 'cancel') => {
    try {
      const status = action === 'complete' ? 'COMPLETED' : 'CANCELLED'
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        throw new Error('Failed to update order')
      }

      toast.success(`Order ${action}d successfully!`)
      
      // Refresh orders
      const ordersResponse = await fetch('/api/orders?limit=20')
      if (ordersResponse.ok) {
        const data = await ordersResponse.json()
        setOrders(data.orders)
      }
      
      setShowOrderActions(false)
      setSelectedOrder(null)
    } catch (error) {
      console.error(`Error ${action}ing order:`, error)
      toast.error(`Failed to ${action} order`)
    }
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Orders List - Left Side */}
      <div className="lg:col-span-1 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Recent Orders</span>
            </CardTitle>
            <CardDescription>Click on an order to manage it</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
            {isLoadingOrders ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-20 bg-muted rounded"></div>
                </div>
              ))
            ) : orders.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No orders yet</p>
              </div>
            ) : (
              orders.map((order) => (
                <Card 
                  key={order.id} 
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedOrder?.id === order.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => {
                    setSelectedOrder(order)
                    setShowOrderActions(true)
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold">#{order.orderNumber}</span>
                      <Badge variant="secondary" className={`text-white ${getStatusColor(order.status)}`}>
                        <span className="flex items-center space-x-1">
                          {getStatusIcon(order.status)}
                          <span>{order.status}</span>
                        </span>
                      </Badge>
                    </div>
                    <p className="font-medium">{order.customerName}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(order.createdAt), 'MMM dd, HH:mm')}
                    </p>
                  </CardContent>
                </Card>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Order Form - Right Side */}
      <div className="lg:col-span-2 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <Package className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Cashier Dashboard</h1>
          </div>
          <p className="text-muted-foreground">
            Create new orders and manage existing ones
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Plus className="h-5 w-5" />
              <span>New Order</span>
            </CardTitle>
            <CardDescription>
              Fill in customer details and select items
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="customerName">Customer Name *</Label>
                <Input
                  id="customerName"
                  type="text"
                  placeholder="Enter customer name"
                  value={form.customerName}
                  onChange={(e) => setForm(prev => ({ ...prev, customerName: e.target.value }))}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="quickEntry">Quick Entry (Optional)</Label>
                <div className="flex space-x-2">
                  <Input
                    id="quickEntry"
                    type="text"
                    placeholder="e.g., 2I,3V,1MD,2P"
                    value={form.quickEntry}
                    onChange={(e) => handleQuickEntryChange(e.target.value)}
                    disabled={isSubmitting}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (form.quickEntry.trim()) {
                        handleQuickEntryChange(form.quickEntry + ',')
                      }
                    }}
                    disabled={isSubmitting || !form.quickEntry.trim()}
                  >
                    Parse
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground">
                  <p className="mb-1">Shorthand codes:</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-1 text-xs">
                    <span>I=Idly</span>
                    <span>V=Vada</span>
                    <span>MD=Masala Dosa</span>
                    <span>PD=Plain Dosa</span>
                    <span>P=Poori</span>
                    <span>U=Upma</span>
                    <span>UD=Uttapam</span>
                    <span>GMD=Ghee Masala Dosa</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Order Items *</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addItem}
                    disabled={isSubmitting}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Item
                  </Button>
                </div>

                {form.items.map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 border rounded-lg">
                    <div className="md:col-span-2">
                      <Label htmlFor={`item-${index}`}>Item</Label>
                      <Select
                        value={item.itemName}
                        onValueChange={(value) => updateItem(index, 'itemName', value)}
                        disabled={isSubmitting}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select item" />
                        </SelectTrigger>
                        <SelectContent>
                          {menuItems.map((menuItem) => (
                            <SelectItem key={menuItem.id} value={menuItem.name}>
                              {menuItem.name}
                              {menuItem.category && (
                                <span className="text-muted-foreground"> ({menuItem.category})</span>
                              )}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor={`quantity-${index}`}>Quantity</Label>
                      <Input
                        id={`quantity-${index}`}
                        type="number"
                        min="1"
                        max="50"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                        disabled={isSubmitting}
                      />
                    </div>

                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeItem(index)}
                        disabled={isSubmitting || form.items.length === 1}
                        className="w-full"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialNotes">Special Notes (Optional)</Label>
                <Textarea
                  id="specialNotes"
                  placeholder="Any special instructions..."
                  value={form.specialNotes}
                  onChange={(e) => setForm(prev => ({ ...prev, specialNotes: e.target.value }))}
                  disabled={isSubmitting}
                  rows={3}
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Order...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Order
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Order Actions Dialog */}
      {showOrderActions && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Order #{selectedOrder.orderNumber}</CardTitle>
              <CardDescription>
                Customer: {selectedOrder.customerName}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Items:</h4>
                {selectedOrder.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>{item.quantity}x {item.itemName}</span>
                    <Badge variant={item.isCompleted ? "default" : "secondary"}>
                      {item.isCompleted ? "Completed" : "Pending"}
                    </Badge>
                  </div>
                ))}
              </div>
              
              {selectedOrder.specialNotes && (
                <div>
                  <h4 className="font-medium mb-1">Notes:</h4>
                  <p className="text-sm text-muted-foreground">{selectedOrder.specialNotes}</p>
                </div>
              )}

              <div className="flex space-x-2">
                {selectedOrder.status === 'PENDING' && (
                  <Button
                    onClick={() => handleOrderAction(selectedOrder.id, 'complete')}
                    className="flex-1"
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Complete
                  </Button>
                )}
                
                {(selectedOrder.status === 'PENDING' || selectedOrder.status === 'IN_PROGRESS') && (
                  <Button
                    variant="destructive"
                    onClick={() => handleOrderAction(selectedOrder.id, 'cancel')}
                    className="flex-1"
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Cancel
                  </Button>
                )}
                
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowOrderActions(false)
                    setSelectedOrder(null)
                  }}
                  className="flex-1"
                >
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}