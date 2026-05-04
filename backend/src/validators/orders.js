const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

const orderItemSchema = z
  .object({
    foodItem: objectId.optional(),
    deal: objectId.optional(),
    quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1'),
    unitPrice: z.coerce.number().positive().optional(),
    instructions: z.string().max(500).optional(),
  })
  .passthrough()
  .refine((data) => Boolean(data.foodItem) !== Boolean(data.deal), {
    message: 'Each item must include exactly one of foodItem or deal',
    path: ['foodItem'],
  });

const createOrderSchema = z.object({
  body: z
    .object({
      items: z.array(orderItemSchema).min(1, 'Order must contain at least one item'),
      paymentMethod: z.enum(['cod', 'card', 'online']),
      deliveryAddress: z.object({
        street: z.string().min(1, 'Street address is required'),
        city: z.string().min(1, 'City is required'),
        state: z.string().min(1, 'State is required'),
        zipCode: z.string().min(1, 'ZIP code is required'),
      }),
      notes: z.string().max(1000).optional(),
    })
    .passthrough(),
});

const cancelOrderSchema = z.object({
  body: z
    .object({
      cancellationReason: z.string().max(500).optional(),
    })
    .strip(),
});

module.exports = {
  createOrderSchema,
  cancelOrderSchema,
};
