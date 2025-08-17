import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { isCompleted } = await request.json()
    const itemId = params.id

    const orderItem = await prisma.orderItem.update({
      where: { id: itemId },
      data: { isCompleted },
      include: {
        order: {
          include: {
            items: true
          }
        }
      }
    })

    // Check if all items in the order are completed
    const allItemsCompleted = orderItem.order.items.every(item => item.isCompleted)
    
    // Update order status if all items are completed
    if (allItemsCompleted && orderItem.order.status !== 'COMPLETED') {
      await prisma.order.update({
        where: { id: orderItem.order.id },
        data: { status: 'COMPLETED' }
      })
    } else if (!allItemsCompleted && orderItem.order.status === 'COMPLETED') {
      await prisma.order.update({
        where: { id: orderItem.order.id },
        data: { status: 'IN_PROGRESS' }
      })
    }

    return NextResponse.json(orderItem)
  } catch (error) {
    console.error('Error updating order item:', error)
    return NextResponse.json(
      { error: 'Failed to update order item' },
      { status: 500 }
    )
  }
}
