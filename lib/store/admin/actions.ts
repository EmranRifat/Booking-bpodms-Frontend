"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
// import adminFetchOrdersDB from "@/lib/http/admin/admin_fetch_orders"
import { AdminOrderTableData, Order } from "../order/types"
import { randomBytes } from "crypto"
import { User, UserLoginData, UserLoginResponse } from "../user/types"
import { initialUserState } from "../user/store"
import fetchProfile from "@/lib/http/user/fetchProfile"
import { loginAdmin } from "@/lib/http/admin/admin_login"
import fetchCountOrders from "@/lib/http/admin/admin_count_order"
import fetchCountPayment from "@/lib/http/admin/admin_count_payment"
import fetchCountPosts from "@/lib/http/admin/admin_count_post"



export const setPhoneCookies = async (phone: string): Promise<void> => {
    let cookieStore = await cookies()
    cookieStore.set('phone', phone)
}




export const get_count_orders = async (): Promise<number | null> => {
    try {
        const order_count_res = await fetchCountOrders();
        // console.log("order_count_res"  , order_count_res);

        if (order_count_res.status === "success" && order_count_res.data) {
            return order_count_res.data;
            // console.log("order_count_res.data"  , order_count_res.data);

        } else {
            return null;
        }

    } catch (err: any) {
        console.error("Error fetching order count:", err);
        return null;
    }
};



export const get_count_payment = async (): Promise<number | null> => {

    try {
        const payment_count_res = await fetchCountPayment();
        console.log("payment_count_res", payment_count_res);

        if (payment_count_res.status === "success" && payment_count_res.data) {
            return payment_count_res.data;
            console.log("payment_count_res.data", payment_count_res.data);

        } else {
            return null;
        }

    }

    catch (err: any) {
        console.error("Error fetching payment count:", err);
        return null;
    }
};


export const get_count_post = async (): Promise<number | null> => {

    try {
        const post_count_res = await fetchCountPosts();
        console.log("post_count_res", post_count_res);

        if (post_count_res.status === "success" && post_count_res.data) {
            return post_count_res.data;
            console.log("post_count_res.data", post_count_res.data);

        } else {
            return null;
        }

    }

    catch (err: any) {
        console.error("Error fetching post count:", err);
        return null;
    }
};







export const create_admin = async (admin: User) => {
    console.log("creating new admin", admin)
    const id = randomBytes(4).toString('hex');

    // console.log("client", client)
    // const admin_result = await saveAdmin(id, admin);
    // console.log("new admin result", admin_result)
    return id
}


export const get_admin_state = async () => {
    let admin_state: User = initialUserState
    let cookieStore = await cookies()
    const has_token = cookieStore.has('token')
    let token = cookieStore.get("token")

    if (!has_token || !token) {
        // await set_redis_cache(`admin`, admin_state, 7200)
        return initialUserState
    }

    // console.log("has_token", has_token)
    // console.log("token", token)


    const profile_res = await fetchProfile()
    // console.log("profile res", profile_res)
    const profile = profile_res.data
    // console.log("profile data from backend", profile)
    if (!profile || !profile_res) {
        return initialUserState
    }
    return profile
}

export const login_admin = async (admin_data: UserLoginData): Promise<UserLoginResponse> => {
    // console.log("login data", admin_data)
    const response = await loginAdmin(admin_data)


    if (response.status == "failed") {

        return {
            status: response.status,
            token: response.token,
            message: response.message,
            data: response.data

        }
    } else if (response.status == "success" && response.data) {
        // console.log("login response", response)

        const admin: User = {
            id: response.data.id,
            authenticated: false,
            uuid: response.data.uuid,
            name: response.data.name,
            user_type: response.data.user_type,
            email: response.data.email,
            email_verified: response.data.email_verified,
            email_verified_at: response.data.email_verified_at,
            phone: response.data.phone,
            phone_verified: response.data.phone_verified,
            created_at: response.data.created_at,
            updated_at: response.data.updated_at,
        }
        const admin_id = await create_admin(admin)



        return {
            status: response.status,
            token: response.token,
            message: response.message,
            data: admin
        }
    } else {
        return {
            status: response.status,
            token: response.token,
            message: response.message,
            data: response.data
        }
    }


}

export const logout_admin = async () => {
    // DELETE SESSION FROM COOKIES
    let cookieStore = await cookies()
    cookieStore.delete("access")
    cookieStore.delete("refresh")


    redirect('/admin')
}


// export const admin_fetch_orders = async (): Promise<AdminOrderTableData[] | []> => {

//     let orders: AdminOrderTableData[] = []
//     const orders_res = await adminFetchOrdersDB()
//     // console.log("orders_res", orders_res)
//     if (orders_res.status == "success") {
//         orders = orders_res.data ? orders_res.data : []
//         console.log("orders", orders)
//         return orders
//     } else {
//         return []
//     }


// }





