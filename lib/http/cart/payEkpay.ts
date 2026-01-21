"use server"
import { PGRequest, PGResponse, PGResponseWrapper } from "@/lib/store/order/types";
import { logout_user } from "@/lib/store/user/actions";
import { cookies } from "next/headers";

export const payEkpay = async (pg_req: PGRequest): Promise<PGResponseWrapper> => {
    // console.log("pg_req", pg_req)
    let cookieStore = await cookies()

    if (!pg_req.cart_id || !pg_req.delivery_id) {
        return {
            status: "failed",
            message: "Invalid pg request",
            data: null
        }
    }

    // console.log("pg json", JSON.stringify(pg_req))

    let url = `${process.env.NEXT_PUBLIC_API_URL}/api/user/payment/initiate/`
    // console.log("url", url)
    // console.log("access", cookies().get("access")?.value)
    try {

        const response = await fetch(
            url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(pg_req)
        })

        const result_gateway = await response.json()
        // console.log("gateway res", result_gateway)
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
            // console.log("response create Payment", response)
            return {
                status: "failed",
                message: "response create Payment failed",
                data: null
            }
        }

        // console.log("got cart create response -> ", result_gateway)

        let postStoreResponse: PGResponse = {
            url: result_gateway.url,
        }

        return {
            status: "success",
            message: "Payment created successfully",
            data: postStoreResponse
        }
    } catch (err) {
        // console.log("error", err)
        return {
            status: "failed",
            message: "Payment create failed",
            data: null
        }
    }


}