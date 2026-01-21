import { useQuery } from "@tanstack/react-query";

interface ErrorResponse {
  message: string;
}

const getPostOfficeList = async (id: number) => {

  try {
    const response = await fetch(`https://ekdak.com/thikana/pocode/post-offices?t=${id}`,
      {
        method: "GET",
        headers: {
          Authorization: `Token 1c4dc27192141d9c2e674b52e3bf8ae0d0afc3bd`,
          Accept: "application/json",
        },
      }
    );

    const data = await response.json();
    // // console.log("response post-office Data ---->", data);
    if (data.length === 0) {
      return []
    }

    const PostOfficeData = data;
    // // console.log("Post-Office data ===>> ", PostOfficeData);

    return PostOfficeData.data


  }
  catch (error: any) {
    // console.log("error", error.message);
    const errorResponse: ErrorResponse = {
      message: error.message,
    };
    return []
  }
};


export const usePostOffice = (post_Office_Id: number) => {

  return useQuery({
    queryKey: ["post_Office", post_Office_Id],
    queryFn: () => getPostOfficeList(post_Office_Id),
  });
};
