
import React from 'react'

import { Card } from '@heroui/react';

import { getDictionary } from '@/dictionaries/dictionaty';
import PaymentSuccessComponent from '@/src/components/payment/PaymentSuccessComponent';
import { get_lang_cookie } from '@/lib/store/user/actions';


const PaymentSuccess = async () => {
    let lang = await get_lang_cookie()
    const { login, common } = await getDictionary(lang)



    return (
        <div className="relative w-full flex justify-center items-center">
            <Card className='m-2 xxs:w-[400px] xs:w-[450px] sm:w-[500px] md:w-[500px] lg:w-[500px]' shadow='lg'>
                <div className="shadow-three px-12 py-16">

                    <PaymentSuccessComponent />

                </div>
            </Card>
        </div>

    );
};

export default PaymentSuccess;