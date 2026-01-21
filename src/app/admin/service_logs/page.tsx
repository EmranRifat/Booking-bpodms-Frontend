import { Link } from "@heroui/react";
import { Locale } from "@/dictionaries/dictionaty";
import { get_lang_cookie } from "@/lib/store/user/actions";
import BPOServiceLogsTableData from "@/src/components/BPOTableContainer/BPOServiceLogsTable";





const page = async () => {
  let lang = await get_lang_cookie();
  return (
    <div className="h-full w-[100%] dark:bg-postDarker bg-white overflow-hidden  rounded-md md:m-2">
      <div className="flex flex-wrap w-full">


        <div className="flex flex-col w-full">


          {/* <TableWrapper /> */}

        <BPOServiceLogsTableData/>
        </div>

      </div>


    </div>
  );
};

export default page;