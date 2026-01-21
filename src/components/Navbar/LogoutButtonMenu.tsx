"use client"

import { log_out } from "@/lib/store/user/actions";
import { Button } from "@heroui/react";





const LogoutButtonMenu = ({ btn_name }: { btn_name: string }) => {



    return (
        <Button color="success" size="lg" className="w-full text-white text-md" onPress={() => log_out()}>
            <p>{btn_name}</p>

        </Button>
    );
};

export default LogoutButtonMenu;
