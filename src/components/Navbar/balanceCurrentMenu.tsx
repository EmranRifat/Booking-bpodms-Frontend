"use client"

import { useCheckBalance } from "@/lib/hooks/checkBalance";
import Cookies from "js-cookie";
import { usePathname } from "next/navigation";


const BalanceCurrentMenu = () => {
    const pathname = usePathname()
    let {
        isLoading: isDistrictLoading,
        isFetching: isDistrictFetching,
        isError: isDistrictError,
        data: balanceData,
        error: districtError,
    } = useCheckBalance(Cookies.get('access') || "");
    // console.log("balanceData", balanceData)
    // check if pathename has printing in it



    function checkBalance(str: string): number {
        // Parse the string to a float number
        let number = parseFloat(str);
        // Check if the parsed number is not a number (NaN)
        if (isNaN(number)) {
            return 0
        }
        return number;
    }

    function checkPrintingRoute(pathname: string): boolean {
        return pathname.includes("printing")
    }

    return (
        <div className="flex font-[kalpurush] text-xl gap-1">
            {(balanceData && checkBalance(balanceData.amount) && checkPrintingRoute(pathname)) ? <><p>{balanceData.amount}</p><p>৳</p></> : ""}

        </div>
    );
};

export default BalanceCurrentMenu;
