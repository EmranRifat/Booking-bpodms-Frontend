
import { Post } from '../post/types';
import { Person } from "../person/types";


export enum DeliveryType {
  SELF = "SELF",
  PICKUP = "PICKUP",
}


export enum PaymentType {
  ONLINE = "ONLINE",
  COUNTER = "PICKUP",
}


export interface FetchCartResponseWrapper {
  status: string;
  message: string;
  data: Cart | null
}

export interface Cart {
  id: number;
  user_id: number;
  cartQuantity: number;
  items: CartItem[] | [];
  posts: Post[] | [];
  details: string;
  status_active: number;
  is_delete: number;
  created_at: string;
  updated_at: string
  deliveryType: DeliveryType;
  deliveryInstruction: string
}


export interface Delivery {
  id?: number;
  deliveryType: DeliveryType;
  deliveryInstruction: string;
  pickUpAddress: string;
  created_at?: string;
  updated_at?: string;
}

export interface DeliveryStoreResponse {
  id: number;
  deliveryType: DeliveryType;
  deliveryInstruction: string;
  pickUpAddress: string;
  created_at: string;
  updated_at: string;
}

interface CartItem {
  id: number;
  cart_item_id: number;
  order_id: number;
  post_id: number;
  quantity: number;
  status_active: boolean;
  is_delete: boolean;
  post: Post;
}

export interface CartStoreRequest {
  user_id: number;
  cartQuantity: number;
  cartDetail: string;
  status_active: number;
  is_delete: number;

}

export interface CartStoreResponse {
  id: number;
  user_id: number;
  cartQuantity: number;
  details: string;
  status_active: number;
  is_delete: number;
  created_at: string;
  updated_at: string
}

export interface CartStoreResponseWrapper {
  status: string;
  message: string;
  data: CartStoreResponse | null;
}

export interface CartItemStoreRequest {
  cart_id: number;
  post_id: number;
  quantity: string;
  status_active: number;
  is_delete: number;
}

export interface CartItemStoreResponse {
  id: number;
  cart_id: number;
  post_id: number;
  quantity: string;
  status_active: number;
  is_delete: number;
  created_at: string;
  updated_at: string
}
export interface CartItemStoreResponseWrapper {
  status: string;
  message: string;
  data: CartItemStoreResponse | null
}



