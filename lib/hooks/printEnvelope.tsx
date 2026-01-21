import { useMutation, useQuery } from "@tanstack/react-query";
import { Cart } from "../store/cart/types";
import { PrintData } from "../store/envelope/types";

interface ErrorResponse {
    message: string;
}


const printEnvelope = async (token: string, printData: PrintData): Promise<Cart | null> => {
    // console.log("printEnvelope called", printData);

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/user/booking-label/`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(printData)
        });

        // console.log("response data --->", response);

        const data = await response.json();
        // console.log("response json --->", data);

        if (response.status === 401) {
            return null
        }
        if (data.length === 0) {
            return null
        }

        const cart = data.data;
        // console.log("cart", cart);

        return cart

    }
    catch (error: any) {
        // console.log("error", error.message);
        // Handle error as needed
        const errorResponse: ErrorResponse = {
            message: error.message,
        };
        return null
    }

};


export const usePrint = (token: string, printData: PrintData) => {
    return useMutation({ mutationFn: () => printEnvelope(token, printData) })
}
