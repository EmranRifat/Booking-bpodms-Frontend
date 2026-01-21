
import {
    Button,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    Select,
    SelectItem,
    Selection,
} from "@heroui/react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { MdPrint } from "react-icons/md";
import Image from "next/image";
import { PanInfo, motion, useMotionValue, useMotionValueEvent, useTransform } from "framer-motion";
import html2canvas from "html2canvas";
import { Post } from "@/lib/store/post/types";
import { Order, OrderItem } from "@/lib/store/order/types";
import {
    AddressLocale,
    CommonLocale,
    PrintingLocale,
} from "@/dictionaries/types";
import {
    Envelope,
    EnvelopeStoreRequest,
    EnvelopeType
} from "@/lib/store/envelope/types";
import Barcode from "react-barcode";
import { ToastContainer, toast } from "react-toastify";
import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";
import { createEnvelopeDB } from "@/lib/http/envelope/createEnvelope";

interface PrintComponentProps {
    post: Post;
    orderItem: OrderItem;
    initialEnvelope: Envelope;
    addressLocale: AddressLocale;
    printingLocale: PrintingLocale;
    commonLocale: CommonLocale;
    envelopeTypes: EnvelopeType[];
}

export default function PrintComponent({
    post,
    initialEnvelope,
    orderItem,
    addressLocale,
    printingLocale,
    commonLocale,
    envelopeTypes,
}: PrintComponentProps) {
    // Independent motion values



    const [activeEnvelopeName, setActiveEnvelopeName] = React.useState<Selection>(
        new Set([envelopeTypes[0].name])
    );
    const [loading, setLoading] = useState(false);
    const [envelope, setEnvelope] = useState<Envelope>({ ...initialEnvelope });
    const [activeEnvelopeIndex, setActiveEnvelopeIndex] = useState<number>(0);

    const [recipientFontSize, setRecipientFontSize] = useState(14);
    const [senderFontSize, setSenderFontSize] = useState(14);

    const constraintsRef = useRef<HTMLDivElement>(null);

    const recipientX = useMotionValue(0);
    const recipientY = useMotionValue(0);
    const senderX = useMotionValue(0);
    const senderY = useMotionValue(0);
    const barcodeX = useMotionValue(0);
    const barcodeY = useMotionValue(0);


    const recipientPositionX = useTransform(recipientX, (value) => value - (constraintsRef.current?.offsetLeft || 0));
    const recipientPositionY = useTransform(recipientY, (value) => value - (constraintsRef.current?.offsetTop || 0));
    const senderPositionX = useTransform(senderX, (value) => value - (constraintsRef.current?.offsetLeft || 0));
    const senderPositionY = useTransform(senderY, (value) => value - (constraintsRef.current?.offsetTop || 0));
    const barcodePositionX = useTransform(barcodeX, (value) => value - (constraintsRef.current?.offsetLeft || 0));
    const barcodePositionY = useTransform(barcodeY, (value) => value - (constraintsRef.current?.offsetTop || 0));


    const [recipientPosition, setRecipientPosition] = useState({ X: 0, Y: 0 });
    const [senderPosition, setSenderPosition] = useState({ X: 0, Y: 0 });
    const [barcodePosition, setBarcodePosition] = useState({ X: 0, Y: 0 });

    const [height, setHeight] = useState(null);
    const [width, setWidth] = useState(null);

    const parentDiv = useCallback((node: any) => {
        if (node !== null) {
            setHeight(node.getBoundingClientRect().height);
            setWidth(node.getBoundingClientRect().width);
        }
    }, []);

    useEffect(() => {
        // console.log("height", height);
        // console.log("width", width);
    }, [height, width]);


    const handleDragEnd = (
        column: string,
        event: MouseEvent | TouchEvent | PointerEvent,
        info: PanInfo
    ) => {
        const newPosition = {
            X: info.offset.x,
            Y: info.offset.y,
        };



        if (column === "recipient") {
            setRecipientPosition(newPosition);
            recipientX.set(info.point.x);
            recipientY.set(info.point.y);
        }
        else if (column === "sender") {
            setSenderPosition(newPosition);
            senderX.set(info.point.x);
            senderY.set(info.point.y);
        }
        else if (column === "barcode") {
            setBarcodePosition(newPosition);
            barcodeX.set(info.point.x);
            barcodeY.set(info.point.y);
        }
        // // console.log(
        //   `${column} Position - X: ${newPosition.x}, Y: ${newPosition.y}`
        // );
    };

    const handleIncreaseSenderFontSize = () =>
        setSenderFontSize((prev) => prev + 2);
    const handleDecreaseSenderFontSize = () =>
        setSenderFontSize((prev) => (prev > 6 ? prev - 2 : prev));

    const handleIncreaseRecipientFontSize = () =>
        setRecipientFontSize((prev) => prev + 2);
    const handleDecreaseRecipientFontSize = () =>
        setRecipientFontSize((prev) => (prev > 6 ? prev - 2 : prev));

    const handleCaptureClick = async () => {
        if (constraintsRef.current) {
            const canvas = await html2canvas(constraintsRef.current, {
                scale: 2,
            });

            const image = canvas.toDataURL("image/png");
            const link = document.createElement("a");
            link.href = image;
            link.download = "capture.png";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };
    // // console.log("session_state",session_state);


    interface EnvelopePosition {
        [string: string]: { X: number; Y: number };
    }

    const handleOkClick = async () => {
        setLoading(true);
        // let positions = {
        //   "recipient": `${recipientPosition.X},${recipientPosition.Y}`,
        //   "sender": `${senderPosition.X},${senderPosition.Y}`,
        //   "barcode": `${barcodePosition.X},${barcodePosition.Y}`,
        // }

        let positions: EnvelopePosition = {
            "recipient": { X: recipientPosition.X, Y: recipientPosition.Y },
            "sender": { X: senderPosition.X, Y: senderPosition.Y },
            "barcode": { X: barcodePosition.X, Y: barcodePosition.Y }
        }


        let envelope_req: EnvelopeStoreRequest = {
            bn_name: envelopeTypes[activeEnvelopeIndex].name,
            en_name: envelopeTypes[activeEnvelopeIndex].name,
            post_id: post.id,
            color: "transparent",
            envelope_type_id: envelopeTypes[activeEnvelopeIndex].id,
            name: envelopeTypes[activeEnvelopeIndex].name,
            order_item_id: orderItem.id,
            position: JSON.stringify(positions),
            size: `${envelopeTypes[activeEnvelopeIndex].width}`,
            fontsizes: `${senderFontSize},${recipientFontSize}`,
        };

        // console.log("env_store_req", envelope_req);



        const env_store_req = await createEnvelopeDB(envelope_req)

        // console.log("env_store_req", env_store_req);
        setLoading(false);
    };




    const handlePrint = async () => {
        if (constraintsRef.current) {
            const canvas = await html2canvas(constraintsRef.current, {
                scale: 2,
            });

            const image = canvas.toDataURL("image/png");
            // Open the image in a new window
            const printWindow = window.open("", "_blank");
            if (printWindow) {
                // Create an HTML content that displays the image and immediately calls the print function
                printWindow.document.write(`
               <html>
                   <head>
                       <title>Print Image</title>
                   </head>
                   <body onload="window.print(); window.close();">
                       <img src="${image}" style="width:800px; height:400px; display: block; border:2px solid #000 ; margin : auto">
                   </body>
               </html>
           `);

                // Close the document to finish writing
                printWindow.document.close();
            }
        }
    };


    const handleEnvelopeSelectionChange = (value: Selection) => {
        const selectedValue = Array.from(value)[0] as string;

        const selectedIndex = envelopeTypes.findIndex(
            (item) => item.name === selectedValue
        );

        if (selectedIndex !== -1) {
            setActiveEnvelopeName(new Set([selectedValue]));
            setActiveEnvelopeIndex(selectedIndex);
        }
    };

    return (
        <div key={orderItem.id}>


            <>
                <p>{printingLocale.printing}</p>


                <div className="w-full flex justify-between  my-2 text-gray-500 overflow-hidden">

                    <div className="flex gap-4">
                        <p className="text-xl text-postDark dark:text-postLight">
                            Layout Design
                        </p>

                        <div
                            className="relative group cursor-pointer text-postDark dark:text-postLight text-2xl pt-1"
                            onClick={handlePrint}
                        >
                            <MdPrint />
                        </div>
                    </div>

                    <div className="flex space-x-8">
                        <Select
                            size="sm"
                            aria-label="envelope"
                            variant="bordered"
                            placeholder="Choose Envelope"
                            labelPlacement="outside"
                            id="envelope"
                            name="envelope"
                            className=" text-postDark dark:text-postLight"
                            selectedKeys={activeEnvelopeName}
                            onSelectionChange={(value) =>
                                handleEnvelopeSelectionChange(value)
                            }
                            classNames={{
                                base: "w-[150px] mx-2 text-postDark",
                                value: "text-md text-postDark",
                                trigger: "text-md text-postDark",
                            }}
                        >
                            {envelopeTypes.map((sizeEnvelope) => (
                                <SelectItem
                                    key={sizeEnvelope.name}
                                    // value={sizeEnvelope.name}
                                    className="text-md text-postDark dark:text-postLight"
                                >
                                    {sizeEnvelope.label}
                                </SelectItem>
                            ))}
                        </Select>

                        {/* <p className='ml-2 mr-4 text-[#71717A]'>({activeEnvelopeInde x? e_to_b(`${setting_state.envelope_sizes[setting_state.active_envelope_index].width}`) : setting_state.envelope_sizes[setting_state.active_envelope_index].width}x{setting_state.language == "bn" ? e_to_b(`${setting_state.envelope_sizes[setting_state.active_envelope_index].height}`) : setting_state.envelope_sizes[setting_state.active_envelope_index].height})</p> */}


                        <div className="flex justify-start items-center">
                            <div
                                className="relative group cursor-pointer text-postDark"
                                onClick={handleCaptureClick}
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className="w-6 h-6 dark:text-postLight"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M9 3.75H6.912a2.25 2.25 0 0 0-2.15 1.588L2.35 13.177a2.25 2.25 0 0 0-.1.661V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 0 0-2.15-1.588H15M2.25 13.5h3.86a2.25 2.25 0 0 1 2.012 1.244l.256.512a2.25 2.25 0 0 0 2.013 1.244h3.218a2.25 2.25 0 0 0 2.013-1.244l.256-.512a2.25 2.25 0 0 1 2.013-1.244h3.859M12 3v8.25m0 0-3-3m3 3 3-3"
                                    />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
                <p>{envelopeTypes[activeEnvelopeIndex].width}mm</p>
                <p>{envelopeTypes[activeEnvelopeIndex].height}mm</p>

                <div ref={parentDiv} className="flex justify-center items-center border border-dashed w-[1200px] h-[600px]">
                    <div className={`envelope-box relative border w-[70%] h-[70%]`}>

                        <div
                            className="w-full h-full flex flex-col justify-center items-center rounded-md text-dark "
                            ref={constraintsRef}
                        >
                            <div className="absolute z-100 top-0 right-0">
                                <div className="relative space-y-0">
                                    <p className="text-xl text-postDarkest font-bold absolute top-6 right-10">
                                        {e_to_b(`${post.total_cost}`)}
                                    </p>
                                    {/* <p className="text-sm text-postDark font-semibold absolute top-12 right-7">Postage Unpaid</p> */}
                                    <Image
                                        src="/static/images/postcost-img.jpg"
                                        alt="costlogo"
                                        width={150}
                                        height={150}
                                    />
                                </div>
                            </div>

                            <motion.div
                                id="barcode"
                                className="relative group cursor-move"
                                drag
                                dragElastic={0}
                                dragConstraints={constraintsRef}
                                onDragEnd={(event, info) =>
                                    handleDragEnd("barcode", event, info)
                                }
                                style={{
                                    x: barcodePositionX.get(),
                                    y: barcodePositionY.get(),
                                }}
                            >
                                <p>{barcodePositionX.get()}, {barcodePositionY.get()}</p>
                                <Barcode
                                    value={`${post.barcode}`}
                                    width={1.5}
                                    height={20}
                                />
                            </motion.div>

                            <div className="flex">
                                {/* First Column */}
                                <motion.div
                                    id="sender"
                                    className="relative group cursor-move "
                                    drag
                                    dragConstraints={constraintsRef}
                                    dragElastic={0}
                                    onDragEnd={(event, info) =>
                                        handleDragEnd("sender", event, info)
                                    }
                                    style={{
                                        fontSize: `${senderFontSize}px`,
                                        x: senderPositionX.get(),
                                        y: senderPositionY.get(),
                                    }}
                                >
                                    <div className="border-gray-300 group-hover:pointer-events-auto">


                                        <div className="cursor-move border-postDark text-black hover:border border-dashed px-1 relative">
                                            <p>{senderPositionX.get()}, {senderPositionY.get()}</p>
                                            <div className="absolute top-0 right-0 cursor-pointer opacity-0 group-hover:opacity-100 space-x-1">
                                                <button
                                                    className="text-xl focus:outline-none focus:ring focus:ring-green-300 rounded-sm px-2 border border-dashed border-postDark"
                                                    onClick={handleIncreaseSenderFontSize}
                                                >
                                                    +
                                                </button>
                                                <button
                                                    className="text-xl focus:outline-none rounded-sm px-2 border border-dashed border-postDark"
                                                    onClick={handleDecreaseSenderFontSize}
                                                >
                                                    -
                                                </button>
                                            </div>
                                            <div>
                                                <p
                                                    style={{ color: "black", fontSize: senderFontSize }}
                                                    className="font-bold"
                                                >
                                                    {addressLocale.sender}
                                                </p>
                                                <p className="text-postDark">
                                                    {post.sender?.name}
                                                </p>
                                                <p
                                                    className="text-postDark"
                                                    style={{ whiteSpace: "pre-line" }}
                                                >
                                                    {post.sender?.address}
                                                </p>
                                                <p className="text-postDark">
                                                    {post.sender?.post_office}
                                                </p>
                                                <p className="text-postDark">
                                                    {post.sender?.police_station},{" "}
                                                    {post.sender?.district}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Second Column */}
                                <motion.div
                                    id="recipient"
                                    className="relative group cursor-move"
                                    drag
                                    dragElastic={0}
                                    dragConstraints={constraintsRef}
                                    onDragEnd={(event, info) =>
                                        handleDragEnd("recipient", event, info)
                                    }
                                    style={{
                                        fontSize: `${recipientFontSize}px`,
                                        x: recipientPositionX.get(),
                                        y: recipientPositionY.get(),
                                    }}
                                >
                                    <div className="border-gray-300 group-hover:pointer-events-auto">


                                        <div className="cursor-move border-postDark text-black hover:border border-dashed px-1">
                                            <p>{recipientPositionX.get()}, {recipientPositionY.get()}</p>
                                            <div className="absolute top-0 right-0 cursor-pointer opacity-0 group-hover:opacity-100 space-x-1">
                                                <button
                                                    className="text-xl focus:outline-none focus:ring focus:ring-green-300 rounded-sm px-2 border border-dashed border-postDark"
                                                    onClick={handleIncreaseRecipientFontSize}
                                                >
                                                    +
                                                </button>
                                                <button
                                                    className="text-xl focus:outline-none rounded-sm px-2 border border-dashed border-postDark"
                                                    onClick={handleDecreaseRecipientFontSize}
                                                >
                                                    -
                                                </button>
                                            </div>
                                            <div>
                                                <p
                                                    style={{ color: "black", fontSize: recipientFontSize }}
                                                    className="font-bold"
                                                >
                                                    {addressLocale.recipient}
                                                </p>
                                                <p className="text-postDark">
                                                    {post.recipient?.name}
                                                </p>
                                                <p
                                                    className="text-postDark"
                                                    style={{ whiteSpace: "pre-line" }}
                                                >
                                                    {post.recipient?.address}
                                                </p>
                                                <p className="text-postDark">
                                                    {post.recipient?.post_office}
                                                </p>
                                                <p className="text-postDark">
                                                    {post.recipient?.police_station},{" "}
                                                    {post.recipient?.district}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            </div>


                        </div>
                    </div>
                </div>


                <div>

                    <Button color="success" onPress={handleOkClick} isLoading={loading}>
                        {commonLocale.ok}
                    </Button>
                </div>
            </>


            <ToastContainer />
        </div>
    );
}