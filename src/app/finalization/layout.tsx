
import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import fetchActiveCart from "@/lib/http/cart/fetchActiveCart";
import { get_additional_services } from "@/lib/store/additional_service/actions";
import { AdditionalServiceState } from "@/lib/store/additional_service/types";
import { get_services } from "@/lib/store/service/actions";
import { ServiceState } from "@/lib/store/service/types";
import { get_steps } from "@/lib/store/step/store";
import { get_lang_cookie } from "@/lib/store/user/actions";
import NavBar from "@/src/components/Navbar";
import StepBar from "@/src/components/StepBar/StepBar";
import FloatingCartComponent from "@/src/components/common/FloatingCartComponent";
import FloatingPostCostComponent from "@/src/components/common/FloatingPostCostComponent";
import MotionDiv from "@/src/components/common/MotionDiv";
import { Card } from "@heroui/react";
import { redirect } from "next/navigation";

export default async function BookingLayout({
    children
}: {
    children: React.ReactNode
}) {
    let lang = await get_lang_cookie()
    const { common, service } = await getDictionary(lang)
    const steps = await get_steps()
    // // console.log("steps", steps)
    const services: ServiceState | null = await get_services()
    const additional_services: AdditionalServiceState | null = await get_additional_services()



    return (


        <>
            <NavBar />
            <div className={`flex justify-center items-center`}>
                <div className="flex ss:w-[100vw] xxs:w-[100vw] xs:w-[450px] sm:w-[500px] md:w-[600px] lg:w-[800px]">
                    <div className={`flex justify-center items-start relative w-full p-1 cards-container`}>

                        <div className="flex justify-center items-start">
                            <Card className='ss:p-1 ss:w-[100vw] xxs:w-[100vw] xs:w-[450px] sm:w-[500px] md:w-[600px] lg:w-[800px]' shadow='lg'>

                                <div className='mt-3'>
                                    <StepBar steps={steps} lang={lang} currentStep={2} />

                                    <MotionDiv>{children}</MotionDiv>





                                </div>


                            </Card>


                        </div>


                    </div>
                </div>
            </div>


            <FloatingCartComponent lang={lang} serviceLocale={service} commonLocale={common} />
            <FloatingPostCostComponent additional_services={additional_services} services={services || {}} lang={lang} serviceLocale={service} commonLocale={common} />


        </>


    )
}


