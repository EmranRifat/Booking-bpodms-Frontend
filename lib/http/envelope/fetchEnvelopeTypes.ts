"use server"
import { initialEnvelopeTypeState } from "@/lib/store/envelope/store"
import { FetchEnvelopeTypeResponseWrapper } from "@/lib/store/envelope/types"
import { cookies } from "next/headers"



export default async function fetchEnvelopeTypes(): Promise<FetchEnvelopeTypeResponseWrapper> {
    let cookieStore = await cookies()
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/envelope-type`, {

            method: 'GET',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json'
            },
        })

        const envelope_type_res = await response.json()
        // console.log("fetch envelope_type_res response==????? ", envelope_type_res.data)
        if (response.status == 401) {
            // unauthorized or token expired
            // await logout_user()
            return {
                status: "failed",
                message: "Envelope Type get failed",
                data: initialEnvelopeTypeState
            }
        }
        // // console.log("Response ------------->", res)
        if (!response.ok) {
            return {
                status: "failed",
                message: "Envelope Type get failed",
                data: initialEnvelopeTypeState
            }
        }

        return {
            status: "success",
            message: "Envelope Type get successfully",
            data: envelope_type_res.data
        }
    } catch (err) {
        // console.log("fetch Envelope Type error", err)
        return {
            status: "failed",
            message: "Envelope Type get failed",
            data: initialEnvelopeTypeState
        }
    }

}
