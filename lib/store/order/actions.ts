"use server"

import { createOrderDB } from "@/lib/http/order/createOrder"
import { createOrderItemDB } from "@/lib/http/order/createOrderItem"
import fetchOrder from "@/lib/http/order/fetchOrder"
import fetchPost from "@/lib/http/post/fetchPost"
import { Order, OrderStoreRequest, OrderItemStoreRequest, DeliveryStoreRequest, FetchOrdersResponseWrapper, OrderPaymentObject, OrderItem } from "../order/types"
import { Post } from "../post/types"
import { createDeliveryDB } from "@/lib/http/order/delivery/createDelivery"
import { initialOrderState } from "./store"
import fetchOrders from "@/lib/http/order/fetchOrders"
import { Envelope } from "../envelope/types"
import { get_envelope_by_order_item } from "../envelope/actions"
import { fetchEnvelopeByOrderItemDB } from "@/lib/http/envelope/fetchEnvelopeByOrderItem"
import { initialEnvelopeState } from "../envelope/store"
import { SVGProps } from "react"
import fetchOrderItem from "@/lib/http/order/fetchOrderItem"


export const order_state_init = async (order_id: string): Promise<Order> => {

    let orderId
    let order = initialOrderState
    if (!order_id || order_id.length == 0) orderId = "new"
    else orderId = order_id
    const order_fetch_result = await get_order(Number(orderId))
    order = order_fetch_result ? order_fetch_result : initialOrderState
    // console.log("order", order)

    return order
}


export const get_order = async (order_id: number): Promise<Order> => {
    const order_res = await fetchOrder(order_id)
    // console.log("order res", order_res)

    let order: Order = order_res.data ? order_res.data : initialOrderState
    if (order_res.status == "success" && order_res.data) {

        let posts: Post[] = []
        let envelopes: Envelope[] = []
        // console.log("loop over items and fetch post and add to order state")
        for (let k = 0; k < order.items.length; k++) {
            const post_res = await fetchPost(`${order.items[k].post_id}`)
            // console.log("loop over items and fetch post and add to order state 2", post_res)
            if (post_res.status == "success" && post_res.data) {
                posts.push(post_res.data)
                order.items[k].post = post_res.data
            }

            const envlope_res = await fetchEnvelopeByOrderItemDB(order.items[k].id)
            // // console.log("loop over items and fetch post and add to order state 2", post_res)
            if (envlope_res.status == "success" && envlope_res.data) {
                envelopes.push(envlope_res.data)
            } else {
                envelopes.push(initialEnvelopeState)
            }

        }
        order.posts = posts
        // order.envelopes = envelopes
    }


    return order
}

export const get_order_item = async (order_item_id: number): Promise<OrderItem> => {
    const order_item_res = await fetchOrderItem(order_item_id)
    console.log("order res", order_item_res)

    let orderItem: OrderItem = order_item_res.orderItem ? order_item_res.orderItem : {}
    if (order_item_res.orderItem) {
        console.log("post req for item", orderItem)
        const post_res = await fetchPost(`${orderItem.post_id}`)
        console.log("post_res res", post_res)
        // order.envelopes = envelopes
        if (post_res.status == "success" && post_res.data) {
            orderItem.post = post_res.data
        }

    }

    if (!orderItem.envelope) {
        orderItem.envelope = initialEnvelopeState
    }


    return orderItem
}


export const get_orders = async (per_page: number, page: number): Promise<FetchOrdersResponseWrapper> => {
    const order_res = await fetchOrders(per_page, page)
    // console.log("order res", order_res)

    if (order_res.status == "success" && order_res.data) {
        return order_res
    } else {
        order_res.data = [initialOrderState]
        return order_res
    }
}


export const create_order = async (order: OrderStoreRequest): Promise<Order | null> => {
    let order_id: number | null = null
    const order_response = await createOrderDB(order)
    if (order_response) {
        return order_response
    }
    return null

}


export const create_delivery = async (delivery: DeliveryStoreRequest): Promise<number | null> => {
    let delivery_id: number | null = null
    const delivery_response = await createDeliveryDB(delivery)
    if (delivery_response.status == "success" && delivery_response.data) {
        delivery_id = delivery_response.data.id
    }
    return delivery_id
}

export const add_items_to_order = async (order_id: number, post_id: number, cart_item_id: number): Promise<boolean> => {
    let orderItemStoreRequest: OrderItemStoreRequest = {
        order_id: order_id,
        post_id: post_id,
        cart_item_id: cart_item_id,
        quantity: "1",
    }
    const order_item_response = await createOrderItemDB(orderItemStoreRequest)
    if (order_item_response.status == "success" && order_item_response.data) {
        return true
    } else {
        return false
    }
}


export type IconSvgProps = SVGProps<SVGSVGElement> & {
    size?: number;
};


