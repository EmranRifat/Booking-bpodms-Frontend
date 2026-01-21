
import { Cart, DeliveryType } from "./types"


export const initialCartState: Cart = {
  id: 0,
  user_id: 0,
  cartQuantity: 0,
  items: [],
  posts: [],
  details: "",
  status_active: 1,
  is_delete: 0,
  created_at: "",
  updated_at: "",
  deliveryType: DeliveryType["SELF"],
  deliveryInstruction: ""
}
