
import { get_lang_cookie } from "@/lib/store/user/actions";
import BPOCustomerTableData from "@/src/components/BPOTableContainer/BPOCustomerTable";



const page = async () => {
  let lang = await get_lang_cookie();
  return (
    <div className="h-full w-[100%] dark:bg-postDarker bg-white overflow-hidden  rounded-md md:m-2">
      <div className="flex flex-wrap w-full">


        <div className="flex flex-col w-full">
          {/* <AdminPaymentTable lang={lang}/> */}<BPOCustomerTableData/>
        </div>

      </div>


    </div>
  );
};

export default page;