"use client"
import React, { useEffect } from 'react'
import { Player, Controls } from '@lottiefiles/react-lottie-player';
import { Button } from '@heroui/react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/router';


const PaymentSuccessComponent = () => {
    const router = useRouter()



    useEffect(() => {


    }, [])

    const handleOrderTracking = () => {
        router.push("/order_tracking")
    }

    const handleNewPostClick = () => {
        // dispatch({ type: PostActions.ADD_NEW_POST })
        router.push("/")
    }
    return (
        <motion.div
            className="m-1 w-full"
            key="prebooking"
            // transition={{ ease: "easeInOut" }}
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
        >

            <div className='flex flex-col justify-center items-center'>
                <Player
                    autoplay
                    loop
                    src="/static/animations/success.json"
                    style={{ height: '50px', width: '50px' }}
                />
                <p className='my-4 text-center text-md font-bold'>Payment Successful</p>
                <p className='text-center text-sm'>Dear User, We have successfully recieved your payment. Your order will be delivered within 2 days.</p>
                <p className='text-center text-sm'>If you face any problem open a support ticket at <span>https://online.bpodms.gov.bd/support</span></p>
                <p className='text-center text-sm'>Or you can dial 16754 to talk to customer support.</p>
                <div className='flex gap-4 my-4'>
                    <Button color='success' onClick={handleNewPostClick}>Continue</Button>

                    {/* <Button color='success' onClick={handleOrderTracking}>Track Order</Button> */}


                </div>

            </div>
        </motion.div>

    )
}


export default PaymentSuccessComponent