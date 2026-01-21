"use server"
import { cookies } from "next/headers"

export default async function fetchOrderItem(item_id: number) {
    let cookieStore = await cookies()
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/order-item-show/${item_id}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
            'Accept': 'application/json'
        },
    })
    const item = await response.json()
    console.log("Item Response ------------->", item)

    if (response.status == 401) {
        return "unauthorized"
    }

    if (!response.ok) {
        throw new Error("Failed to get order item.")
    }

    return item
}
