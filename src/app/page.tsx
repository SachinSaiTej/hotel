import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Package, Users, BarChart3, ArrowRight } from "lucide-react"

export default function Home() {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">Tiffin Order Management System</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Streamline your tiffin service operations with real-time order management, 
          analytics, and efficient workflow tools designed for cashiers and receivers.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="transition-all hover:shadow-lg">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Package className="h-6 w-6 text-primary" />
              <CardTitle>Cashier Dashboard</CardTitle>
            </div>
            <CardDescription>
              Quick order entry with customer details, parcel count, and meal type selection.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/cashier">
              <Button className="w-full">
                Create Orders
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-lg">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Users className="h-6 w-6 text-primary" />
              <CardTitle>Receiver Dashboard</CardTitle>
            </div>
            <CardDescription>
              Real-time order monitoring with live updates and order status tracking.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/receiver">
              <Button className="w-full" variant="outline">
                View Orders
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-lg">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-6 w-6 text-primary" />
              <CardTitle>Analytics</CardTitle>
            </div>
            <CardDescription>
              Comprehensive insights with daily metrics, trends, and performance data.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/analytics">
              <Button className="w-full" variant="outline">
                View Analytics
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="border rounded-lg p-6 bg-muted/50">
        <h2 className="text-2xl font-semibold mb-4">Key Features</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
            <div>
              <h3 className="font-medium">Real-time Updates</h3>
              <p className="text-sm text-muted-foreground">Orders appear instantly on receiver dashboard</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
            <div>
              <h3 className="font-medium">Quick Order Entry</h3>
              <p className="text-sm text-muted-foreground">Streamlined form for fast order processing</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
            <div>
              <h3 className="font-medium">Analytics Dashboard</h3>
              <p className="text-sm text-muted-foreground">Daily metrics and performance insights</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
            <div>
              <h3 className="font-medium">Dark Mode Support</h3>
              <p className="text-sm text-muted-foreground">Modern UI with light and dark themes</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}