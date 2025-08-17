"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Home, ArrowLeft, Package } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <Package className="h-16 w-16 text-muted-foreground" />
          </div>
          <CardTitle className="text-2xl">Page Not Found</CardTitle>
          <CardDescription>
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Link href="/">
              <Button className="w-full">
                <Home className="mr-2 h-4 w-4" />
                Go to Home
              </Button>
            </Link>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => window.history.back()}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
          </div>
          
          <div className="text-sm text-muted-foreground">
            <p>Quick links:</p>
            <div className="flex flex-col space-y-1 mt-2">
              <Link href="/cashier" className="text-primary hover:underline">
                Cashier Dashboard
              </Link>
              <Link href="/receiver" className="text-primary hover:underline">
                Receiver Dashboard
              </Link>
              <Link href="/analytics" className="text-primary hover:underline">
                Analytics Dashboard
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
