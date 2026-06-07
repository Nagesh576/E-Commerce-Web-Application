import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getProducts = async (req: Request, res: Response) => {
  const pageSize = Number(req.query.pageSize) || 8;
  const page = Number(req.query.page) || 1;
  const keyword = req.query.keyword ? String(req.query.keyword) : undefined;
  const categoryId = req.query.category ? String(req.query.category) : undefined;
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
  const rating = req.query.rating ? Number(req.query.rating) : undefined;
  const sortBy = req.query.sortBy ? String(req.query.sortBy) : undefined; // "price_asc", "price_desc", "rating_desc", "newest"

  try {
    const whereClause: any = {};

    if (keyword) {
      whereClause.OR = [
        { name: { contains: keyword } },
        { description: { contains: keyword } }
      ];
    }

    if (categoryId) {
      whereClause.categoryId = categoryId;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      whereClause.price = {};
      if (minPrice !== undefined) whereClause.price.gte = minPrice;
      if (maxPrice !== undefined) whereClause.price.lte = maxPrice;
    }

    if (rating !== undefined) {
      whereClause.rating = { gte: rating };
    }

    let orderByClause: any = { createdAt: 'desc' }; // default newest
    if (sortBy === 'price_asc') {
      orderByClause = { price: 'asc' };
    } else if (sortBy === 'price_desc') {
      orderByClause = { price: 'desc' };
    } else if (sortBy === 'rating_desc') {
      orderByClause = { rating: 'desc' };
    }

    const count = await prisma.product.count({ where: whereClause });
    const products = await prisma.product.findMany({
      where: whereClause,
      take: pageSize,
      skip: pageSize * (page - 1),
      orderBy: orderByClause,
      include: {
        category: {
          select: { name: true, slug: true }
        }
      }
    });

    return res.json({
      products,
      page,
      pages: Math.ceil(count / pageSize),
      total: count
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        reviews: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (product) {
      return res.json(product);
    } else {
      return res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  const { name, description, price, stock, image, categoryId } = req.body;

  try {
    if (!name || !description || price === undefined || stock === undefined || !image || !categoryId) {
      return res.status(400).json({ message: 'Please enter all fields' });
    }

    const categoryExists = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!categoryExists) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        image,
        categoryId
      }
    });

    return res.status(201).json(product);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, description, price, stock, image, categoryId } = req.body;

  try {
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (categoryId) {
      const categoryExists = await prisma.category.findUnique({ where: { id: categoryId } });
      if (!categoryExists) {
        return res.status(400).json({ message: 'Invalid category ID' });
      }
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        name: name !== undefined ? name : product.name,
        description: description !== undefined ? description : product.description,
        price: price !== undefined ? parseFloat(price) : product.price,
        stock: stock !== undefined ? parseInt(stock) : product.stock,
        image: image !== undefined ? image : product.image,
        categoryId: categoryId !== undefined ? categoryId : product.categoryId
      }
    });

    return res.json(updatedProduct);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await prisma.product.delete({ where: { id } });
    return res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const createProductReview = async (req: AuthRequest, res: Response) => {
  const { rating, comment } = req.body;
  const { id: productId } = req.params;

  try {
    if (rating === undefined || !comment) {
      return res.status(400).json({ message: 'Please provide a rating and comment' });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { reviews: true }
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const alreadyReviewed = product.reviews.find(
      (r) => r.userId === req.user?.id
    );

    if (alreadyReviewed) {
      return res.status(400).json({ message: 'Product already reviewed by this user' });
    }

    const review = await prisma.review.create({
      data: {
        userId: req.user!.id,
        userName: req.user!.name,
        productId,
        rating: parseInt(rating),
        comment
      }
    });

    const updatedReviews = [...product.reviews, review];
    const numReviews = updatedReviews.length;
    const avgRating =
      updatedReviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;

    await prisma.product.update({
      where: { id: productId },
      data: {
        rating: avgRating,
        numReviews
      }
    });

    return res.status(201).json({ message: 'Review added successfully', review });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getRelatedProducts = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const related = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        NOT: { id }
      },
      take: 4,
      orderBy: { rating: 'desc' }
    });

    return res.json(related);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};
