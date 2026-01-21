import { useMutation } from "@tanstack/react-query";

interface ErrorResponse {
    message: string;
}


const deletePerson = async (token: string, person_id: number): Promise<boolean> => {
    console.log("deletePerson called", person_id);

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/persons-delete/${person_id}`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
                'Content-Type': 'application/json'
            },
        });

        // console.log("response data --->", response);

        const data = await response.json();
        console.log("response json --->", data);

        if (response.status === 401) {
            return false
        }
        if (data.length === 0) {
            return false
        }


        return true

    }
    catch (error: any) {
        // console.log("error", error.message);
        // Handle error as needed
        const errorResponse: ErrorResponse = {
            message: error.message,
        };
        return false
    }

};


export const useDeletePerson = (token: string, person_id: number) => {
    return useMutation({ mutationFn: () => deletePerson(token, person_id) })
}
