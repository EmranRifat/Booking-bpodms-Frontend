"use client"

import { Card, CardBody, useDisclosure } from "@heroui/react"
import { Player, Controls } from "@lottiefiles/react-lottie-player";
import { useRouter } from "next/navigation";
import { Locale } from "@/dictionaries/dictionaty";
import { CommonLocale, LoginLocale } from "@/dictionaries/types";
import LoginModal from "../Modal/LoginModal";
import { TfiPlus } from "react-icons/tfi";


export default function ServiceCard({ lang, name, authenticated, loginLocale, commonLocale }: { lang: Locale, name: string, authenticated: boolean, loginLocale: LoginLocale, commonLocale: CommonLocale }) {

    const { isOpen, onOpen, onClose } = useDisclosure();
    const router = useRouter()

    const handleServiceCardClick = () => {
        console.log("authenticated", authenticated)

        if (!authenticated) {
            onOpen()
        } else {
            router.push("/service?post=new")
        }
    }

    return (
        <>
            <Card
                isBlurred
                className="m-2 ss:w-full xxs:w-38 xxs:h-38 ss:h-36 xs:w-44 xs:h-44 sm:w-52 sm:h-52  md:w-44 md:h-44 lg:w-52 lg:h-52 rounded-md dark:bg-postDarkest"
                isPressable
                onPress={handleServiceCardClick}
            >
                <CardBody className="flex flex-col justify-between items-center overflow-hidden">

                    <Player
                        autoplay
                        loop
                        src="/static/animations/delivery-green-plus.json"
                        className="lg:w-[110px] lg:h-[110px] md:w-[110px] md:h-[110px] sm:w-[110px] sm:h-[110px] xs:w-[90px] xs:h-[90px] xxs:w-[65px] xxs:h-[65px] ss:w-[65px] ss:h-[65px]"
                    />

                    <p className="ss:mb-1 xxs:mb-1 xs:mb-2 sm:mb-3 md:mb-4 lg:mb-6 text-xl text-black dark:text-white">
                        {name}
                    </p>
                </CardBody>
            </Card>
            <LoginModal
                lang={lang}
                isOpenModal={isOpen}
                onClose={onClose}
                redirect_to={"/recipient"}
                commonLocale={commonLocale}
                loginLocale={loginLocale}
            />


        </>



    )
}