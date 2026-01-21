import { useQuery } from "@tanstack/react-query";
import { AdminUserData, FetchAdminUserResponseWrapper, PaginationData } from "@/lib/store/admin/types";
import { format } from "date-fns";
import { TableQueryParams } from "@/lib/store/common/types";
import { OrderQueryParams } from "@/lib/store/order/types";




const getAdminUsers = async (token: string,queryParams: OrderQueryParams): Promise<FetchAdminUserResponseWrapper> => {
  
  let url = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/user`
  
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

    if (!response.ok) {
      return {
        status: "failed",
        message: "User get failed",
        pagination: null,
        data: [],
      };
    }

    const users = await response.json();
    console.log("User response data ==>>", users);

    if (!users.data || users.data.length === 0) {
      return {
        status: "failed",
        message: "Admin user get failed",
        pagination: null,
        data: [],
      };
    }

    const pagination_data: PaginationData = {
      first_page_url: users.first_page_url,
      last_page_url: users.last_page_url,
      next_page_url: users.next_page_url,
      per_page: users.per_page,
      current_page: users.current_page,
      prev_page_url: users.prev_page_url,
      total: users.total,
    };

    const userTableData: AdminUserData[] = users.data.map((user: any) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      phone_verified: user.phone_verified,
      nid_front_page: user.nid_front_page ? user.nid_front_page : "N/A",
      nid_back_page: user.nid_back_page ? user.nid_back_page : "N/A",
      user_type: user.user_type,
      user_role: user.user_role,
      email_verified: user.email_verified,
      language: user.language,
      status_active: user.status_active,
      is_delete: user.is_delete,
      created_at: format(new Date(user.created_at), "dd-MM-yyyy HH:mm"),
      updated_at: format(new Date(user.updated_at), "dd-MM-yyyy HH:mm"),
    }));

    return {
      status: "success",
      message: "User get success",
      pagination: pagination_data,
      data: userTableData,
    };
  } 
    catch (error: any) {
    console.log("Error fetching users:", error.message);
    return {
      status: "failed",
      message: "User get failed",
      pagination: null,
      data: [],
    };
  }
};


export const useAdminUsers = (
  token: string,
  queryParams: OrderQueryParams
) => {
  return useQuery({
    queryKey: ["adminUsers", queryParams],
    queryFn: () => getAdminUsers(token, queryParams),
    enabled: !!token, 
  });
};



