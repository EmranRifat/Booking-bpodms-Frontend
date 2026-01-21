"use server"

import { createCartDB } from "@/lib/http/cart/createCart"
import { initialCartState } from "./store"
import { Cart, CartItemStoreRequest, CartStoreRequest, DeliveryType, } from "./types"
import { createCartItemDB } from "@/lib/http/cart/createCartItem"
import fetchCart from "@/lib/http/cart/fetchCart"
import { Post } from "../post/types"
import fetchPost from "@/lib/http/post/fetchPost"
import fetchCarts from "@/lib/http/cart/fetchCarts"


export const get_cart = async (cart_id: number): Promise<Cart> => {

  const cart_res = await fetchCart(cart_id)
  console.log("cart res", cart_res.data?.items)

  let cart: Cart = cart_res.data ? cart_res.data : initialCartState
  if (cart_res.status == "success" && cart_res.data) {
    // get cart delivery
    // get cart item posts
    let posts: Post[] = []
    // console.log("loop over items and fetch post and add to cart state")
    for (let k = 0; k < cart.items?.length; k++) {
      const post_res = await fetchPost(`${cart.items[k].post_id}`)
      // console.log("loop over items and fetch post and add to cart state 2", post_res)
      if (post_res.status == "success" && post_res.data) {
        posts.push(post_res.data)
      }

    }
    cart.posts = posts
    cart.deliveryType = DeliveryType["SELF"]
    cart.deliveryInstruction = ""
  }


  return cart
}

export const get_carts = async (): Promise<Cart[]> => {

  const cart_res = await fetchCarts()
  console.log("carts res action", cart_res)

  let cart: Cart[] = cart_res.data ? cart_res.data : [initialCartState]
  // if (cart_res.status == "success" && cart_res.data) {
  // get cart delivery
  // get cart item posts
  // let posts: Post[] = []
  // console.log("loop over items and fetch post and add to cart state")
  // for (let k = 0; k < cart.items?.length; k++) {
  //   const post_res = await fetchPost(`${cart.items[k].post_id}`)
  //   // console.log("loop over items and fetch post and add to cart state 2", post_res)
  //   if (post_res.status == "success" && post_res.data) {
  //     posts.push(post_res.data)
  //   }

  // }
  // cart.posts = posts
  // cart.deliveryType = DeliveryType["SELF"]
  // cart.deliveryInstruction = ""
  // }


  return cart
}



export const create_cart = async (cart: CartStoreRequest): Promise<number | null> => {
  let cart_id: number | null = null
  const cart_response = await createCartDB(cart)
  if (cart_response.status == "success" && cart_response.data) {
    cart_id = cart_response.data.id
  }
  return cart_id
}

export const add_items_to_cart = async (cart_id: number, post_id: number): Promise<boolean> => {
  let cartItemStoreRequest: CartItemStoreRequest = {
    cart_id: cart_id,
    post_id: post_id,
    quantity: "1",
    status_active: 1,
    is_delete: 0
  }
  const cart_item_response = await createCartItemDB(cartItemStoreRequest)
  if (cart_item_response.status == "success" && cart_item_response.data) {
    return true
  } else {
    return false
  }
}
