"use client";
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

import React, { useRef, useState } from "react";
import { MdPrint } from "react-icons/md";
import Image from "next/image";
import html2canvas from "html2canvas";
import { Post } from "@/lib/store/post/types";
import { OrderItem } from "@/lib/store/order/types";
import {
    AddressLocale,
    CommonLocale,
    PrintingLocale,
    ServiceLocale,
} from "@/dictionaries/types";
import {
    Envelope,
    EnvelopeStoreRequest,
    EnvelopeType,
    LabelType,
} from "@/lib/store/envelope/types";
import { ToastContainer, toast } from "react-toastify";
import Moveable from "react-moveable"
import { Locale } from "@/dictionaries/dictionaty";
import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";

interface EditorProps {
    post: Post;
    orderItem: OrderItem;
    initialEnvelope: Envelope;
    addressLocale: AddressLocale;
    printingLocale: PrintingLocale;
    commonLocale: CommonLocale;
    serviceLocale: ServiceLocale;
    lang: Locale;
    envelopeTypes: EnvelopeType[];
    labelTypes: LabelType[];
}

const clamp = (value: number, min: number, max: number): number =>
    Math.min(Math.max(value, min), max);

export default function EditorComponent({
    post,
    initialEnvelope,
    orderItem,
    addressLocale,
    printingLocale,
    serviceLocale,
    lang,
    commonLocale,
    envelopeTypes,
    labelTypes,
}: EditorProps) {
    const [activeEnvelopeName, setActiveEnvelopeName] = React.useState<Selection>(
        new Set([envelopeTypes[0].name])
    );

    const [activeEnvelopeIndex, setActiveEnvelopeIndex] = useState<number>(0);

    console.log("activeEnvelopeIndex", activeEnvelopeIndex);

    const [firstFontSize, setFirstFontSize] = useState(14);
    const [secondFontSize, setSecondFontSize] = useState(14);

    const constraintsRef = useRef<HTMLDivElement>(null);

    const senderRef = React.useRef<HTMLDivElement>(null);
    const recipientRef = React.useRef<HTMLDivElement>(null);

    // Tracking positions for each column
    const [column1Position, setColumn1Position] = useState({ x: 0, y: 0 });
    const [column2Position, setColumn2Position] = useState({ x: 0, y: 0 });

    const handleDrag = (group: string, target: HTMLElement | SVGElement, left: number, top: number): void => {
        if (!constraintsRef.current) return;

        // Get the bounding box of constraintsRef
        const constraintsBox = constraintsRef.current.getBoundingClientRect();
        const targetBox = target.getBoundingClientRect();

        console.log("constraintsBox", constraintsBox);
        console.log("targetBox", targetBox);

        // Clamp the target's position within constraintsRef's bounds
        const clampedLeft = clamp(
            left,
            constraintsBox.left - targetBox.width,
            constraintsBox.right - targetBox.width
        );
        const clampedTop = clamp(
            top,
            constraintsBox.top - targetBox.height,
            constraintsBox.bottom - targetBox.height
        );

        // Set the transform with clamped values
        (target as HTMLElement).style.transform = `translate(${clampedLeft}px, ${clampedTop}px)`;

        if (group === "sender") {
            setColumn1Position({ x: clampedLeft, y: clampedTop });
        }
        if (group === "recipient") {
            setColumn2Position({ x: clampedLeft, y: clampedTop });
        }
    };

    const handleIncreaseFirstFontSize = () => setFirstFontSize((prev) => prev + 2);
    const handleDecreaseFirstFontSize = () =>
        setFirstFontSize((prev) => (prev > 6 ? prev - 2 : prev));

    const handleIncreaseSecondFontSize = () =>
        setSecondFontSize((prev) => prev + 2);
    const handleDecreaseSecondFontSize = () =>
        setSecondFontSize((prev) => (prev > 6 ? prev - 2 : prev));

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

    let envelope_req: EnvelopeStoreRequest = {
        bn_name: envelopeTypes[activeEnvelopeIndex].name,
        en_name: envelopeTypes[activeEnvelopeIndex].name,
        color: "transparent",
        envelope_type_id: envelopeTypes[activeEnvelopeIndex].id,
        name: envelopeTypes[activeEnvelopeIndex].name,
        order_item_id: orderItem?.id,
        position: `${column1Position.x},${column1Position.y}-${column2Position.x},${column2Position.y}`,
        size: `${envelopeTypes[activeEnvelopeIndex].width}`,
        fontsizes: `${firstFontSize},${secondFontSize}`,
        post_id: post.id,
    };

    //   const handleOkClick = async () => {
    //     const env_store_req = await envelope_type_state_store(
    //       session_state.token,
    //       envelope_req
    //     );
    //     console.log("env_store_req", env_store_req);
    //     onClose();
    //   };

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
        <>
            <div className="w-full flex justify-between my-2 text-gray-500">
                <div className="flex gap-4">
                    <p className="text-xl text-postDark dark:text-postLight">Layout Design</p>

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
                        className="text-postDark dark:text-postLight"
                        selectedKeys={activeEnvelopeName}
                        onSelectionChange={(value) => handleEnvelopeSelectionChange(value)}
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

            <div id="printable-content">

                <div
                    className={`envelope-box relative`}
                    ref={constraintsRef}
                    style={{
                        border: "1px solid #000",
                        height: '4in',
                        width: '6in',
                    }}
                >
                    <div className="absolute z-100 top-0 right-0">
                        <div className="relative space-y-0">
                            <p className="text-xl text-postDark font-bold absolute top-6 right-10">
                                {e_to_b(`${post.total_cost}`)}.০০
                            </p>
                            <Image
                                src="/static/images/postcost-img.jpg"
                                alt="costlogo"
                                width={150}
                                height={150}
                            />
                        </div>
                    </div>
                    <div style={{
                        display: "flex",  // Enable Flexbox
                        justifyContent: "flex-start", // Optional: space between columns (can be adjusted)
                        alignItems: "flex-start", // Optional: align items to the start
                        width: "100%",  // Make sure parent takes the full available width
                    }}>
                        {/* First Column */}
                        <div
                            className="cursor-move sender" ref={senderRef}
                            style={{
                                fontSize: `${firstFontSize}px`,
                            }}
                        >
                            <div>
                                <p>{column1Position.x} -{column1Position.y}</p>
                                <p
                                    style={{ color: "black", fontSize: "14px" }}
                                    className="font-bold font-sans font-xl uppercase underline"
                                >
                                    {addressLocale.sender}
                                </p>
                                <p className="text-postDark">
                                    {orderItem.post.sender?.name}
                                </p>
                                <p
                                    className="text-postDark"
                                    style={{ whiteSpace: "pre-line" }}
                                >
                                    {orderItem.post.sender?.address}
                                </p>
                                <p className="text-postDark">
                                    {orderItem.post.sender?.post_office}
                                </p>
                                <p className="text-postDark">
                                    {orderItem.post.sender?.police_station},{" "}
                                    {orderItem.post.sender?.district}
                                </p>
                            </div>
                        </div>
                        <Moveable
                            target={senderRef}
                            dragContainer={constraintsRef}
                            rootContainer={constraintsRef}
                            container={constraintsRef.current}
                            draggable={true}
                            onDrag={({ target, left, top }) => {
                                handleDrag("sender", target, left, top);
                            }}
                            origin={false}
                            useAccuratePosition={true}
                        />

                        {/* Second Column */}
                        <div
                            className="cursor-move"
                            ref={recipientRef}
                            style={{
                                fontSize: `${secondFontSize}px`,
                            }}
                        >
                            <div>
                                <p>{column2Position.x} -{column2Position.y}</p>
                                <p
                                    style={{ color: "black" }}
                                    className="font-bold font-sans font-xl uppercase underline"
                                >
                                    {addressLocale.recipient}
                                </p>
                                <p className="text-postDark">
                                    {orderItem.post.recipient?.name}
                                </p>
                                <p
                                    className="text-postDark"
                                    style={{ whiteSpace: "pre-line" }}
                                >
                                    {orderItem.post.recipient?.address}
                                </p>
                                <p className="text-postDark">
                                    {orderItem.post.recipient?.post_office}
                                </p>
                                <p className="text-postDark">
                                    {orderItem.post.recipient?.police_station},{" "}
                                    {orderItem.post.recipient?.district}
                                </p>
                            </div>
                        </div>
                        <Moveable
                            target={recipientRef}
                            dragContainer={constraintsRef}
                            rootContainer={constraintsRef}
                            container={constraintsRef.current}
                            draggable={true}
                            origin={false}
                            useAccuratePosition={true}
                            onDrag={({ target, left, top }) => {
                                handleDrag("recipient", target, left, top);
                            }}
                        />

                    </div>



                </div>

            </div>
        </>
    );
}

