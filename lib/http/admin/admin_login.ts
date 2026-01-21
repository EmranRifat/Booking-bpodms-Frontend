import { UserLoginData, UserLoginResponse } from "@/lib/store/user/types"

export const loginAdmin = async (admin: UserLoginData): Promise<UserLoginResponse> => {

    const formData = new FormData()
    formData.append('phone', `${admin.phone}`);
    formData.append('password', admin.password);
    // console.log("logging admin ", admin.phone)

    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/login/admin`, {
            cache: "no-cache",
            method: 'POST',
            headers: {
                'Accept': 'application/json'
            },
            body: formData
        })
        const data = await response.json()
        // console.log("admin login resp data", data)
        if (!response.ok) {
            // console.log("response login", response)
            return {
                "status": "failed",
                "token": "",
                "message": data.message,
                "data": null
            }
        }

        return {
            "status": "success",
            "token": data.token,
            "message": data.message,
            "data": data.user
        }
    } catch (err) {
        // console.log("error login user", err)
        return {
            "status": "failed",
            "token": "",
            "message": "Error occurred while submitting the form",
            "data": null
        }
    }

}
