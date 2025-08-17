import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { startOfDay, endOfDay, format, subDays } from 'date-fns'

export async function GET() {
  try {
    const today = new Date()
    const todayStart = startOfDay(today)
    const todayEnd = endOfDay(today)

    // Today's stats
    const [
      totalOrdersToday,
      totalItemsToday,
      pendingOrdersToday,
      completedOrdersToday,
      recentOrders
    ] = await Promise.all([
      prisma.order.count({
        where: {
          createdAt: {
            gte: todayStart,
            lte: todayEnd,
          },
        },
      }),
      prisma.orderItem.aggregate({
        where: {
          order: {
            createdAt: {
              gte: todayStart,
              lte: todayEnd,
            },
          },
        },
        _sum: {
          quantity: true,
        },
      }),
      prisma.order.count({
        where: {
          createdAt: {
            gte: todayStart,
            lte: todayEnd,
          },
          status: 'PENDING',
        },
      }),
      prisma.order.count({
        where: {
          createdAt: {
            gte: todayStart,
            lte: todayEnd,
          },
          status: 'COMPLETED',
        },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          items: true,
        },
      })
    ])

    // Orders by hour for today (peak time analysis)
    const ordersByHour = await prisma.$queryRaw<{ hour: number; count: number }[]>`
      SELECT 
        CAST(strftime('%H', createdAt) AS INTEGER) as hour,
        COUNT(*) as count
      FROM orders 
      WHERE DATE(createdAt) = DATE('now', 'localtime')
      GROUP BY hour
      ORDER BY hour
    `

    // Last 7 days data for trend
    const last7Days = []
    for (let i = 6; i >= 0; i--) {
      const date = subDays(today, i)
      const dayStart = startOfDay(date)
      const dayEnd = endOfDay(date)
      
      const [ordersCount, itemsSum] = await Promise.all([
        prisma.order.count({
          where: {
            createdAt: {
              gte: dayStart,
              lte: dayEnd,
            },
          },
        }),
        prisma.orderItem.aggregate({
          where: {
            order: {
              createdAt: {
                gte: dayStart,
                lte: dayEnd,
              },
            },
          },
          _sum: {
            quantity: true,
          },
        })
      ])

      last7Days.push({
        date: format(date, 'MMM dd'),
        orders: ordersCount,
        items: itemsSum._sum.quantity || 0,
      })
    }

    // Peak hour calculation
    const peakHourData = ordersByHour.reduce(
      (max, current) => (current.count > max.count ? current : max),
      { hour: 0, count: 0 }
    )

    const peakHour = peakHourData.count > 0 
      ? `${peakHourData.hour}:00 - ${peakHourData.hour + 1}:00`
      : 'No orders today'

    return NextResponse.json({
      today: {
        totalOrders: totalOrdersToday,
        totalItems: totalItemsToday._sum.quantity || 0,
        pendingOrders: pendingOrdersToday,
        completedOrders: completedOrdersToday,
        peakHour,
      },
      ordersByHour,
      last7Days,
      recentOrders,
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
