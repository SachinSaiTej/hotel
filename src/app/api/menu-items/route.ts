import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { seedMenuItems } from '@/lib/seed-menu'

export async function GET() {
  try {
    // Check if menu items exist, if not seed them
    const count = await prisma.menuItem.count()
    if (count === 0) {
      await seedMenuItems()
    }
    
    const menuItems = await prisma.menuItem.findMany({
      where: { isActive: true },
      orderBy: [
        { category: 'asc' },
        { name: 'asc' }
      ]
    })

    return NextResponse.json(menuItems)
  } catch (error) {
    console.error('Error fetching menu items:', error)
    return NextResponse.json(
      { error: 'Failed to fetch menu items' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { name, category } = await request.json()

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }

    const menuItem = await prisma.menuItem.create({
      data: {
        name: name.trim(),
        category: category?.trim() || null,
      },
    })

    return NextResponse.json(menuItem, { status: 201 })
  } catch (error) {
    console.error('Error creating menu item:', error)
    return NextResponse.json(
      { error: 'Failed to create menu item' },
      { status: 500 }
    )
  }
}
