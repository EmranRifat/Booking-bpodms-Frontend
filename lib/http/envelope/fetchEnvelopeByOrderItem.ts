"use server"
import { Envelope, EnvelopeFetchResponseWraper } from "@/lib/store/envelope/types";
import { cookies } from "next/headers";

export const fetchEnvelopeByOrderItemDB = async (order_item_id: number): Promise<EnvelopeFetchResponseWraper> => {
    let cookieStore = await cookies()
    try {

        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/envelope-by-order-item-id/${order_item_id}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json',
            }
        });


        const result_envelope = await response.json();

        if (response.status === 401) {
            // unauthorized or token expired
            // console.log("Unauthorized", response);
            return {
                status: "failed",
                message: "Unauthorized.",
                data: null
            };
        }

        if (!response.ok) {
            // console.log("response fetch envelope", response);
            return {
                status: "failed",
                message: result_envelope.message,
                data: null
            };
        }


        // console.log("got Envelope fetch response -> ", result_envelope);

        return {
            status: "success",
            message: "Envelope fetched successfully",
            data: result_envelope?.data
        };

    } catch (err) {
        // console.log("Envelope fetch failed", err);
        return {
            status: "failed",
            message: "Envelope fetch failed",
            data: null
        };
    }
};
