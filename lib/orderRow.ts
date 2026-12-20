import type { OrderLineItemInput, OrderSnapshot } from './orderSnapshot';

/**
 * A row of the `orders` table, as read by payment reconciliation and access
 * delivery. Only the columns this code reads are listed; rows come from
 * untyped Supabase selects, so every field is optional and loosely typed to
 * match what is actually stored (numbers can arrive as strings).
 */
export type OrderRow = {
  id?: string;
  orderid: string;
  courseid?: string | null;
  coursename?: string | null;
  useremail?: string | null;
  user_id?: string | null;
  status?: string | null;
  amount?: number | string | null;
  discountamount?: number | string | null;
  discountcode?: string | null;
  paymentmethod?: string | null;
  enrolled?: boolean | null;
  enrollmentid?: string | null;
  custom_data?: OrderCustomData | null;
};

/** A cart line stored in custom_data.cartItems at checkout time. */
export type OrderCartItem = Omit<OrderLineItemInput, 'price'> & {
  price?: number;
  listPrice?: number;
  paidPrice?: number;
};

/** orders.custom_data: free-form JSON written by checkout and the callbacks. */
export type OrderCustomData = {
  itemType?: string;
  /** Checked with typeof before use; written by more than one flow. */
  userId?: unknown;
  siteApplicationId?: unknown;
  userName?: string;
  locale?: string;
  cartMode?: boolean;
  cartItems?: OrderCartItem[];
  tierId?: string;
  membershipPlan?: { nameTr?: string; [key: string]: unknown } | null;
  orderSnapshot?: Partial<OrderSnapshot> | null;
  totalDiscount?: number | string;
  discountCodes?: string;
  emailSentAt?: string;
  iyzicoCheckoutToken?: string;
  iyzico_paymentId?: string;
  iyzico_authCode?: string;
  [key: string]: unknown;
};
