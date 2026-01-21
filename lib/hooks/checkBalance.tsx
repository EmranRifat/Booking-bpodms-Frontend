import { useQuery } from "@tanstack/react-query";
import { Cart } from "../store/cart/types";

interface BalanceResponse {
    message: string;
    amount: string;
}


const getBalance = async (token: string): Promise<BalanceResponse | null> => {
    // console.log("getBalance called", token);

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/balance`, {
            cache: "no-cache",
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
            },
        });
        // console.log("response balance --->", response);
        if (response.status === 401) {
            return null
        }
        const data = await response.json();
        // console.log("response getBalance data --->", data);
        if (data.length === 0) {
            return null
        }

        return data

    }
    catch (error: any) {
        // console.log("error getBalance", error.message);
        return null
    }

};

export const useCheckBalance = (token: string) => {
    return useQuery({
        queryKey: ["check_balance"],
        queryFn: () => getBalance(token),
    });
};