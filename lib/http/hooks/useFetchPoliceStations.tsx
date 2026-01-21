import { PoliceStation } from "@/lib/store/address/types";
import { useQuery } from "@tanstack/react-query";

// Define the type for the error object
interface ErrorResponse {
  message: string;
}

const getPoliceStationsList = async (districtId: number): Promise<PoliceStation[] | []> => {

  try {
    const response = await fetch(`https://ekdak.com/thikana/pocode/police-stations?d=${districtId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Token 1c4dc27192141d9c2e674b52e3bf8ae0d0afc3bd`,
          Accept: "application/json",
        },
      }
    );

    const data = await response.json();
    // // console.log("response data ---->", data);
    if (data.length === 0) {
      return []
    }

    const PoliceStations = data;
    // // console.log("PoliceStations", PoliceStations);

    return PoliceStations.data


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


export const usePoliceStation = (district_id: number) => {
  return useQuery({
    queryKey: ['policeStations', district_id],
    queryFn: () => getPoliceStationsList(district_id),
  });
};

