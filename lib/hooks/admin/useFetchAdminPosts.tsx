import { useQuery } from "@tanstack/react-query";
import { AdminPostData, FetchAdminPostResponseWrapper } from "@/lib/store/admin/types";
import { format } from "date-fns";
import { OrderQueryParams, PaginationData } from "@/lib/store/order/types";

const getAdminPosts = async (token: string, queryParams: OrderQueryParams): Promise<FetchAdminPostResponseWrapper> => {

  let url = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/post/`;


  if (queryParams.per_page) {
    url += `?per_page=${queryParams.per_page}`
  }
  if (queryParams.page) {
    url += `&page=${queryParams.page}`
  }
  if (queryParams.search && queryParams.search.length > 0) {
    url += `&search=${queryParams.search}`
  }
  if (queryParams.payment_status && queryParams.payment_status.length > 0) {
    url += `&payment_status=${queryParams.payment_status}`
  }
  if (queryParams.challan_status && queryParams.challan_status.length > 0) {
    url += `&challan_status=${queryParams.challan_status}`
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    console.log("post response --->", response);

    if (response.status === 401) {
      return {
        status: "failed",
        message: "post get failed",
        pagination: null,
        data: []
      };
    }

    const posts = await response.json();
    console.log("post res data ==>>", posts.data);

    if (posts.data.length === 0) {
      return {
        status: "failed",
        message: "Admin post get failed",
        pagination: null,
        data: []
      };
    }

    let pagination_data: PaginationData = {
      first_page_url: posts.first_page_url,
      last_page_url: posts.last_page_url,
      next_page_url: posts.next_page_url,
      per_page: posts.per_page,
      current_page: posts.current_page,
      prev_page_url: posts.prev_page_url,
      total: posts.total
    }


    const postTableData: AdminPostData[] = posts?.data?.map((post: any) => ({
      id: post.id,
      weight: post.weight,
      service_cost: post.service_cost,
      additional_service_cost: post.additional_service_cost,
      total_cost: post.total_cost,
      sender: post.sender?.name,
      recipient: post.recipient?.name,
      country: post.recipient?.country ? post.recipient?.country : "N/A",
      weight_upper: post.weight_upper,
      weight_lower: post.weight_lower,
      weight_unit: post.weight_unit,
      type: post.type,

      barcode: post.barcode === null ? "N/A" : post.barcode,
      service_name: post.service_name,
      created_at: format(new Date(post.created_at), "dd-MM-yyyy HH:mm"),
      updated_at: format(new Date(post.updated_at), "dd-MM-yyyy HH:mm"),
    }));

    // console.log("postTableData",postTableData);

    
    return {
      status: "success",
      message: "post get success",
      pagination: pagination_data,
      data: postTableData
    };

  }


  catch (error: any) {
    console.log("error", error.message);
    return {
      status: "failed",
      message: "post get failed",
      pagination: null,
      data: []
    };
  }
};

export const useAdminPosts = (token: string,queryParams: OrderQueryParams) => {
 return useQuery({
    queryKey: ["orders", queryParams],
    queryFn: () => getAdminPosts(token, queryParams)
  });
};
