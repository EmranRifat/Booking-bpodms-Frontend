
import { get_steps } from "@/lib/store/step/store";
import { get_lang_cookie } from "@/lib/store/user/actions";
import MotionDiv from "@/src/components/common/MotionDiv";
import NavBar from "@/src/components/Navbar";
import { Card } from "@heroui/react";

export default async function BookingLayout({
    children
}: {
    children: React.ReactNode
}) {
    let lang = await get_lang_cookie()
    // const { common } = await getDictionary(params.lang)
    const steps = await get_steps()


    return (
        <>
            <NavBar />
            <div className={`flex justify-center items-center`}>
                <div className="flex ss:w-[100vw] xxs:w-[100vw] xs:w-[450px] sm:w-[500px] md:w-[600px] lg:w-[800px]">
                    <div className={`flex justify-center items-start relative w-full cards-container`}>
                        <div className="flex justify-center items-start">
                            <Card className='ss:w-[100vw] xxs:w-[100vw] xs:w-[450px] sm:w-[500px] md:w-[600px] lg:w-[800px]' shadow='lg'>
                                <MotionDiv>{children}</MotionDiv>
                            </Card>
                        </div>

                    </div>
                </div>
            </div>
        </>
    )
}


