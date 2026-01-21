import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import { EmblaOptionsType } from 'embla-carousel'
import { Post } from "@/lib/store/post/types";
import { get_post } from "@/lib/store/post/actions";
import EmblaCarousel from "@/src/components/Carousal/EmblaCarousel";
import ServiceCards from "@/src/components/Home/ServiceCards";
import { VerifiedUser, verify_cookies } from "@/lib/utils/verifyCookie";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import { initialPost } from "@/lib/store/post/store";
import { get_lang_cookie } from "@/lib/store/user/actions";
import NavBar from "../components/Navbar";
import { PageProps } from "@/lib/store/common/types";


export default async function Home({ searchParams }: PageProps) {
  let user: VerifiedUser | null = await verify_cookies()
  let verified = false
  if (user) {
    verified = true
  }
  let lang: Locale = await get_lang_cookie()
  const { login, common, service, home } = await getDictionary(lang);

  let resolvedSearchParams = await searchParams;
  let post: Post
  const post_id = resolvedSearchParams?.post
  let has_valid_post = checkValidNumber(post_id)
  if (!post_id || post_id == "new" || !has_valid_post) {
    // console.log("no post id query params", post_id)
    post = initialPost
  } else {
    // fetch existing post by id
    // console.log("has post id query params layout page", post_id)
    post = await get_post(`${post_id}`)
  }
  // console.log("post in layout page -> ", post)



  const OPTIONS: EmblaOptionsType = {
  }

  const SLIDES = [
    "/static/banners/letter.svg",
    "/static/banners/document.svg",
    "/static/banners/parcel.svg",
    "/static/banners/speed-post.svg",
    "/static/banners/iap.svg",
    "/static/banners/surface-parcel.svg",
  ]

  return (

    <div className="relative">
      <NavBar />
      <div>
        <div className="w-full flex justify-center items-center">
          <div className="ss:w-[100vw] xxs:w-[100vw] xs:w-[450px] sm:w-[500px] md:w-[600px] lg:w-[800px] mb-2">
            <EmblaCarousel slides={SLIDES} options={OPTIONS} />
            <ServiceCards
              lang={lang}
              homeLocale={home}
              authenticated={verified}
              loginLocale={login}
              commonLocale={common}
            />
          </div>


        </div>
      </div>
    </div>

  );
}
