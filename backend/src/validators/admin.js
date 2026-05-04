const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

const categorySchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(1, 'Category name is required').max(50, 'Category name cannot exceed 50 characters'),
      description: z.string().trim().max(200, 'Description cannot exceed 200 characters').optional(),
      sortOrder: z.coerce.number().int().min(0, 'Sort order must be a non-negative integer').optional(),
    })
    .strip(),
});

const foodItemSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(1, 'Food item name is required').max(100, 'Name cannot exceed 100 characters'),
      description: z.string().trim().min(1, 'Description is required').max(500, 'Description cannot be more than 500 characters'),
      basePrice: z.coerce.number().min(0, 'Base price must be a positive number'),
      category: objectId,
      prepTime: z.coerce.number().int().min(0).max(120).optional(),
      isVegetarian: z.boolean().optional(),
      isSpicy: z.boolean().optional(),
      isAvailable: z.boolean().optional(),
      isDeal: z.boolean().optional(),
      isNewArrival: z.boolean().optional(),
    })
    .passthrough(),
});

const orderStatusSchema = z.object({
  body: z
    .object({
      status: z.enum(['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled']),
    })
    .strip(),
});

module.exports = {
  categorySchema,
  foodItemSchema,
  orderStatusSchema,
};
