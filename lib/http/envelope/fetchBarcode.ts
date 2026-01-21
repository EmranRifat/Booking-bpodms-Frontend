"use server"
import { BarCodeRequest, BarCodeResponse, BarCodeResponseWrapper } from "@/lib/store/post/types"
import { cookies } from "next/headers"


export default async function fetchBarCode(barCodeRequest: BarCodeRequest): Promise<BarCodeResponseWrapper> {
    let cookieStore = await cookies()
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/get-barcode`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(barCodeRequest)
        })

        const data = await response.json()
        // console.log("fetch response ---->", data)

        if (!response.ok) {
            return {
                message: data.message,
                data: null,
                status: "error"
            }
        }
        let barcode_response: BarCodeResponse = {
            message: data.message,
            data: data.data

        }

        return {
            message: data.message,
            data: barcode_response,
            status: "success"
        }
    } catch (error: any) {
        // console.log("error", error)
        return {
            message: error.message,
            data: null,
            status: "error"
        }
    }
}