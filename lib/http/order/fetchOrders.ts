"use server"
import { FetchOrdersResponseWrapper, PaginationData } from "@/lib/store/order/types"
import { logout_user } from "@/lib/store/user/actions"
import { cookies } from "next/headers"


export default async function fetchOrders(per_page: number, page: number): Promise<FetchOrdersResponseWrapper> {
    let cookieStore = await cookies()
    let url = `${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/order-list`

    if (per_page) {
        url += `?per_page=${per_page}`
    }
    if (page) {
        url += `&page=${page}`
    }
    // if (search && search.length > 0) {
    //     url += `&page=${page}`
    // }
    // if (payment_status && payment_status.length > 0) {
    //     url += `&page=${page}`
    // }
    // if (challan_status && challan_status.length > 0) {
    //     url += `&page=${page}`
    // }



    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json'
            },
        })
        const order = await response.json()
        // console.log("fetch orders response", order)
        if (response.status == 401) {
            // unauthorized or token expired
            await logout_user()
            return {
                pagination: null,
                status: "failed",
                message: "Orders get failed",
                data: []
            }
        }
        // // console.log("Response ------------->", res)
        if (!response.ok) {
            return {
                pagination: null,
                status: "failed",
                message: "Orders get failed",
                data: []
            }
        }


        return {
            pagination: null,
            status: "success",
            message: "Orders get success",
            data: order.data
        }
    } catch (er) {
        return {
            pagination: null,
            status: "failed",
            message: "Orders get failed",
            data: []
        }
    }

}
