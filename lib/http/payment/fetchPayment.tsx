import { PGRequest, PGResponseWrapper } from "@/lib/store/order/types";
import { cookies } from "next/headers";




export default async function getPayment(pg_req: PGRequest): Promise<PGResponseWrapper | null> {
  let cookieStore = await cookies()
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/payment/initiate`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cookieStore.get("access")?.value}`,
          Accept: "application/json",
        },

        body: JSON.stringify(pg_req),
      }
    );
    const data = await response.json();
    // console.log("response payment gateway initiate --->", data);

    if (response.status == 401) {
      return {
        //   url: data.url,
        data: null,
        status: "failed",
        message: "payment failed",
      };
    }
    if (!response.ok) {
      // console.log("response payment ", response);
      return {
        status: "failed",
        message: data.message,
        data: null,
      };
    }

    return {
      status: "success",
      message: "Payment initiated successfully",
      data: data.data,
    };
  }



  catch (err) {
    console.log("err", err)
    return {
      status: "failed",
      message: "Payment get failed",
      data: null
    }
  }
}

