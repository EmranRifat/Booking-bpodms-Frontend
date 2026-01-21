import { stat } from 'fs';
import { Envelope } from "../envelope/types";
import { Person } from "../person/types";
import { Post } from "../post/types";
import { WeightUnit } from "../service/types";
import { TableQueryParams } from '../common/types';


export interface FetchOrderResponseWrapper {
  status: string;
  message: string;
  data: Order | null
}


export interface FetchOrdersResponseWrapper {
  status: string;
  message: string;
  data: Order[] | [];
  pagination: PaginationData | null;
}


export interface FetchAdminOrdersResponseWrapper {
  status: string;
  message: string;
  data: AdminOrdersTableData[] | [];
  pagination: PaginationData | null;
}



export enum DeliveryType {
  SELF = "SELF",
  PICKUP = "PICKUP",
}


export enum PaymentType {
  ONLINE = "ONLINE",
  COUNTER = "COUNTER",
}


export enum ChallanStatusType {
  PENDING = "PENDING",
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
  ALL = "ALL",
}

export enum PaymentStatusType {
  PENDING = "PENDING", // 1
  INITIATED = "INITIATED", // 2
  SUCCESS = "SUCCESS", // 3
  FAILED = "FAILED", // 4
  ALL = "ALL", // 5
}


export interface PaginationData {
  first_page_url: string;
  last_page_url: string;
  next_page_url: string;
  prev_page_url: string;
  current_page: number;
  total: number;
  per_page: number;
}

export interface Payment {
  id: number;
  user_id: number;
  order_id: number;
  trnx_id: string;
  amount: string;
  is_delete: number;
  status_active: PaymentStatus;
  created_at: string;
  updated_at: string;



}



export interface DeliveryStoreRequest {
  deliveryType: DeliveryType;
  deliveryInstruction: string;
}

export interface DeliveryStoreResponseWrapper {
  status: string;
  message: string;
  data: Delivery | null
}
export interface OrderItemStoreRequest {
  cart_item_id: number;
  order_id: number;
  post_id: number;
  quantity: string;
}


export interface Delivery {
  id: number;
  deliveryType: DeliveryType;
  deliveryInstruction: string;
  pickUpAddress: string;
  created_at?: string;
  updated_at?: string;
}

export enum PaymentStatus {
  PENDING = "PENDING",
  PAID = "PAID",
  HOLD = "HOLD",
  ONGOING = "ONGOING",
  DELIVERED = "DELIVERED",
}

export interface PaymentTableColumn {
  uid: string;
  name: string;
  label: string;
  sortable: boolean;
}


export interface PaymentStatusOption {
  uid: string;
  name: PaymentStatus;
  label: string;
}


export interface Position {
  left: number;
  top: number;
}

export interface PositionData {
  recipient: Position;
  sender: Position;
  barcode: Position;
}


export interface AdminOrderListResponse {
  status: string;
  message: string;
  data: AdminOrderTableData[] | null
}


export interface Order {
  id: number;
  user_id: number;
  order_id: number;
  order_number: number;
  delivery_id: number;
  pickup_id: number;
  tracking_number: string;
  payment_status?: string;
  challan_status?: string;
  cart_id: number;
  items: OrderItem[];
  challan: string;
  posts?: Post[];
  payment: Payment
}

export interface FetchClientOrdersResponseWrapper {
  status: string;
  message: string;
  data: OrderTableData[] | [];
  pagination: PaginationData | null;
}

export interface FetchClientCartsResponseWrapper {
  status: string;
  message: string;
  data: CartTableData[] | [];
  pagination: PaginationData | null;
}

export interface OrderTableData {
  order_id: number;
  order_item_id: number;
  weight: number;
  weight_unit: WeightUnit;
  tracking_number: string;
  recipient: string;
  address: string;
  service: string;
  service_key: string;
  weight_lower: number;
  weight_upper: number;
  cost: number;
  payment: string;
  echallan: string;
}
export interface CartTableData {
  post_id: number;
  recipient_id: number;
  sender_id: number;
  cart_id: number;
  cart_item_id: number;
  weight: number;
  weight_unit: WeightUnit;
  tracking_number: string;
  recipient: string;
  address: string;
  service: string;
  service_key: string;
  weight_lower: number;
  weight_upper: number;
  cost: number;
  active: boolean;
  rowColorDark: string;
  rowColorLight: string;
  actions?: string;
}

// export interface AdminOrdersTableData {
//   order_id: string;
//   recipient: string;
//   weight: string;
//   service_name: string;
//   updated_at: string;
//   service_cost: string;
//   barcode: string;
//   created_at: string;
//   cost: string;
//   status: number;
//   payment_status: PaymentStatusType;
//   challan_status: ChallanStatusType;
// }

export interface OrderQueryParams extends TableQueryParams {
  service_cost: string;
  weight: string;
  form_date: string;
  to_date: string;
  recipient: string;
  order_id: string;
  service_name: string;
  payment_status: string;
  challan_status: string;
  search: string;
  tracking_number: string;
  barcode: string;
  status: string;
  asc: string;
  desc: string;
}
export interface OrderQueryParamss {
  recipient: string;
  order_id: string;
  weight: string;
  service_name: string;
  search?: string;
  payment_status?: string;
  challan_status?: string;
  service_cost: number;
  status: string;
  barcode: string;
  tracking_number: string;
  form_date: string;
  to_date: string;
  page: number;
  per_page: number;
  asc: string
  desc: string
}

export interface AdminOrderTableData {
  order_id: string;
  recipient: string;
  weight: string;
  service_name: string;
  updated_at: string;
  service_cost: string;
  barcode: string;
  created_at: string;
  cost: string;
}

export interface AdminOrdersTableData {
  id:string
  order_id: string;
  recipient: string;
  weight: string;
  service_name: string;
  service_cost: string;
  barcode: string;
  created_at: string;
  status: number;
  tracking_number: string;
  payment_status: PaymentStatusType;
  challan_status: ChallanStatusType;
}


export interface OrderItem {
  id: number;
  cart_item_id: number;
  tracking_number: string;
  order_id: number;
  post_id: number;
  quantity: number;
  status_active: number;
  is_delete: number;
  post: Post;
  envelope: Envelope;
  is_printed: number;
}


// -----------------------------------------------Request and response tyes------------------------------------------------- //
export interface PGRequest {
  cart_id: number;
  delivery_id: number;
  pickup_id?: number;
}

export interface PGResponse {
  url: string;
}

export interface PGResponseWrapper {
  status: string;
  message: string;
  data: PGResponse | null
}

export interface OrderStoreResponseWrapper {
  status: string;
  message: string;
  data: Order | null
}


export interface OrderStoreRequest {
  delivery_id: string;
  cart_id: string;
}


export interface OrderPaymentObject {
  order: Order;
  payment: Payment;
}


export interface OrderItemStoreResponse {
  id: number;
  cart_item_id: number;
  order_id: number;
  post_id: number;
  quantity: string;
}

export interface OrderItemStoreResponseWrapper {
  status: string;
  message: string;
  data: OrderItemStoreResponse | null
}


export const delivery_type_to_number = (delivery_type: DeliveryType): number => {
  switch (delivery_type) {
    case DeliveryType["SELF"]: {
      return 1
    }
    case DeliveryType["PICKUP"]: {
      return 2
    }

    default: {
      return 0
    }
  }
}
export const number_to_delivery_type = (delivery_number: number): DeliveryType => {
  switch (delivery_number) {
    case 1: {
      return DeliveryType["SELF"]
    }
    case 2: {
      return DeliveryType["PICKUP"]
    }
    default: {
      return DeliveryType["SELF"]
    }
  }
}