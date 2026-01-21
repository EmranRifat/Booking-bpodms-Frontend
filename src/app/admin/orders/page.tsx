import { Link } from "@heroui/react";
import { get_lang_cookie } from "@/lib/store/user/actions";
import { getDictionary } from "@/dictionaries/dictionaty";
import BPOOrderTableData from "@/src/components/BPOTableContainer/BPOOrderTable";


const page = async () => {
  let lang = await get_lang_cookie()
  const { service, address, common, printing } = await getDictionary(lang)
  return (
    <div className="h-full w-[100%] dark:bg-postDarker bg-white overflow-hidden  rounded-md md:m-2">
      <div className="flex flex-wrap w-full">


        <div className="flex flex-col w-full">
          <BPOOrderTableData />

        </div>

      </div>


    </div>
  );
};

export default page;