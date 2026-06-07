import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// Generate url-friendly slug
const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/\-\-+/g, '-'); // Replace multiple - with single -
};

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true }
        }
      }
    });
    return res.json(categories);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  const { name, description } = req.body;

  try {
    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    const slug = slugify(name);
    const categoryExists = await prisma.category.findFirst({
      where: {
        OR: [{ name }, { slug }]
      }
    });

    if (categoryExists) {
      return res.status(400).json({ message: 'Category name or slug already exists' });
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description
      }
    });

    return res.status(201).json(category);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, description } = req.body;

  try {
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const dataToUpdate: any = { description };
    if (name) {
      const slug = slugify(name);
      const categoryExists = await prisma.category.findFirst({
        where: {
          OR: [{ name }, { slug }],
          NOT: { id }
        }
      });

      if (categoryExists) {
        return res.status(400).json({ message: 'Category name or slug already exists' });
      }

      dataToUpdate.name = name;
      dataToUpdate.slug = slug;
    }

    const updatedCategory = await prisma.category.update({
      where: { id },
      data: dataToUpdate
    });

    return res.json(updatedCategory);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    await prisma.category.delete({ where: { id } });
    return res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};
