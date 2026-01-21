/** @type {import('next').NextConfig} */
const withPWA = require("@ducanh2912/next-pwa").default({
    dest: "public",
    cacheOnFrontEndNav: true,
    aggressiveFrontEndNavCaching: true,
    reloadOnOnline: true,
    swcMinify: true,
    disable: false,

});



const nextConfig = {
    // async headers() {
    //     return [
    //         {

    //             source: '/(.*)',
    //             headers: [
    //                 { key: 'Access-Control-Allow-Credentials', value: 'true' },
    //                 { key: 'Access-Control-Allow-Origin', value: '*' }, // allow all origins
    //                 { key: 'Access-Control-Allow-Methods', value: 'GET,OPTIONS,PATCH,DELETE,POST,PUT' },
    //                 { key: 'Access-Control-Allow-Headers', value: 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version' },
    //             ],
    //         },
    //     ]
    // },
}



module.exports = withPWA(nextConfig);
