import { z } from 'zod';
export const stockStatusSchema = z.enum(['in_stock', 'limited', 'out_of_stock']);
export const productInputSchema = z.object({
    name: z.string().min(1, 'الاسم مطلوب'),
    price: z.coerce.number().min(0, 'السعر غير صحيح'),
    description: z.string().default(''),
    cpu: z.string().default(''),
    gpu: z.string().default(''),
    ram: z.string().default(''),
    storage: z.string().default(''),
    screen: z.string().trim().optional(),
    photos: z.array(z.string().url()).default([]),
    stockStatus: stockStatusSchema.default('in_stock'),
    quantity: z.coerce.number().min(0).optional(),
    discountBadge: z.string().optional().or(z.literal('')),
    badge: z.string().nullable().optional(),
    homeSection: z
        .enum([
        'best_sellers',
        'special_offers',
        'laptops',
        'bags',
        'mice',
        'ram',
        'storage',
        'batteries',
        'chargers',
        'monitors',
    ])
        .nullable()
        .optional(),
    specs: z
        .object({
        cpu: z.string().optional(),
        ram: z.string().optional(),
        storage: z.string().optional(),
        screen: z.string().optional(),
        gpu: z.string().optional(),
    })
        .optional(),
    visible: z.boolean().default(true),
});
export const specTypeSchema = z.enum(['cpu', 'gpu', 'ram', 'storage']);
export const specOptionInputSchema = z.object({
    type: specTypeSchema,
    value: z.string().min(1, 'القيمة مطلوبة'),
});
export const orderStatusSchema = z.enum([
    'pending',
    'confirmed',
    'declined',
    'shipped',
    'completed',
]);
export const paymentMethodSchema = z.enum(['vodafone_cash', 'instapay']);
export const paymentStatusSchema = z.enum(['pending_verification', 'confirmed', 'rejected']);
export const selectedAddonSchema = z.object({
    addonId: z.string().min(1),
    name: z.string().min(1).optional(),
    price: z.coerce.number().min(0).optional(),
    qty: z.coerce.number().min(1).default(1),
});
export const orderItemSchema = z.object({
    productId: z.string().min(1),
    itemType: z.enum(['laptop', 'accessory']).default('laptop'),
    name: z.string().min(1),
    price: z.coerce.number().min(0),
    priceAtOrder: z.coerce.number().min(0).optional(),
    qty: z.coerce.number().min(1),
    selectedAddons: z.array(selectedAddonSchema).default([]),
});
export const orderInputSchema = z.object({
    customerName: z.string().min(1, 'الاسم مطلوب'),
    phone: z.string().regex(/^01[0-9]{9}$/, 'رقم الهاتف غير صحيح'),
    email: z.string().email('البريد الإلكتروني غير صحيح'),
    address: z.string().default(''),
    governorate: z.string().default(''),
    deliveryMethod: z.enum(['shipping', 'pickup']),
    depositPhotoUrl: z.string().url().optional(),
    items: z.array(orderItemSchema).min(1, 'السلة فارغة'),
    paymentMethod: paymentMethodSchema,
    isCashOnDelivery: z.boolean().default(false),
});
export const addonCategorySchema = z.enum(['ram', 'storage', 'accessory', 'other']);
export const addonInputSchema = z.object({
    name: z.string().min(1, 'الاسم مطلوب'),
    price: z.coerce.number().min(0, 'السعر غير صحيح'),
    description: z.string().default(''),
    category: addonCategorySchema.default('other'),
    compatibleWith: z.array(z.string()).default([]),
    photos: z.array(z.string().url()).default([]),
    stockStatus: stockStatusSchema.default('in_stock'),
    quantity: z.coerce.number().min(0).optional(),
    visible: z.boolean().default(true),
});
export const accessoryHomeSectionSchema = z.enum([
    'bags',
    'mice',
    'ram',
    'storage',
    'batteries',
    'chargers',
    'monitors',
    'keyboards',
    'cables',
]);
export const accessoryInputSchema = z.object({
    name: z.string().min(1, 'الاسم مطلوب'),
    price: z.coerce.number().min(0, 'السعر غير صحيح'),
    description: z.string().default(''),
    category: z.string().default('other'),
    homeSection: accessoryHomeSectionSchema.nullable().optional(),
    photos: z.array(z.string().url()).default([]),
    visible: z.boolean().default(true),
});
// For PATCH: every field optional with NO defaults, so a partial update only
// touches the fields that were actually sent (zod 4's .partial() would
// re-apply defaults like visible=true / category='other').
export const accessoryPatchSchema = z.object({
    name: z.string().min(1, 'الاسم مطلوب').optional(),
    price: z.coerce.number().min(0, 'السعر غير صحيح').optional(),
    description: z.string().optional(),
    category: z.string().optional(),
    homeSection: accessoryHomeSectionSchema.nullable().optional(),
    photos: z.array(z.string().url()).optional(),
    visible: z.boolean().optional(),
});
export const shippingRatePatchSchema = z.object({
    cost: z.coerce.number().min(0).optional(),
    estimatedDays: z.coerce.number().min(1).optional(),
    active: z.boolean().optional(),
});
export const inventoryAdjustSchema = z.object({
    itemType: z.enum(['laptop', 'addon']),
    itemId: z.string().min(1),
    quantity: z.coerce.number().min(0),
    reason: z.string().min(1, 'سبب التعديل مطلوب'),
    stockStatus: stockStatusSchema.optional(),
});
