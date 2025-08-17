import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const responseStream = new TransformStream()
  const writer = responseStream.writable.getWriter()
  const encoder = new TextEncoder()

  // Set up SSE headers
  const response = new Response(responseStream.readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control',
    },
  })

  // Send initial data
  const sendInitialData = async () => {
    try {
      const orders = await prisma.order.findMany({
        include: {
          items: true
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      })
      
      await writer.write(
        encoder.encode(`data: ${JSON.stringify({ type: 'initial', orders })}\n\n`)
      )
    } catch (error) {
      console.error('Error sending initial data:', error)
    }
  }

  // Send heartbeat to keep connection alive
  const sendHeartbeat = () => {
    writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'heartbeat', timestamp: Date.now() })}\n\n`))
  }

  // Start heartbeat interval
  const heartbeatInterval = setInterval(sendHeartbeat, 30000) // 30 seconds

  // Send initial data
  sendInitialData()

  // Poll for new orders (in a real app, you'd use database triggers or a message queue)
  let lastOrderTime = new Date()
  const pollInterval = setInterval(async () => {
    try {
      const newOrders = await prisma.order.findMany({
        where: {
          createdAt: {
            gt: lastOrderTime,
          },
        },
        include: {
          items: true
        },
        orderBy: { createdAt: 'desc' },
      })

      if (newOrders.length > 0) {
        lastOrderTime = newOrders[0].createdAt
        await writer.write(
          encoder.encode(`data: ${JSON.stringify({ type: 'new_orders', orders: newOrders })}\n\n`)
        )
      }
    } catch (error) {
      console.error('Error polling for new orders:', error)
    }
  }, 2000) // Poll every 2 seconds

  // Clean up on disconnect
  request.signal.addEventListener('abort', () => {
    clearInterval(heartbeatInterval)
    clearInterval(pollInterval)
    writer.close()
  })

  return response
}
