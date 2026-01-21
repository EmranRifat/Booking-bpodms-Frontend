import { useMutation, useQuery } from "@tanstack/react-query"
import { PGRequest, PGResponse } from "../store/order/types"

const checkoutPaymentGateway = async (token: string, pg_req: PGRequest): Promise<PGResponse | null> => {
    // console.log("pg_req", pg_req)

    // console.log("url", `/api/payment/initiate`)
    let url = `${process.env.NEXT_PUBLIC_API_URL}/api/user/payment/initiate`

    try {
        const res = await fetch(url, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
            },
            body: JSON.stringify(pg_req)
        });

        // console.log("response gateway --->", res);
        if (res.status === 401) {
            return null
        }

        let pg_Response: PGResponse = {
            url: res.url,
        }
        return pg_Response
    } catch (error: any) {
        // console.log("error", error)
        // console.log("error - message", error.response.data.message)
        return null
    }



}

export const usePaymentGateway = (token: string, pg_req: PGRequest) => {
    return useMutation({ mutationFn: () => checkoutPaymentGateway(token, pg_req) })
}