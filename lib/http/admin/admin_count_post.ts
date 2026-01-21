"use server"
import { cookies } from "next/headers"

export default async function fetchCountPosts() {
    let cookieStore = await cookies()
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/admin/count/post/`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json',

            },
        });


        // console.log(" post response fetch ", response);
        if (!response.ok) {
            throw new Error(`Failed to count posts: ${response.statusText}`);
        }

        const posts = await response.json();
        // console.log("fetchCountPost data", posts);
        return posts;
    }


    catch (error) {
        console.error("Error fetching post count:", error);
        throw error;  // Re-throw the error after logging it
    }
}
