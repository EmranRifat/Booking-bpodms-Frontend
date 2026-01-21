
'use client'

import { FC } from 'react'
import { Locale } from '@/dictionaries/dictionaty'
import { Player } from '@lottiefiles/react-lottie-player'
import { Badge } from '@heroui/react'
import { useRouter } from "next/navigation";
import { Cart } from '@/lib/store/cart/types'

type Props = {
    lang: Locale,
    activeCart: Cart
}

const CartBadge: FC<Props> = ({ lang, activeCart }) => {
    const router = useRouter()

    const handleCartIconClick = () => {
        console.log("Cart Icon Clicked")
        router.push(`/cart?cart=${activeCart?.id}`);
    }

    return (
        <div onClick={handleCartIconClick}>
            <Badge content={activeCart?.items.length} shape="circle" color="danger">
                <Player
                    autoplay
                    loop
                    src="/static/animations/cart-badge.json"
                    style={{ height: '30px', width: '30px' }}
                />
            </Badge>
        </div>


    )
}

export default CartBadge