"use server"
import { OrderItemStoreRequest, OrderItemStoreResponse, OrderItemStoreResponseWrapper } from "@/lib/store/order/types";
import { logout_user } from "@/lib/store/user/actions";
import { cookies } from "next/headers";

export const createOrderItemDB = async (orderItem: OrderItemStoreRequest): Promise<OrderItemStoreResponseWrapper> => {
    // console.log("add item to order db", orderItem)
    let cookieStore = await cookies()
    try {

        const raw = JSON.stringify({
            "data": [
                {
                    "order_id": orderItem.order_id,
                    "post_id": orderItem.post_id,
                    "cart_item_id": orderItem.cart_item_id,
                    "quantity": orderItem.quantity
                }
            ]
        });



        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/order-item-store`, {
            cache: "no-cache",
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: raw
        })

        const result_order_item = await response.json()
        // console.log("got order item create response -> ", result_order_item)
        if (response.status == 401) {
            // unauthorized or token expired
            await logout_user()
            return {
                status: "failed",
                message: "Unauthorized.",
                data: null
            }
        }
        if (!response.ok) {
            // console.log("response create order item", response)
            return {
                status: "failed",
                message: result_order_item.message,
                data: null
            }
        }



        let orderItemStoreResponse: OrderItemStoreResponse = {
            id: result_order_item.data[0].id,
            post_id: result_order_item.data[0].post_id,
            quantity: result_order_item.data[0].quantity,
            order_id: result_order_item.data[0].order_id,
            cart_item_id: result_order_item.data[0].cart_item_id
        }

        return {
            status: "success",
            message: "Post created successfully",
            data: orderItemStoreResponse
        }
    } catch (err) {
        return {
            status: "failed",
            message: "Post create failed",
            data: null
        }
    }


}