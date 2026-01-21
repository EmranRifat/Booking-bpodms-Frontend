import { District } from "@/lib/store/address/types";
import { useQuery } from "@tanstack/react-query";

interface ErrorResponse {
  message: string;
}


const getDistrictList = async (): Promise<District[] | []> => {

  try {
    const response = await fetch("https://ekdak.com/thikana/pocode/districts", {
      method: "GET",
      headers: {
        Authorization: `Token 1c4dc27192141d9c2e674b52e3bf8ae0d0afc3bd`,
        Accept: "application/json",
      },
    });

    const data = await response.json();
    // // console.log("response data --->", data);
    if (data.length === 0) {
      return []
    }

    const districts = data;
    // // console.log("Districts", districts);

    return districts.data

  }
  catch (error: any) {
    // console.log("error", error.message);
    // Handle error as needed
    const errorResponse: ErrorResponse = {
      message: error.message,
    };
    return []
  }

};

export const useDistricts = () => {
  return useQuery({
    queryKey: ["districts"],
    queryFn: getDistrictList,
  });
};