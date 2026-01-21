"use server"
import { Order, OrderStoreRequest } from "@/lib/store/order/types";
import { logout_user } from "@/lib/store/user/actions";
import { cookies } from "next/headers";

export const createOrderDB = async (order: OrderStoreRequest): Promise<Order | null> => {
    let cookieStore = await cookies()
    try {
        const formData = new FormData();
        formData.append('delivery_id', `${order.delivery_id}`);
        formData.append('cart_id', `${order.cart_id}`);
        formData.append('status', `1`);

        // console.log("order formData", formData)
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/order-store`, {
            cache: "no-cache",
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json'
            },
            body: formData
        })
        // console.log("result formData", formData)
        const result_order = await response.json()
        // console.log("result order", result_order)
        if (response.status == 401) {
            // unauthorized or token expired
            await logout_user()
            return null
        }
        if (!response.ok) {
            console.log("response create order", response)
            return null
        }

        // console.log("got Order create response -> ", result_order)

        let orderStoreResponse: Order = {
            id: result_order.data.order.id,
            user_id: result_order.data.order.user_id,
            cart_id: result_order.data.order.cart_id,
            delivery_id: result_order.data.order.delivery_id,
            pickup_id: result_order.data.order.pickup_id,
            items: result_order.data.order.items,
            // posts: [],
            challan: result_order.data.order.challan,
            order_id: result_order.data.order.order_id,
            order_number: result_order.data.order.order_number,
            payment: result_order.data.order.payment,
            challan_status: result_order.data.order.challan_status,
            tracking_number: result_order.data.order.tracking_number
        }

        // console.log("orderStoreResponse -> ", orderStoreResponse)
        return orderStoreResponse
    } catch (err) {
        // console.log("error create order", err)
        return null
    }


}