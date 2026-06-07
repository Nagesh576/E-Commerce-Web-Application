import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import prisma from './utils/prisma';

export async function seedDatabase() {
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('admin123', salt);
  const userPassword = await bcrypt.hash('user123', salt);

  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@example.com',
      passwordHash: adminPassword,
      role: 'ADMIN'
    }
  });

  const customer = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      passwordHash: userPassword,
      role: 'USER'
    }
  });

  console.log('Seeded users: admin@example.com, john@example.com');

  const electronics = await prisma.category.create({
    data: { name: 'Electronics', slug: 'electronics', description: 'Gadgets, appliances, and accessories' }
  });

  const fashion = await prisma.category.create({
    data: { name: 'Fashion', slug: 'fashion', description: 'Clothing, footwear, and designer wear' }
  });

  const home = await prisma.category.create({
    data: { name: 'Home & Kitchen', slug: 'home-kitchen', description: 'Decor, cookware, and tools' }
  });

  console.log('Seeded categories.');

  const products = [
    {
      name: 'Premium Wireless Headphones',
      description: 'Experience studio-quality audio with advanced active noise cancellation (ANC), 40-hour battery life, and plush memory foam earcups for all-day comfort. Seamlessly connect to multiple devices via Bluetooth 5.2.',
      price: 199.99,
      stock: 15,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60',
      categoryId: electronics.id,
      rating: 4.8,
      numReviews: 2
    },
    {
      name: 'Minimalist Smart Watch',
      description: 'Stay connected and track your fitness with this sleek smartwatch. Features a high-resolution AMOLED display, 24/7 heart rate monitoring, sleep analysis, built-in GPS, and up to 10 days of battery life.',
      price: 149.99,
      stock: 25,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
      categoryId: electronics.id,
      rating: 4.5,
      numReviews: 1
    },
    {
      name: 'Mechanical Backlit Keyboard',
      description: 'Upgrade your typing and gaming experience. Equipped with tactile brown switches, full anti-ghosting, dynamic RGB backlighting with multiple profiles, and a premium brushed aluminum top frame.',
      price: 89.99,
      stock: 8,
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60',
      categoryId: electronics.id,
      rating: 4.2,
      numReviews: 0
    },
    {
      name: 'Classic Leather Jacket',
      description: 'Crafted from 100% genuine top-grain lambskin leather. This classic biker jacket features premium YKK zippers, a comfortable satin lining, multiple utility pockets, and a timeless design that only gets better with age.',
      price: 249.99,
      stock: 6,
      image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&auto=format&fit=crop&q=60',
      categoryId: fashion.id,
      rating: 4.7,
      numReviews: 1
    },
    {
      name: 'Premium Slim Fit Denim Shirt',
      description: 'A versatile wardrobe essential made from soft, breathable organic cotton denim. Features double breast pockets, snap-button closures, and a tailored slim-fit design suitable for casual or semi-formal wear.',
      price: 49.99,
      stock: 30,
      image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&auto=format&fit=crop&q=60',
      categoryId: fashion.id,
      rating: 4.0,
      numReviews: 0
    },
    {
      name: 'Ergonomic Running Shoes',
      description: 'Engineered for runners seeking peak performance. Features a lightweight, breathable mesh upper, responsive cloud-foam cushioning for high energy return, and a durable rubber outsole for superior grip.',
      price: 119.99,
      stock: 2,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60',
      categoryId: fashion.id,
      rating: 4.9,
      numReviews: 1
    },
    {
      name: 'Automatic Espresso Maker',
      description: 'Bring the cafe experience to your home. Features a powerful 15-bar Italian pump, adjustable milk frother wand for lattes and cappuccinos, electronic temperature control, and a removable 1.5L water tank.',
      price: 349.99,
      stock: 4,
      image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=500&auto=format&fit=crop&q=60',
      categoryId: home.id,
      rating: 4.6,
      numReviews: 1
    },
    {
      name: 'Handcrafted Ceramic Coffee Mug',
      description: 'Start your mornings with this beautiful, unique ceramic mug. Handcrafted by local artisans and finished with a reactive glaze that creates stunning, natural color variations. Holds up to 14oz. Dishwasher and microwave safe.',
      price: 18.99,
      stock: 50,
      image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&auto=format&fit=crop&q=60',
      categoryId: home.id,
      rating: 4.4,
      numReviews: 0
    }
  ];

  for (const p of products) {
    const createdProduct = await prisma.product.create({
      data: {
        name: p.name,
        description: p.description,
        price: p.price,
        stock: p.stock,
        image: p.image,
        categoryId: p.categoryId,
        rating: p.rating,
        numReviews: p.numReviews
      }
    });

    if (p.numReviews > 0) {
      if (p.name === 'Premium Wireless Headphones') {
        await prisma.review.create({
          data: {
            userId: customer.id,
            userName: customer.name,
            productId: createdProduct.id,
            rating: 5,
            comment: 'Absolutely amazing headphones! Noise cancellation is top tier, and battery life is unbelievable.'
          }
        });
        await prisma.review.create({
          data: {
            userId: admin.id,
            userName: admin.name,
            productId: createdProduct.id,
            rating: 4,
            comment: 'Very solid sound profile. Excellent mids and highs, bass is a bit neutral but clean.'
          }
        });
      } else if (p.name === 'Minimalist Smart Watch') {
        await prisma.review.create({
          data: {
            userId: customer.id,
            userName: customer.name,
            productId: createdProduct.id,
            rating: 5,
            comment: 'Love the minimalist design. Battery easily lasts a week, tracking is very accurate!'
          }
        });
      } else if (p.name === 'Classic Leather Jacket') {
        await prisma.review.create({
          data: {
            userId: customer.id,
            userName: customer.name,
            productId: createdProduct.id,
            rating: 5,
            comment: 'Excellent leather quality and fits perfectly. Smells amazing too!'
          }
        });
      } else if (p.name === 'Ergonomic Running Shoes') {
        await prisma.review.create({
          data: {
            userId: customer.id,
            userName: customer.name,
            productId: createdProduct.id,
            rating: 5,
            comment: 'Super comfortable for long runs. Feels like running on clouds.'
          }
        });
      } else if (p.name === 'Automatic Espresso Maker') {
        await prisma.review.create({
          data: {
            userId: customer.id,
            userName: customer.name,
            productId: createdProduct.id,
            rating: 4,
            comment: 'Makes great espresso with a thick crema. Taking one star off because milk frothing takes some practice.'
          }
        });
      }
    }
  }

  console.log('Seeded products and reviews.');
}

if (require.main === module) {
  seedDatabase()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
