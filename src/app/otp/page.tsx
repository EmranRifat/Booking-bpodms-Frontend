import React from 'react'

import Image from "next/image";
import Link from 'next/link';
import { Card } from '@heroui/react';

import { getDictionary } from '@/dictionaries/dictionaty';
import { cookies } from 'next/headers';
import { UserRegisterOtpData } from '@/lib/store/user/types';
import OtpForm from '@/src/components/Forms/OtpForm';
import { get_lang_cookie } from '@/lib/store/user/actions';

const Otp = async () => {
    let cookieStore = await cookies()
    let lang = await get_lang_cookie()
    const { login, common } = await getDictionary(lang)

    let temp_data: UserRegisterOtpData = {
        password: "",
        phone: "",
        repassword: ""
    }

    const temp_data_cookie = cookieStore.get("temp_data")
    // console.log("temp_data_cookie", temp_data_cookie)
    if (temp_data_cookie && temp_data_cookie.value && temp_data_cookie.value.length) {
        try {
            // parse temp json
            temp_data = JSON.parse(temp_data_cookie.value)
        } catch (err) {
            // console.log("json parsing error")
        }

    }

    // console.log("temp_data", temp_data)

    return (
        <div className="relative w-full flex justify-center items-center">
            <Card className='m-2 xxs:w-[400px] xs:w-[450px] sm:w-[500px] md:w-[500px] lg:w-[500px]' shadow='lg'>
                <div className="shadow-three px-12 py-16">

                    <div className='mb-3 w-full flex justify-center items-center'>
                        <Image
                            src="/static/images/logo/logo-icon.svg"
                            alt="logo"
                            width={100}
                            height={100}
                            className="dark:hidden"
                        />
                        <Image
                            src="/static/images/logo/logo-icon-dark.svg"
                            alt="logo"
                            width={100}
                            height={100}
                            className="hidden dark:block"
                        />
                    </div>

                    <h3 className="mb-3 text-center text-2xl font-bold text-black dark:text-white sm:text-3xl">
                        {login.title}
                    </h3>
                    <p className="mb-5 text-center text-base font-medium text-black">
                        {login.subtitle_registration}
                    </p>



                    <OtpForm lang={lang} loginLocale={login} commonLocale={common} temp_data={temp_data} />
                    <p className="text-center text-base font-medium text-black">
                        {login.already_using_bangladesh_post}

                        <Link href={"/login"}>
                            <button className="text-primary hover:underline">
                                {login.login_label}
                            </button>
                        </Link>
                    </p>

                </div>
            </Card>
        </div>

    );
};

export default Otp;