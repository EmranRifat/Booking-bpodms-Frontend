import { Position, PositionData } from "../order/types";

export interface EnvelopeType {
  id: number;
  name: string;
  label: string;
  width: number;
  height: number;
  unit: string;
  scale: number;
}

export interface PrintLabelProps {
  recipient_name: string;
  recipient_address: string;
  recipient_post_office: string;
  recipient_post_code: string;
  recipient_police_station: string;
  recipient_district: string;
  recipient_mobile: string;
  sender_name: string;
  sender_address: string;
  sender_post_office: string;
  sender_post_code: string;
  sender_police_station: string;
  sender_district: string;
  sender_mobile: string;
  cost: string;
  barcode: string;
  paid: string;
}

export interface PrintData {
  order_id: number;
  order_item_id: number;
  name: string;
  cash_status: number;
  address?: string | null;
  phone?: string | null;
  tracking_number: string;
  mashul: number;
  status: number;
}


export interface PrintType {
  id: number;
  name: string;
  label: string;
  width: number;
  height: number;
  unit: string;
}

export interface Size {
  width: number;
  height: number;
  unit: string;
}

export interface Envelope {
  id?: number;
  order_item_id: number,
  post_id: number,
  envelope_type_id: number,
  name: string,
  en_name: string,
  bn_name: string,
  size: Size,
  color: string,
  position: PositionData,
  updated_at: string,
  created_at: string,
  fontsizes: string,
}

export interface PrinterState {
  printers: Printer[];
}

export interface Printer {
  id: number;
  name: string,
  dpi: number,
}

export interface LabelType {
  id: number;
  width: number,
  height: number,
  label: string,
  name: string,
  unit: string,
}

export interface Label {
  id?: number;
  order_item_id: number,
  post_id: number,
  label_type_id: number,
  name: string,
  size: string,
}


export interface EnvelopeStoreRequest {
  order_item_id: number,
  post_id: number,
  envelope_type_id: number,
  name: string,
  en_name: string,
  bn_name: string,
  size: string,
  color: string,
  position: string,
  fontsizes: string,
}


export interface EnvelopeStoreResponse {
  status: string;
  message: string;
  data: Envelope | null

}

export interface EnvelopeStoreResponseWraper {
  status: string;
  message: string;
  data: Envelope | null

}

export interface EnvelopeFetchResponseWraper {
  status: string;
  message: string;
  data: Envelope | null

}
export interface FetchEnvelopeTypeResponseWrapper {
  status: string;
  message: string;
  data: EnvelopeType[] | []
}
export interface EnvelopeType {
  id: number;
  label: string;
  name: string;
  width: number;
  height: number;
}


export interface LabelPrintInputData {
  sender: InputPerson;
  recipient: InputPerson;
  mashul: number;
  barcode: string;
  tracking_number: string;
  type: string
}


export interface EnvelopePrintInputData {
  sender: InputPerson;
  recipient: InputPerson;
  sender_position: Position;
  recipient_position: Position;
  mashul: number;
  barcode: string;
  tracking_number: string;
  type: string
}


export interface InputPerson {
  name: string;
  address: string;
  postoffice: string;
  policestation: string;
  district: string;
  phone: string;
}

export interface PrintJobData {
  account_user_uuid: string;
  account_number: string;
  weight: number;
  service_name: string;
  order_id: string;
  order_item_id: string;
  barcode: string;
  barcode_width: number;
  barcode_height: number;
  barcode_position_left: number;
  barcode_position_top: number;
  cash: string; // Can also be boolean if converted
  paid: number;
  mashul: number;
  mashul_code: string;
  merchant_name: string;
  tracking_number: string;
  sender_position_left: number;
  sender_position_top: number;
  sender_font_size: number;
  recipient_position_left: number;
  recipient_position_top: number;
  recipient_font_size: number;
  print_width_inch: number;
  print_height_inch: number;
  print_type: string;
  sender_name: string;
  sender_address: string;
  sender_postoffice: string;
  sender_postcode: string;
  sender_policestation: string;
  sender_district: string;
  sender_phone: string;
  recipient_name: string;
  recipient_address: string;
  recipient_postoffice: string;
  recipient_postcode: string;
  recipient_policestation: string;
  recipient_district: string;
  recipient_phone: string;
}

export interface PrintJob {
  printer_id: string;
  job_type: string;
  command: string;
  status: string;
  job_data: PrintJobData;
}

export interface PrintJobResponse {
  status: string;
  token: string;
  job_id: string;
  message: string;
  detail?: string;
}




