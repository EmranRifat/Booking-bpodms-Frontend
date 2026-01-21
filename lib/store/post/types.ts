import { Person } from "../person/types";

export interface Post {
  id: number;
  order_id?: number;
  step: string;
  weight: number;
  created_by: number;
  description: string;
  service_id: number;
  service_item_id: number;
  service_cost: number;
  service_name: string;
  service_bn_name: string;
  additional_service_cost: number;
  total_cost: number;
  zone: string;
  country: string;
  zone_id: number;
  country_id: number;
  weight_upper: number;
  weight_lower: number;
  barcode: string;
  status: PostStatus;
  type: PostType;
  sender: Person;
  recipient: Person;
  additional_service_items: AdditionalServiceItem[];
  created_at: string;
  updated_at: string;
}

export enum PostStatus {
  DRAFT = "DRAFT",
  ACTIVE = "ACTIVE",
  PENDING = "PENDING",
  PAID = "PAID",
  HOLD = "HOLD",
  ONGOING = "ONGOING",
  DELIVERED = "DELIVERED",
}
export enum PostType {
  DOMESTIC = "DOMESTIC",
  INTERNATIONAL = "INTERNATIONAL"
}


export interface PostStoreRequest {
  step: string;
  weight: number;
  type: PostType;
  service_id: number;
  service_cost: number;
  additional_service_cost: number;
  total_cost: number;
  weight_upper: number;
  weight_lower: number;
  description: string;
  service_name: string;
  service_item_id: number;
  service_bn_name: string;
  zone: string;
  zone_id: number;
  country: string;
  country_id: number
}

export interface PostUpdateRequest {
  id: number;
  step: string;
  weight: number;
  type: PostType;
  service_id: number;
  service_cost: number;
  total_cost: number;
  additional_service_cost: number;
  weight_upper: number;
  weight_lower: number;
  description: string;
  service_name: string;
  service_item_id: number;
  service_bn_name: string;
  zone: string;
  zone_id: number;
  country: string;
  country_id: number
}

export interface PostStoreResponse {
  id: number;
  type: PostType;
  step: string;
  created_by: number;
  weight: number;
  service_name: string;
  service_bn_name: string;
  service_id: number;
  service_item_id: number;
  zone: string;
  country: string;
  zone_id: number;
  country_id: number;
  service_cost: number;
  additional_service_cost: number;
  total_cost: number;
  sender: Person | null;
  recipient: Person | null;
  additional_services: any;
  weight_upper: number;
  weight_lower: number;
  status_active: number;
  is_delete: number;
  description: string;
  barcode: string;
  created_at: string;
  updated_at: string;
  additional_service_items: AdditionalServiceItem[]
}

export interface BarCodeRequest {
  post_id: number;
  barcode_type: string
}
export interface BarCodeResponse {
  message: string;
  data: string
}

export interface BarCodeResponseWrapper {
  status: string;
  message: string;
  data: BarCodeResponse | null
}


export interface PostStoreResponseWrapper {
  status: string;
  message: string;
  data: Post | null
}

export interface FetchPostResponseWrapper {
  status: string;
  message: string;
  data: Post | null
}



export interface AdditionalServiceItemStoreRequest {
  id?: number;
  post_id: number;
  additional_service_id: number;
  cost: number;
  value: string;
  selectable: number;
  selected: number;
}

export interface AdditionalServiceItemStoreResponse {
  id: number;
  post_id: number;
  additional_service_id: number;
  cost: number;
  value: number;
  selectable: number;
  selected: number;
  created_at: string;
  updated_at: string;
}

export interface AdditionalServiceItem {
  id: number;
  post_id: number;
  additional_service_id: number;
  status_active: number;
  is_delete: number;
  cost: string;
  value: string;
  created_at: string;
  updated_at: string;
  name: string;
  selected: boolean;
  selectable: boolean;
}







export const post_type_to_number = (post_type: PostType): number => {
  switch (post_type) {
    case PostType["DOMESTIC"]: {
      return 1
    }
    case PostType["INTERNATIONAL"]: {
      return 2
    }

    default: {
      return 1
    }
  }
}

export const number_to_post_type = (post_type_number: number): PostType => {
  // console.log("post_type_number", post_type_number)
  // console.log("post_type_number type", typeof (post_type_number))
  switch (post_type_number) {
    case 1: {
      return PostType["DOMESTIC"]
    }
    case 2: {
      return PostType["INTERNATIONAL"]
    }

    default: {
      return PostType["DOMESTIC"]
    }
  }
}