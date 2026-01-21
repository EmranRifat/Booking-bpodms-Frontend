"use client";

import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";
import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Player } from "@lottiefiles/react-lottie-player";
import { Locale } from "@/dictionaries/dictionaty";
import { Order, OrderItem } from "@/lib/store/order/types";
import { Post } from "@/lib/store/post/types";
import { AnyNode } from "postcss";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import { Cart } from "@/lib/store/cart/types";
import { CommonLocale } from "@/dictionaries/types";

export interface FloatingCartProps {
  lang: Locale,
  commonLocale: CommonLocale;
  cart: Cart;
}

//   const { cart_id, order_id, cart_total, cart_items } = useCartDetails();

export default function FloatingCart({ lang, cart, commonLocale }: FloatingCartProps) {
  const router = useRouter();
  const [postCostCollapsed, setPostCostCollapsed] = React.useState(true);
  const searchParams = useSearchParams();

  // // console.log("final cart ----> ", cart)

  const handlePostCostCollapsing = () => {
    setPostCostCollapsed(!postCostCollapsed);
  };

  const calculateCartTotal = () => {
    let total_cost = 0;
    for (let i = 0; i < cart.items?.length; i++) {
      total_cost += cart.items[i].post.total_cost
    }
    // console.log("total_cost", total_cost)
    return total_cost;
  };

  let cart_id = checkValidNumber(searchParams.get("cart"))
    ? searchParams.get("cart")
    : "new";

  let order_id = checkValidNumber(searchParams.get("order"))
    ? searchParams.get("order")
    : "new";


  const handleCartClick = () => {

    router.push(`/cart?cart=${cart.id}`);

  };


  return (
    <div className="cursor-pointer  text-postDarkest dark:text-postLightest" onClick={handleCartClick}>
      <div className="flex flex-col justify-center rounded-tl items-center bg-pdfLightHover  dark:bg-postDarkest px-4  py-2">
        <Player
          autoplay
          loop
          src="/static/animations/cart.json"
          style={{ height: "50px", width: "50px" }}
        />
        <p className="mt-2 text-postDarkest dark:text-postLight">{lang == 'bn' ? `${e_to_b(`${cart.items?.length}`)} ${commonLocale.articles}` : `${cart.items?.length} ${cart.items?.length == 1 ? commonLocale.articles.slice(0, -1) : commonLocale.articles}`}</p>
      </div>

      <div className="p-1 rounded-bl bg-postLight dark:bg-postGreenLight">
        <p className="text-center text-postDarkest dark:text-postLight">{lang == 'bn' ? `${commonLocale.tk} ${e_to_b(`${calculateCartTotal()}`)}` : `${calculateCartTotal()} ${commonLocale.tk}`}</p>
      </div>
    </div>
  );
}
