import { Order, PaginationData, PaymentStatus } from "./types";


export const initialOrderState: Order = {
  id: 0,
  user_id: 0,
  delivery_id: 0,
  pickup_id: 0,
  cart_id: 0,
  tracking_number: '',
  items: [],
  posts: [],
  challan: '',
  order_id: 0,
  order_number: 0,
  payment: {
    amount: "0",
    created_at: '',
    id: 0,
    is_delete: 0,
    order_id: 0,
    status_active: PaymentStatus["PENDING"],
    trnx_id: '',
    updated_at: '',
    user_id: 0
  },
  challan_status: '',
  payment_status: '',
}

export interface orderData {
  id: number;
  user_id: string;
  delivery_id: string;
  pickup_id: string;
  cart_id: string;
  cartQuantity: string;
  cartDetail: string;
  status_active: string;
  is_delete: string;
  items: string;
}

export const initialPaginationState: PaginationData = {
  first_page_url: "",
  last_page_url: "",
  next_page_url: "",
  prev_page_url: "",
  current_page: 1,
  total: 0,
  per_page: 5
}



