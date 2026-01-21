import { ChallanStatusType, Order, PaymentStatusType } from "../order/types";
import { Post } from "../post/types";
import { User } from "../user/types";



export interface AdminState {
  error: string | null;
  loading: boolean;
  sidebar: boolean;
  sidebar_floating: boolean;
  user: User;
  users: User[];
  posts: Post[];
  orders: Order[];
  token: string;
  authenticated: boolean;
}






export const challan_type_to_number = (challan_type: ChallanStatusType): number => {
  switch (challan_type) {
    case ChallanStatusType["PENDING"]: {
      return 1
    }
    case ChallanStatusType["SUCCESS"]: {
      return 2
    }
    case ChallanStatusType["FAILED"]: {
      return 3
    }
    case ChallanStatusType["ALL"]: {
      return 4
    }

    default: {
      return 4
    }
  }
}


export const number_to_challan_type = (challan_type_number: number): ChallanStatusType => {
  switch (challan_type_number) {
    case 1: {
      return ChallanStatusType["PENDING"]
    }
    case 2: {
      return ChallanStatusType["SUCCESS"]
    }
    case 3: {
      return ChallanStatusType["FAILED"]
    }
    case 4: {
      return ChallanStatusType["ALL"]
    }

    default: {
      return ChallanStatusType["ALL"]
    }
  }
}




export const payment_type_to_number = (payment_type: PaymentStatusType): number => {
  switch (payment_type) {
    case PaymentStatusType["PENDING"]: {
      return 1
    }
    case PaymentStatusType["SUCCESS"]: {
      return 2
    }
    case PaymentStatusType["FAILED"]: {
      return 3
    }
    case PaymentStatusType["ALL"]: {
      return 4
    }
    default: {
      return 4
    }
  }
}



export const number_to_payment_type = (payment_type_number: number): PaymentStatusType => {
  switch (payment_type_number) {
    case 1: {
      return PaymentStatusType["PENDING"]
    }
    case 2: {
      return PaymentStatusType["SUCCESS"]
    }
    case 3: {
      return PaymentStatusType["FAILED"]
    }
    case 4: {
      return PaymentStatusType["ALL"]
    }

    default: {
      return PaymentStatusType["ALL"]
    }
  }
}


export interface FetchAdminPaymentResponseWrapper {
  status: string;
  message: string;
  data: AdminPaymentData[] | [];
  pagination: PaginationData | null;
}



export interface FetchAdminPostResponseWrapper {
  status: string;
  message: string;
  data: AdminPostData[] | [];
  pagination: PaginationData | null;
}
export interface FetchAdminUserResponseWrapper {
  status: string;
  message: string;
  data: AdminUserData[] | [];
  pagination: PaginationData | null;
}
export interface FetchAdminPersonsResponseWrapper {
  status: string;
  message: string;
  data: AdminPersonData[] | [];
  pagination: PaginationData | null;
}
export interface FetchAdminLogsResponseWrapper {
  status: string;
  message: string;
  data: AdminPrintLogsData[] | [];
  pagination: PaginationData | null;
}

export interface ServiceLogsResponseWrapper {
  status: string;
  message: string;
  data: AdminServiceLogsData[] | [];
  pagination: PaginationData | null;
}

export interface Requestdata{
  service_id: number;
  providedWeight: string;
  country_id: number;
  zone_id: number;
  tracking_number: string;
}
export interface ResponseData{
  total_cost: string;
}

export interface AdminServiceLogsData {
  id: string;
  request_data:Requestdata|[];
  response_data:ResponseData;
  date: string;
  time: string;
  tracking_number:string;
  created_by: string;
  created_at: string;
  updated_at: string;


}

export interface AdminPrintLogsData {
  id: string;
  cash: string;
  custname: string;
  custaddress: string;
  custphone:number;
  orderid?: string;
  barcode: string;
  mashul: string;
  merchant_name: string;
  reprint: string;
  tracking_number?: string;
  weight: string;
  created_by: string;
  created_at: string;
  updated_at: string;


}
export interface AdminPersonData {
  
  id: string;
  name: string;
  title: string;
  email:string;
  division?: string;
  district: string;
  police_station: string;
  post_office: string;
  country?: string;
  address: string;
  address_type: string;
  phone: string;
  created_at: string;
  updated_at: string;

}


export interface AdminUserData {
  id: string;
  name: string;
  email:string;
  phone: number;
  nid_front_page: string;
  nid_back_page: string;
  user_type?: string;
  user_role?: string;
  phone_verified?: string;
  email_verified?: string;
  language: string;
  status_active: string;
  is_delete: string;
  service_name: string;
  created_at: string;
  updated_at: string;
}

export interface AdminPostData {
  id: string;
  weight: string;
  service_cost:number;
  additional_service_cost: string;
  total_cost: string;
  sender: string;
  recipient: string;
  country?: string;
  weight_upper: string;
  weight_lower: string;
  weight_unit: string;
  type: string;
  barcode: string;
  service_name: string;
  created_at: string;
  updated_at: string;
}

export interface AdminPaymentData {
  id: number;
  order_id: string;
  user_id: string;
  trnx_id: string;
  amount: string;
  status: string;
  status_active:number;
  is_delete: number;
  created_at: string;
  updated_at: string;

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