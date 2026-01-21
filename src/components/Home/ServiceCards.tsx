"use client"

import { Card, CardBody, useDisclosure } from "@heroui/react"
import { Player, Controls } from "@lottiefiles/react-lottie-player";
import { useRouter } from "next/navigation";
import { Locale } from "@/dictionaries/dictionaty";
import { HomeLocale, CommonLocale, LoginLocale } from "@/dictionaries/types";
import LoginModal from "../Modal/LoginModal";


export default function ServiceCards({ lang, homeLocale, authenticated, loginLocale, commonLocale }: { lang: Locale, authenticated: boolean, homeLocale: HomeLocale, loginLocale: LoginLocale, commonLocale: CommonLocale }) {

    const { isOpen, onOpen, onClose } = useDisclosure();
    const router = useRouter()

    const handleServiceCardClick = () => {
        // console.log("authenticated", authenticated)

        if (!authenticated) {
            onOpen()
        } else {
            router.push(`/service?post=new`)
        }
    }

    const handleRateCardClick = () => {
        router.push(`/mashul`)
    }

    const handleAddressCardClick = () => {
        // console.log("authenticated", authenticated)

        if (!authenticated) {
            onOpen()
        } else {
            router.push(`/addresses`)
        }
    }

    const handleOrdersCardClick = () => {
        // console.log("authenticated", authenticated)

        if (!authenticated) {
            onOpen()
        } else {
            router.push(`/orders`)
        }
    }

    return (
        <div className="flex lg:flex-nowrap md:flex-nowrap sm:flex-wrap xs:flex-wrap xxs:flex-wrap ss:flex-wrap">
            <Card
                isBlurred
                className="m-2 ss:w-[45%] ss:h-32 xxs:w-[45%] xxs:h-36 xs:w-[45%] xs:h-40 sm:w-[46%] sm:h-52 md:w-44 md:h-44 lg:w-52 lg:h-52 rounded-md dark:bg-postDarkest"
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
                        {homeLocale.service}
                    </p>
                </CardBody>
            </Card>

            <Card
                isBlurred
                className="m-2 ss:w-[45%] ss:h-32 xxs:w-[45%] xxs:h-36 xs:w-[45%] xs:h-40 sm:w-[46%] sm:h-52 md:w-44 md:h-44 lg:w-52 lg:h-52 rounded-md dark:bg-postDarkest"
                isPressable
                onPress={handleRateCardClick}
            >
                <CardBody className="flex flex-col justify-end items-center overflow-hidden">

                    <Player
                        autoplay
                        loop
                        src="/static/animations/rate-calculation.json"
                        className="lg:w-[60px] lg:h-[60px] md:w-[50px] md:h-[50px] sm:w-[60px] sm:h-[60px] xs:w-[50px] xs:h-[50px] xxs:w-[40px] xxs:h-[40px] ss:w-[35px] ss:h-[35px]"
                    />
                    <p className="lg:mt-10 lg:mb-6 md:mb-4 md:mt-6 sm:mb-3 sm:mt-10 xs:mb-2 xs:mt-10 xxs:mb-1 xxs:mt-2 ss:mb-1 ss:mt-2 text-xl text-black dark:text-white">
                        {homeLocale.rate_calculation}
                    </p>
                </CardBody>
            </Card>

            {authenticated && <Card
                isBlurred
                className="m-2 ss:w-[45%] ss:h-32 xxs:w-[45%] xxs:h-36 xs:w-[45%] xs:h-40 sm:w-[46%] sm:h-52 md:w-44 md:h-44 lg:w-52 lg:h-52 rounded-md dark:bg-postDarkest"
                isPressable
                onPress={handleAddressCardClick}
            >
                <CardBody className="flex flex-col justify-end items-center overflow-hidden">

                    <Player
                        autoplay
                        loop
                        src="/static/animations/contact-address.json"
                        className="lg:w-[60px] lg:h-[60px] md:w-[50px] md:h-[50px] sm:w-[60px] sm:h-[60px] xs:w-[50px] xs:h-[50px] xxs:w-[40px] xxs:h-[40px] ss:w-[35px] ss:h-[35px]"
                    />
                    <p className="lg:mt-10 lg:mb-6 md:mb-4 md:mt-6 sm:mb-3 sm:mt-10 xs:mb-2 xs:mt-10 xxs:mb-1 xxs:mt-2 ss:mb-1 ss:mt-2 text-xl text-black dark:text-white">
                        {homeLocale.addresses}
                    </p>
                </CardBody>
            </Card>}
            {authenticated && <Card
                isBlurred
                className="m-2 ss:w-[45%] ss:h-32 xxs:w-[45%] xxs:h-36 xs:w-[45%] xs:h-40 sm:w-[46%] sm:h-52 md:w-44 md:h-44 lg:w-52 lg:h-52 rounded-md dark:bg-postDarkest"
                isPressable
                onPress={handleOrdersCardClick}
            >
                <CardBody className="flex flex-col justify-end items-center overflow-hidden">

                    <Player
                        autoplay
                        loop
                        src="/static/animations/order-list.json"
                        className="lg:w-[60px] lg:h-[60px] md:w-[50px] md:h-[50px] sm:w-[60px] sm:h-[60px] xs:w-[50px] xs:h-[50px] xxs:w-[40px] xxs:h-[40px] ss:w-[35px] ss:h-[35px]"
                    />
                    <p className="lg:mt-10 lg:mb-6 md:mb-4 md:mt-6 sm:mb-3 sm:mt-10 xs:mb-2 xs:mt-10 xxs:mb-1 xxs:mt-2 ss:mb-1 ss:mt-2 text-xl text-black dark:text-white">
                        {homeLocale.orders}
                    </p>
                </CardBody>
            </Card>}
            <LoginModal
                lang={lang}
                isOpenModal={isOpen}
                onClose={onClose}
                redirect_to={"/recipient"}
                commonLocale={commonLocale}
                loginLocale={loginLocale}
            />

        </div>



    )
}