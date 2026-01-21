import { useQuery } from "@tanstack/react-query";
import { AdminPersonData, FetchAdminPersonsResponseWrapper } from "@/lib/store/admin/types";
import { format } from "date-fns";
import { Span } from "next/dist/trace";
import { OrderQueryParams, PaginationData } from "@/lib/store/order/types";

const getAdminPersons = async (token: string, queryParams: OrderQueryParams): Promise<FetchAdminPersonsResponseWrapper> => {
  // console.log("token_fetch ==>>", token);

  let url = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/persons/`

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

    // console.log("person response --->", response);

    if (response.status === 401) {
      return {
        status: "failed",
        message: "person get failed",
        pagination: null,
        data: []
      };
    }

    const persons = await response.json();
    console.log("person res data ==>>", persons);

    if (persons.data.length === 0) {
      return {
        status: "failed",
        message: "Admin person get failed",
        pagination: null,
        data: []
      };
    }

    let pagination_data: PaginationData = {
      first_page_url: persons.first_page_url,
      last_page_url: persons.last_page_url,
      next_page_url: persons.next_page_url,
      per_page: persons.per_page,
      current_page: persons.current_page,
      prev_page_url: persons.prev_page_url,
      total: persons.total
    }

    const personTableData: AdminPersonData[] = persons?.data.map((person: any) => ({
      id: person?.id,
      name: person?.name,
      title: person?.title,
      email: person?.email ? person?.email : "N/A",
      division: person.division ? person.division : "N/A",
      division_id: person.division_id,
      district: person.district,
      district_id: person.district_id,
      police_station: person.police_station,
      police_station_id: person.police_station_id,
      post_office: person.post_office,
      post_office_id: person.post_office_id,
      country: person.country ? person.country : "N/A",
      country_id: person.country_id,
      zone: person.zone,
      zone_id: person.zone_id,
      user_id: person.user_id,
      address: person.address,
      address_type: person.address_type,
      start_time: person.start_time,
      end_time: person.end_time?.data,
      start_date: person.start_date?.date?.month?.time,
      end_date: person.end_date,
      phone: person?.phone,
      person_type: person.person_type,
      status_active: person.status_active,
      is_delete: person.is_delete,
      created_at: format(new Date(person.created_at), "dd-MM-yyyy HH:mm"),
      updated_at: format(new Date(person.updated_at), "dd-MM-yyyy HH:mm"),

    }));

    // console.log("personTableData ==>>",personTableData);

    return {
      status: "success",
      message: "person get success",
      pagination: pagination_data,
      data: personTableData
    };

  }


  catch (error: any) {
    console.log("error", error.message);
    return {
      status: "failed",
      message: "person get failed",
      pagination: null,
      data: []
    };
  }
};

export const useAdminPersons = (
  token: string,
  queryParams: OrderQueryParams) => {

  return useQuery({
    queryKey: ["persons", queryParams],
    queryFn: () => getAdminPersons(token, queryParams)
  });
};
