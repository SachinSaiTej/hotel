import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { OrderStatus } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') as OrderStatus | null

    const skip = (page - 1) * limit

    const where = {
      AND: [
        search ? {
          OR: [
            { customerName: { contains: search, mode: 'insensitive' as const } },
            { orderNumber: isNaN(parseInt(search)) ? undefined : parseInt(search) }
          ].filter(Boolean)
        } : {},
        status ? { status } : {}
      ].filter(obj => Object.keys(obj).length > 0)
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: Object.keys(where.AND).length > 0 ? where : {},
        include: {
          items: true
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({
        where: Object.keys(where.AND).length > 0 ? where : {},
      })
    ])

    return NextResponse.json({
      orders,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customerName, items, specialNotes } = body

    // Validate required fields
    if (!customerName || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: customerName and items are required' },
        { status: 400 }
      )
    }

    // Validate items
    for (const item of items) {
      if (!item.itemName || !item.quantity || item.quantity < 1) {
        return NextResponse.json(
          { error: 'Each item must have a valid itemName and quantity >= 1' },
          { status: 400 }
        )
      }
    }

    // Get the next order number
    const lastOrder = await prisma.order.findFirst({
      orderBy: { orderNumber: 'desc' },
      select: { orderNumber: true }
    })

    const nextOrderNumber = (lastOrder?.orderNumber || 0) + 1

    const order = await prisma.order.create({
      data: {
        orderNumber: nextOrderNumber,
        customerName: customerName.trim(),
        specialNotes: specialNotes?.trim() || null,
        status: 'PENDING',
        items: {
          create: items.map((item: any) => ({
            itemName: item.itemName.trim(),
            quantity: parseInt(item.quantity),
          }))
        }
      },
      include: {
        items: true
      }
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
