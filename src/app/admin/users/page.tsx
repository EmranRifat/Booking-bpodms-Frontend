import { Link } from "@heroui/react";
import { get_lang_cookie } from "@/lib/store/user/actions";
import BPOUserTableData from "@/src/components/BPOTableContainer/BPOUserTable";


const page = async () => {
  let lang = await get_lang_cookie();

  return (
     <div className="h-full w-[100%] dark:bg-postDarker bg-white overflow-hidden  rounded-md md:m-2">
      <div className="flex flex-wrap w-full">


        <div className="flex flex-col w-full">
          <BPOUserTableData />

        </div>

      </div>


    </div>
  );
};

export default page;