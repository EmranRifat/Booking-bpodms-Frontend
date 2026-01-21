"use client";
import {
    Button,
    Select,
    SelectItem,
    Selection,
} from "@heroui/react";
import { RefObject } from "react";
import w210_h297_specimen from '../../assets/a4/a4_envelope_w210_h297_specimen.svg';
import w297_h210_specimen from '../../assets/a4/a4_envelope_w297_h210_specimen.svg';
import w229_h324_specimen from '../../assets/c4/c4_envelope_w229_h324_specimen.svg';
import w324_h229_specimen from '../../assets/c4/c4_envelope_w324_h229_specimen.svg';
import w162_h229_specimen from '../../assets/c5/c5_envelope_w162_h229_specimen.svg';
import w229_h162_specimen from '../../assets/c5/c5_envelope_w229_h162_specimen.svg';
import w114_h162_specimen from '../../assets/c6/c6_envelope_w114_h162_specimen.svg';
import w162_h114_specimen from '../../assets/c6/c6_envelope_w162_h114_specimen.svg';
import w110_h220_specimen from '../../assets/dl/dl_envelope_w110_h220_specimen.svg';
import w220_h110_specimen from '../../assets/dl/dl_envelope_w220_h110_specimen.svg';
import w2_h3_specimen from '../../assets/label/label_w2_h3_specimen.svg';
import w3_h2_specimen from '../../assets/label/label_w3_h2_specimen.svg';
import w4_h6_specimen from '../../assets/label/label_w4_h6_specimen.svg';
import w6_h4_specimen from '../../assets/label/label_w6_h4_specimen.svg';


import React, { useEffect, useRef, useState } from "react";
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
    PrintJob,
    PrintJobResponse,
} from "@/lib/store/envelope/types";
import { Locale } from "@/dictionaries/dictionaty";
import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";
import Moveable from "react-moveable";
import Barcode from "react-barcode";
import { useCreatePrintJob } from "@/lib/hooks/useCreatePrintJob";
import Cookies from "js-cookie";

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


interface RefInfo {
    x: number;
    y: number;
    width: number;
    height: number
}

const getRefInfo = (ref: RefObject<HTMLElement>): RefInfo => {
    if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        console.log("X:", rect.x);
        console.log("Y:", rect.y);
        console.log("Width:", rect.width);
        console.log("Height:", rect.height);
        return {
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height
        }
    } else {
        console.log("Ref is not attached to any element.");
        return {
            x: 0,
            y: 0,
            width: 0,
            height: 0
        }
    }
};

const envelopeImages: Record<
    | '210x297'
    | '297x210'
    | '229x324'
    | '324x229'
    | '162x229'
    | '229x162'
    | '114x162'
    | '162x114'
    | '110x220'
    | '220x110'
    | '2x3'
    | '3x2'
    | '4x6'
    | '6x4',
    string
> = {
    '210x297': w210_h297_specimen.src,
    '297x210': w297_h210_specimen.src,
    '229x324': w229_h324_specimen.src,
    '324x229': w324_h229_specimen.src,
    '162x229': w162_h229_specimen.src,
    '229x162': w229_h162_specimen.src,
    '114x162': w114_h162_specimen.src,
    '162x114': w162_h114_specimen.src,
    '110x220': w110_h220_specimen.src,
    '220x110': w220_h110_specimen.src,
    '2x3': w2_h3_specimen.src,
    '3x2': w3_h2_specimen.src,
    '4x6': w4_h6_specimen.src,
    '6x4': w6_h4_specimen.src,
};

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
    const { mutate } = useCreatePrintJob();
    const [activeEnvelopeName, setActiveEnvelopeName] = React.useState<Selection>(
        new Set([envelopeTypes[0].name])
    );
    const [isReady, setIsReady] = useState(false);
    const [activeEnvelopeIndex, setActiveEnvelopeIndex] = useState<number>(0);

    const [firstFontSize, setFirstFontSize] = useState(14);
    const [secondFontSize, setSecondFontSize] = useState(14);

    const [selectedDragElement, setSelectedDragElement] = useState<string | null>('sender');

    const constraintsRef = useRef<HTMLDivElement>(null);
    const [canvasScaleFactor, setCanvasScaleFactor] = useState<number>(envelopeTypes[activeEnvelopeIndex].scale)


    const barcodeRef = React.useRef<HTMLDivElement>(null);
    const logoRef = React.useRef<HTMLDivElement>(null);
    const mashulContainerRef = React.useRef<HTMLDivElement>(null);

    const senderRef = React.useRef<HTMLDivElement>(null);
    const recipientRef = React.useRef<HTMLDivElement>(null);

    const [containerRefInfo, setContainerRefInfo] = useState<RefInfo>({
        x: 0,
        y: 0,
        width: 0,
        height: 0,
    });


    const moveableSenderRef = React.useRef<Moveable>(null);
    const moveableRecipientRef = React.useRef<Moveable>(null);
    const moveableBarcodeRef = React.useRef<Moveable>(null);
    const moveableLogoRef = React.useRef<Moveable>(null);
    const moveableMashulContainerRef = React.useRef<Moveable>(null);

    // // Tracking positions for each column
    // const [column1Position, setColumn1Position] = useState({ x: 10, y: 10 });
    // const [column2Position, setColumn2Position] = useState({ x: 150, y: 150 });

    useEffect(() => {
        if (constraintsRef.current) {
            setIsReady(true);
            setContainerRefInfo(getRefInfo(constraintsRef));
        }
    }, [activeEnvelopeIndex]);

    const handleScale = (
        event: { drag: { beforeTranslate: number[] }; dist: number[] },
        setFontSize: React.Dispatch<React.SetStateAction<number>>,
        initialFontSize: number
    ) => {
        const scaleFactor = event.dist[0]; // Assuming horizontal scaling
        setFontSize(initialFontSize * (1 + scaleFactor / 100));
    };

    const updatePosition = (
        event: { left: number; top: number },
        setPosition: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>
    ) => {
        setPosition({
            x: event.left,
            y: event.top,
        });
    };

    const selectDragElement = (element: string) => {
        setSelectedDragElement(element);
    }


    const handleEnvelopeSelectionChange = (value: Selection) => {
        const selectedValue = Array.from(value)[0] as string;

        const selectedIndex = envelopeTypes.findIndex(
            (item) => item.name === selectedValue
        );

        if (selectedIndex !== -1) {
            setActiveEnvelopeName(new Set([selectedValue]));
            setActiveEnvelopeIndex(selectedIndex);
            setCanvasScaleFactor(envelopeTypes[selectedIndex].scale);
        }
    };
    const handleCreatePrintJob = () => {
        console.log("Create print job");
        let printJob: PrintJob = {
            // "printer_id": "bf13a5822a9e43ea4ae936d8",
            printer_id: "bf13a5822a9e43ea4ae936d8",
            job_type: "label-printing",
            command: "specimen-print",
            status: "Pending",
            job_data: {
                account_user_uuid: "d8081f18-6e94-42c5-abad-ac6347a6c57d",
                account_number: "1231242343434",
                weight: 100,
                service_name: "Letter",
                order_id: "111124-24400-1208-7830",
                order_item_id: "1231",
                barcode: "DL985777490BD",
                barcode_width: 2.5,
                barcode_height: 5.0,
                barcode_position_left: 5.0,
                barcode_position_top: 5.0,
                cash: "true",
                paid: 0,
                mashul: 1200,
                mashul_code: "asdasdxcz34dwsd",
                merchant_name: "Daraz",
                tracking_number: "xasedqad-werwe-ewrfwerf",
                sender_position_left: 100,
                sender_position_top: 23,
                sender_font_size: 34,
                recipient_position_left: 20,
                recipient_position_top: 340,
                recipient_font_size: 35,
                print_width_inch: 2,
                print_height_inch: 3,
                print_type: "label",
                sender_name: "Mr Mehedi Hasan",
                sender_address: "129/2, H-32, r 09, Block A",
                sender_postoffice: "Dhaka GPO",
                sender_postcode: "1000",
                sender_policestation: "Ramna",
                sender_district: "Dhaka",
                sender_phone: "01987654322",
                recipient_name: "Ibrahim Khalil Khan",
                recipient_address: "House 43, Road 06, Block A",
                recipient_postoffice: "Narsingdi College",
                recipient_postcode: "1602",
                recipient_policestation: "Narsingdi Sadar",
                recipient_district: "Narsingdi",
                recipient_phone: "01983747533"
            }
        }
        let token = Cookies.get("access") || "";
        mutate({ token, printJob }, {
            onSuccess: (response: PrintJobResponse) => {
                // console.log("Form submitted successfully");
                console.log("create job response", response);
            },
            onError: (response) => {
                console.log("An error occured while creating print job");
                console.log(response);

            }
        })



    };

    const activeEnvelope = envelopeTypes[activeEnvelopeIndex];
    const key = `${activeEnvelope.width}x${activeEnvelope.height}` as keyof typeof envelopeImages;
    const backgroundImage = envelopeImages[key];



    return (
        <>
            <div className="w-full flex justify-between my-2 text-gray-500">
                <div className="flex gap-4">
                    <p className="text-xl text-postDark dark:text-postLight">Layout</p>

                    {/* <div
                        className="relative group cursor-pointer text-postDark dark:text-postLight text-2xl pt-1"
                    // onClick={handlePrint}
                    >
                        <MdPrint />
                    </div> */}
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
                            base: "w-[350px] mx-2 text-postDark",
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
                        {/* <div
                            className="relative group cursor-pointer text-postDark"
                        // onClick={handleCaptureClick}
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
                        </div> */}
                        <div
                            className="relative group cursor-pointer text-postDark"
                        // onClick={handleCaptureClick}
                        >

                            {/* <a
                                href="/BPOCloudPrintClientInstaller/BPOCloudPrintClientInstaller.exe"
                                download
                                style={{
                                    display: 'inline-block',
                                    padding: '5px 10px',
                                    background: '#0070f3',
                                    color: '#fff',
                                    borderRadius: '5px',
                                    textDecoration: 'none',
                                }}
                            >
                                Download Dak Jontro app
                            </a> */}


                        </div>
                        <div
                            className="relative group cursor-pointer text-postDark"
                        // onClick={handleCaptureClick}
                        >

                            {/* <Button color="primary" size="sm" radius="sm" onClick={handleCreatePrintJob}>
                                Print
                            </Button> */}


                        </div>
                    </div>
                </div>
            </div>
            {/* <div className="text-black text-sm">
                <span>X: </span><span>{containerRefInfo.x}</span>
                <span> Y: </span><span>{containerRefInfo.y}</span>
                <span> W: </span><span>{containerRefInfo.width}</span>
                <span> H: </span><span>{containerRefInfo.height}</span>
            </div> */}
            {/* <div className="flex justify-center my-2">
                <div
                    className="w-full flex justify-between items-center"
                    style={{
                        width: `${envelopeTypes[activeEnvelopeIndex].width * envelopeTypes[activeEnvelopeIndex].scale}${envelopeTypes[activeEnvelopeIndex].unit}`,
                        // borderTop: "2px solid #ccc",
                    }}
                >
                    <div className="left-arrow-box"></div>
                    <p className="text-black text-center">Width : {envelopeTypes[activeEnvelopeIndex].width} {envelopeTypes[activeEnvelopeIndex].unit}</p>
                    <div className="right-arrow-box"></div>


                </div>
            </div> */}
            <div>
                <p className="text-postDark">Scaled by {canvasScaleFactor} to fit the screen.</p>
                {/* <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#18C964" className="size-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607ZM10.5 7.5v6m3-3h-6" />
                </svg>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#18C964" className="size-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607ZM13.5 10.5h-6" />
                </svg> */}

            </div>

            <div id="printable-content" style={{
                display: 'flex',
                justifyContent: 'center',
                backgroundImage: backgroundImage ? `url(${backgroundImage})` : 'none',
                backgroundSize: 'cover',
                width: `${envelopeTypes[activeEnvelopeIndex].width * canvasScaleFactor}${envelopeTypes[activeEnvelopeIndex].unit}`,
                height: `${envelopeTypes[activeEnvelopeIndex].height * canvasScaleFactor}${envelopeTypes[activeEnvelopeIndex].unit}`,
                border: "2px solid #ccc",
            }}>
                <div className="container relative" ref={constraintsRef} style={{
                    // width: `${envelopeTypes[activeEnvelopeIndex].width * envelopeTypes[activeEnvelopeIndex].scale}${envelopeTypes[activeEnvelopeIndex].unit}`,
                    // height: `${envelopeTypes[activeEnvelopeIndex].height * envelopeTypes[activeEnvelopeIndex].scale}${envelopeTypes[activeEnvelopeIndex].unit}`,

                }}>
                    {/* <div className="w-full">
                        <div className="flex justify-between pt-1 pl-1 pr-1">
                            <div className="">
                                <Image
                                    src="/static/images/logo/logo-post.svg"
                                    alt="costlogo"
                                    width={envelopeTypes[activeEnvelopeIndex].unit == 'mm' ? 15 * 3.78 * envelopeTypes[activeEnvelopeIndex].scale : 0.590551 * 96 * envelopeTypes[activeEnvelopeIndex].scale}
                                    height={envelopeTypes[activeEnvelopeIndex].unit == 'mm' ? 15 * 3.78 * envelopeTypes[activeEnvelopeIndex].scale : 0.590551 * 96 * envelopeTypes[activeEnvelopeIndex].scale}
                                />
                            </div>
                            <div className="">
                                <Image
                                    src="/static/images/label_bg/dakmashul-specimen.svg"
                                    alt="costlogo"
                                    width={envelopeTypes[activeEnvelopeIndex].unit == 'mm' ? 25 * 3.78 * envelopeTypes[activeEnvelopeIndex].scale : 0.984252 * 96 * envelopeTypes[activeEnvelopeIndex].scale}
                                    height={envelopeTypes[activeEnvelopeIndex].unit == 'mm' ? 15 * 3.78 * envelopeTypes[activeEnvelopeIndex].scale : 0.590551 * 96 * envelopeTypes[activeEnvelopeIndex].scale}
                                />
                            </div>
                        </div>
                    </div> */}
                    <div>
                        <div
                            className="target"
                            ref={barcodeRef}
                            style={{
                                width: "300px",
                                // transform: `x(${initialEnvelope.position.barcode.left}px) translateY(${initialEnvelope.position.barcode.top}px)`,
                                // height: "150px",
                                cursor: `${selectedDragElement == 'barcode' ? 'move' : 'pointer'}`

                            }}
                            onMouseUp={() => selectDragElement('barcode')}

                        >
                            <div className="flex justify-center">
                                <div className="">

                                    <Barcode value={orderItem.post.barcode || "DL985777490BD"} height={50} width={1.7} fontSize={14} />
                                </div>
                            </div>
                        </div>
                        <Moveable
                            ref={moveableBarcodeRef}
                            target={selectedDragElement == 'barcode' ? barcodeRef : null}
                            draggable={selectedDragElement == 'barcode' ? true : false}
                            throttleDrag={1}
                            edgeDraggable={false}
                            // startDragRotate={0}
                            // throttleDragRotate={0}
                            scalable={selectedDragElement == 'barcode' ? true : false}
                            keepRatio={true}
                            throttleScale={0}
                            snappable={true}
                            snapDirections={{ "top": true, "left": true, "bottom": true, "right": true }}
                            snapThreshold={0}
                            // verticalGuidelines={[0, 100, 200, 300, 400, 500]}
                            // horizontalGuidelines={[0, 100, 200, 300, 400, 500]}
                            onDrag={e => {
                                e.target.style.transform = e.transform;
                            }}
                            onScale={e => {
                                e.target.style.transform = e.drag.transform;
                            }}
                        />
                    </div>

                    <div>
                        <div
                            className="target"
                            ref={senderRef}
                            style={{
                                width: "250px",
                                // height: "150px",
                                cursor: `${selectedDragElement == 'sender' ? 'move' : 'pointer'}`

                            }}
                            onMouseUp={() => selectDragElement('sender')}
                        >
                            <div>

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
                            ref={moveableSenderRef}
                            target={selectedDragElement == 'sender' ? senderRef : null}
                            draggable={selectedDragElement == 'sender' ? true : false}
                            throttleDrag={1}
                            edgeDraggable={false}
                            // startDragRotate={0}
                            // throttleDragRotate={0}
                            scalable={selectedDragElement == 'sender' ? true : false}
                            keepRatio={true}
                            throttleScale={0}
                            snappable={true}
                            snapDirections={{ "top": true, "left": true, "bottom": true, "right": true }}
                            snapThreshold={0}
                            // verticalGuidelines={[0, 100, 200, 300, 400, 500]}
                            // horizontalGuidelines={[0, 100, 200, 300, 400, 500]}
                            onDrag={e => {
                                e.target.style.transform = e.transform;
                            }}
                            onScale={e => {
                                e.target.style.transform = e.drag.transform;
                            }}
                        />
                        <div
                            className="target"
                            ref={recipientRef}
                            style={{
                                width: "250px",
                                // height: "150px",
                                cursor: `${selectedDragElement == 'recipient' ? 'move' : 'pointer'}`
                            }}
                            onMouseUp={() => selectDragElement('recipient')}
                        >
                            <div>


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
                            ref={moveableRecipientRef}
                            target={selectedDragElement == 'recipient' ? recipientRef : null}
                            draggable={selectedDragElement == 'recipient' ? true : false}
                            throttleDrag={1}
                            edgeDraggable={false}
                            // startDragRotate={0}
                            // throttleDragRotate={0}
                            scalable={selectedDragElement == 'recipient' ? true : false}
                            keepRatio={true}
                            throttleScale={0}
                            snappable={true}
                            snapDirections={{ "top": true, "left": true, "bottom": true, "right": true }}
                            snapThreshold={0}
                            // verticalGuidelines={[0, 100, 200, 300, 400, 500]}
                            // horizontalGuidelines={[0, 100, 200, 300, 400, 500]}
                            // isDisplaySnapDigit={true}
                            onDrag={e => {
                                // console.log("trans", e);
                                e.target.style.transform = e.transform;
                            }}
                            onScale={e => {
                                // console.log("trans scale", e.drag);
                                e.target.style.transform = e.drag.transform;
                            }}
                        />
                    </div>

                </div>

            </div>
        </>
    );
}



// <div
// className={`envelope-box relative`}
// ref={constraintsRef}
// style={{
//     border: "1px solid #000",
//     height: '4in',
//     width: '6in',
// }}
// >
// <div className="absolute z-100 top-0 right-0">
//     <div className="relative space-y-0">
//         <p className="text-xl text-postDark font-bold absolute top-6 right-10">
//             {e_to_b(`${post.total_cost}`)}.০০
//         </p>
//         <Image
//             src="/static/images/postcost-img.jpg"
//             alt="costlogo"
//             width={150}
//             height={150}
//         />
//     </div>
// </div>
// <div style={{
//     display: "flex",  // Enable Flexbox
//     justifyContent: "flex-start", // Optional: space between columns (can be adjusted)
//     alignItems: "flex-start", // Optional: align items to the start
//     width: "100%",  // Make sure parent takes the full available width
// }}>
//     {/* First Column */}
//     <div
//         className="cursor-move sender"
//         ref={senderRef}
//         style={{
//             fontSize: `${firstFontSize}px`,
//             position: "absolute",
//             left: `${column1Position.x}px`,
//             top: `${column1Position.y}px`,
//         }}
//     >
//         <div>
//             <p>{firstFontSize}</p>
//             <p>{column1Position.x},{column1Position.y}</p>
//             <p
//                 style={{ color: "black", fontSize: "14px" }}
//                 className="font-bold font-sans font-xl uppercase underline"
//             >
//                 {addressLocale.sender}
//             </p>
//             <p className="text-postDark">
//                 {orderItem.post.sender?.name}
//             </p>
//             <p
//                 className="text-postDark"
//                 style={{ whiteSpace: "pre-line" }}
//             >
//                 {orderItem.post.sender?.address}
//             </p>
//             <p className="text-postDark">
//                 {orderItem.post.sender?.post_office}
//             </p>
//             <p className="text-postDark">
//                 {orderItem.post.sender?.police_station},{" "}
//                 {orderItem.post.sender?.district}
//             </p>
//         </div>
//     </div>
//     {isReady && <MoveableSender
//         target={senderRef}
//         container={constraintsRef.current}
//         draggable={true}
//         // scalable={true}
//         keepRatio={true}
//         // rotatable={true}
//         onDragStart={helper1.onDragStart}
//         onDrag={(e) => {
//             helper1.onDrag(e);
//             updatePosition(e, setColumn1Position);
//         }}
//         snappable={true}
//         snapThreshold={5} // Snap when within 5px
//         snapGap={true}
//         snapGridWidth={10} // Grid size
//         snapGridHeight={10}
//         isDisplaySnapDigit={true}
//         snapContainer={constraintsRef.current}

//     />}

//     {/* Second Column */}
//     <div
//         className="cursor-move"
//         ref={recipientRef}
//         style={{
//             fontSize: `${secondFontSize}px`,
//             position: "absolute",
//             left: `${column2Position.x}px`,
//             top: `${column2Position.y}px`,
//         }}
//     >
//         <div>
//             <p>{secondFontSize}</p>
//             <p>{column2Position.x},{column2Position.y}</p>


//             <p
//                 style={{ color: "black" }}
//                 className="font-bold font-sans font-xl uppercase underline"
//             >
//                 {addressLocale.recipient}
//             </p>
//             <p className="text-postDark">
//                 {orderItem.post.recipient?.name}
//             </p>
//             <p
//                 className="text-postDark"
//                 style={{ whiteSpace: "pre-line" }}
//             >
//                 {orderItem.post.recipient?.address}
//             </p>
//             <p className="text-postDark">
//                 {orderItem.post.recipient?.post_office}
//             </p>
//             <p className="text-postDark">
//                 {orderItem.post.recipient?.police_station},{" "}
//                 {orderItem.post.recipient?.district}
//             </p>
//         </div>
//     </div>
//     {isReady && <MoveableRecipient
//         target={recipientRef}
//         container={constraintsRef.current}
//         draggable={true}
//         // scalable={true}
//         keepRatio={true}
//         // rotatable={true}
//         onDragStart={helper2.onDragStart}
//         onDrag={(e) => {
//             helper2.onDrag(e);
//             updatePosition(e, setColumn2Position);
//         }}
//         snappable={true}
//         snapThreshold={5} // Snap when within 5px
//         snapGap={true}
//         snapGridWidth={10} // Grid size
//         snapGridHeight={10}
//         isDisplaySnapDigit={true}
//         snapContainer={constraintsRef.current}
//     />}

// </div>



// </div>
