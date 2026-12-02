import { z } from 'zod';
import { MAX_QUANTITY_PER_LINE } from './cart';
import { SITE_LOCALES } from './locales';
import { HEARD_FROM } from './marketing';

/** Langue de la page d'où vient la demande : e-mails et liens envoyés au client dans cette langue. */
const localeSchema = z.enum(SITE_LOCALES).optional();

const required = (max: number) => z.string().trim().min(1, 'Champ obligatoire').max(max, `${max} caractères maximum`);
const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(''));

export const emailSchema = z.string().trim().toLowerCase().email('Adresse e-mail invalide').max(254);

export const passwordSchema = z
  .string()
  .min(10, '10 caractères minimum')
  .max(128, '128 caractères maximum')
  .regex(/[a-z]/i, 'Au moins une lettre')
  .regex(/\d/, 'Au moins un chiffre');

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ().-]{6,20}$/, 'Numéro de téléphone invalide');

export const addressSchema = z.object({
  firstName: required(60),
  lastName: required(60),
  company: optionalText(100),
  line1: required(120),
  line2: optionalText(120),
  postalCode: z.string().trim().regex(/^[A-Za-z0-9 -]{2,10}$/, 'Code postal invalide'),
  city: required(80),
  region: optionalText(80),
  countryCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/, 'Pays invalide')
    .transform((v) => v.toUpperCase()),
  phone: phoneSchema,
});
export type AddressInput = z.infer<typeof addressSchema>;

export const checkoutSchema = z.object({
  email: emailSchema,
  shippingAddress: addressSchema,
  shippingRateId: z.string().min(1, 'Choisissez un mode de livraison').max(64),
  paymentMethod: z.enum(['BANK_TRANSFER', 'CARD']),
  customerNote: optionalText(500),
  /** Réponse facultative « Comment nous avez-vous connus ? » (suivi des publicités sans cookie). */
  heardFrom: z.enum(HEARD_FROM).optional(),
  acceptTerms: z.literal(true, { error: 'Vous devez accepter les conditions de vente' }),
  locale: localeSchema,
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const cartItemSchema = z.object({
  variantId: z.string().min(1).max(64),
  quantity: z.coerce.number().int().min(1).max(MAX_QUANTITY_PER_LINE),
});

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  firstName: required(60),
  lastName: required(60),
  locale: localeSchema,
});
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1).max(128) });
export const resetRequestSchema = z.object({ email: emailSchema, locale: localeSchema });
export const resetConfirmSchema = z.object({ token: z.string().min(20).max(200), password: passwordSchema });
export const profileSchema = z.object({ firstName: required(60), lastName: required(60), phone: phoneSchema.optional().or(z.literal('')) });

export const SORT_OPTIONS = ['featured', 'price_asc', 'price_desc', 'newest', 'name'] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

/** Rayons Hommes, Femmes, Enfants : un article mixte (adulte) apparaît chez les hommes et chez les femmes. */
export const AUDIENCES = ['hommes', 'femmes', 'enfants'] as const;
export type AudienceSlug = (typeof AUDIENCES)[number];
export const AUDIENCE_GROUPS: Record<AudienceSlug, ('MEN' | 'WOMEN' | 'KIDS' | 'UNISEX')[]> = {
  hommes: ['MEN', 'UNISEX'],
  femmes: ['WOMEN', 'UNISEX'],
  enfants: ['KIDS'],
};

export const productQuerySchema = z.object({
  audience: z.enum(AUDIENCES).optional(),
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(80).optional(),
  sport: z.enum(['SKI', 'HOCKEY']).optional(),
  size: z.string().trim().max(40).optional(),
  brand: z.string().trim().max(60).optional(),
  condition: z.enum(['NEW', 'USED']).optional(),
  inStock: z.enum(['true', 'false']).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  sort: z.enum(SORT_OPTIONS).default('featured'),
  page: z.coerce.number().int().min(1).max(500).default(1),
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
});
export type ProductQuery = z.infer<typeof productQuerySchema>;
