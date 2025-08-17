import { prisma } from './prisma'

const menuItems = [
  { name: 'Idly', category: 'South Indian' },
  { name: 'Vada', category: 'South Indian' },
  { name: 'Poori', category: 'North Indian' },
  { name: 'Pongal', category: 'South Indian' },
  { name: 'Upma', category: 'South Indian' },
  { name: 'Plain Dosa', category: 'South Indian' },
  { name: 'Masala Dosa', category: 'South Indian' },
  { name: 'Rava Dosa', category: 'South Indian' },
  { name: 'Uttapam', category: 'South Indian' },
  { name: 'Chapati', category: 'North Indian' },
  { name: 'Paratha', category: 'North Indian' },
  { name: 'Curd Rice', category: 'South Indian' },
  { name: 'Sambar Rice', category: 'South Indian' },
  { name: 'Lemon Rice', category: 'South Indian' },
  { name: 'Tamarind Rice', category: 'South Indian' },
]

export async function seedMenuItems() {
  try {
    // Clear existing menu items
    await prisma.menuItem.deleteMany()
    
    // Add new menu items
    await prisma.menuItem.createMany({
      data: menuItems,
    })
    
    console.log(`Seeded ${menuItems.length} menu items`)
  } catch (error) {
    console.error('Error seeding menu items:', error)
    throw error
  }
}
