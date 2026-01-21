// import { useQuery } from "@tanstack/react-query";
// import { Session } from "../store/session/types";
// import { PGRequest, PGResponse } from "../store/cart/types";

// interface ErrorResponse {
//   message: string;
// }

// const getPayment = async (session: Session, pg_req: PGRequest): Promise <PGResponse | null> => {
 
//   try{
//     const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/payment/initiate`, {
//       method: "POST",
//       headers: {
//         Authorization: `Bearer ${session.token}`,
//         Accept: "application/json",
//       },
     
//       body: JSON.stringify(pg_req),
//     });

//     const data = await response.json();
//     console.log("response data --->", data);
//     if (data.length === 0) {
//       return null
//     }

//     return {
//       url: data.url,
//     };

//   }
//   catch (error: any) {
//     console.log("error", error.message);
//     // Handle error as needed
//     const errorResponse: ErrorResponse = {
//       message: error.message,
//     };
//     return null
//   }

// };

// export const usePaymentGateway = (session: Session, pg_req: PGRequest) => {
//   return useQuery({
//     queryKey: ["pay", pg_req],
//     queryFn: () => getPayment(session, pg_req),
//   });
// };