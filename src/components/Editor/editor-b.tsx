"use client";
import {
    Accordion,
    AccordionItem,
    Button,
    Card,
    CardBody,
    Input,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    Select,
    SelectItem,
    Selection,
    Tab,
    Tabs,
} from "@heroui/react";
import Draggable, { DraggableData, DraggableEvent } from 'react-draggable';
import React, { useCallback, useEffect, useRef, useState, MouseEvent } from "react";
import { MdPrint } from "react-icons/md";
import Image from "next/image";
import { PanInfo, motion, useMotionValue, useMotionValueEvent, useTransform } from "framer-motion";
import html2canvas from "html2canvas";
import { Post } from "@/lib/store/post/types";
import { Order, OrderItem, Position } from "@/lib/store/order/types";
import {
    AddressLocale,
    CommonLocale,
    PrintingLocale,
    ServiceLocale,
} from "@/dictionaries/types";
import {
    Envelope,
    EnvelopePrintInputData,
    EnvelopeStoreRequest,
    EnvelopeType,
    LabelPrintInputData,
    LabelType,
    PrintData,
    PrintType,
} from "@/lib/store/envelope/types";

import { ToastContainer, toast } from "react-toastify";
import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";
import { createEnvelopeDB } from "@/lib/http/envelope/createEnvelope";
import EnvelopeDesigner from "../common/EnvelopeDesigner";
import { initialEnvelopeState, initialPrinterState, initialPrintTypeState } from "@/lib/store/envelope/store";
import BookingLabelSVGComponent from "../Order/BookingLabelSVGComponent";
import { Locale } from "@/dictionaries/dictionaty";
import MaterialInput from "../common/MaterialInput";
import { usePrint } from "@/lib/hooks/printEnvelope";
import { useSearchParams } from "next/navigation";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import Cookies from "js-cookie";
import Barcode from "react-barcode";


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

export interface Node {
    id: number;
    x: number;
    y: number;
}



export default function Editor({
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
    // Independent motion values

    const [position1, setPosition1] = useState<Position>({ left: 0, top: 0 });
    const [position2, setPosition2] = useState<Position>({ left: 100, top: 100 });


    const [activeEnvelopeName, setActiveEnvelopeName] = React.useState<Selection>(
        new Set([envelopeTypes[0].name])
    );

    const [activeLabelName, setActiveLabelName] = React.useState<Selection>(
        new Set([labelTypes[0].name])
    );
    const [activePrinterName, setActivePrinterName] = React.useState<Selection>(
        new Set([initialPrinterState.printers[0].name])
    );

    const [nodes, setNodes] = useState<Node[]>([
        { id: 1, x: 100, y: 100 },
        { id: 2, x: 250, y: 150 },
        { id: 3, x: 400, y: 200 },
    ]);

    const [translation, setTranslation] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

    const [draggingNodeId, setDraggingNodeId] = useState<number | null>(null);

    const selectedGroupRef = useRef<SVGGElement | null>(null);
    const svgRef = useRef<SVGSVGElement | null>(null);
    const selectedElementRef = useRef<SVGGElement | null>(null);
    const offsetRef = useRef<{ x: number; y: number } | null>(null);
    const transformRef = useRef<SVGTransform | null>(null);

    const handleDrag = (
        // event: MouseEvent | TouchEvent | PointerEvent,
        info: PanInfo,
        setPosition: React.Dispatch<React.SetStateAction<Position>>
    ) => {
        setPosition({ left: info.point.x, top: info.point.y });
    };

    const getMousePosition = useCallback((evt: MouseEvent): { x: number; y: number } => {
        if (!svgRef.current) return { x: 0, y: 0 };
        const CTM = svgRef.current.getScreenCTM();
        if (!CTM) return { x: 0, y: 0 };
        return {
            x: (evt.clientX - CTM.e) / CTM.a,
            y: (evt.clientY - CTM.f) / CTM.d,
        };
    }, []);

    const startDrag = useCallback((evt: MouseEvent) => {
        if (evt.target instanceof SVGGElement && evt.target.classList.contains('draggable')) {
            selectedGroupRef.current = evt.target;
            offsetRef.current = getMousePosition(evt);

            const transforms = selectedGroupRef.current.transform.baseVal;

            if (transforms.length === 0 || transforms.getItem(0).type !== SVGTransform.SVG_TRANSFORM_TRANSLATE) {
                const translate = svgRef.current?.createSVGTransform();
                if (translate) {
                    translate.setTranslate(0, 0);
                    selectedGroupRef.current.transform.baseVal.insertItemBefore(translate, 0);
                }
            }

            transformRef.current = transforms.getItem(0);
            if (transformRef.current) {
                offsetRef.current.x -= transformRef.current.matrix.e + translation.x;
                offsetRef.current.y -= transformRef.current.matrix.f + translation.y;
            }
        }
    }, [getMousePosition, translation]);

    const drag = useCallback((evt: MouseEvent) => {
        if (selectedElementRef.current && transformRef.current && offsetRef.current) {
            const coord = getMousePosition(evt);
            transformRef.current.setTranslate(coord.x - offsetRef.current.x, coord.y - offsetRef.current.y);
        }
    }, [getMousePosition]);

    const endDrag = useCallback(() => {
        selectedElementRef.current = null;
    }, []);



    const [activeViewportMode, setActiveViewportMode] = useState<string>("protrait"); // landscape

    const [activeLabelIndex, setActiveLabelIndex] = useState<number>(0);
    const [activePrinterIndex, setActivePrinterIndex] = useState<number>(0);
    const searchParams = useSearchParams()
    const [loading, setLoading] = useState(false);
    const [envelope, setEnvelope] = useState<Envelope>({ ...initialEnvelope });
    const [activeEnvelopeIndex, setActiveEnvelopeIndex] = useState<number>(0);
    const [printType, setPrintType] = useState<PrintType>(initialPrintTypeState[0]);
    const [selectedType, setSelectedType] = useState<Selection>(new Set());

    const [recipientFontSize, setRecipientFontSize] = useState(14);
    const [senderFontSize, setSenderFontSize] = useState(14);
    let order_id = searchParams.get("order")
    // console.log("order_id id in search params = ", order_id)
    let valid_order_id = checkValidNumber(searchParams.get("post"));


    const [bookingLabel, setBookingLabel] = useState<PrintData>({
        order_id: Number(searchParams.get("order")),
        cash_status: 1,
        mashul: 100,
        name: orderItem.post.service_name,
        order_item_id: orderItem.id,
        tracking_number: orderItem.tracking_number,
        address: orderItem.post.recipient.address,
        phone: orderItem.post.recipient.phone,
        status: 1
    });


    const constraintsRef = useRef<HTMLDivElement>(null);

    const [senderPosition, setSenderPosition] = useState<Position>({ left: 0, top: 0 });
    const [barcodePosition, setBarcodePosition] = useState<Position>(orderItem.envelope.position.barcode || { top: 0, left: 0 });

    const [recipientPosition, setRecipientPosition] = useState<Position>({ left: 0, top: 0 });
    const { mutate } = usePrint(Cookies.get('access') || "", bookingLabel);

    const [height, setHeight] = useState(null);
    const [width, setWidth] = useState(null);

    const [envelopeHeight, setEnvelopeHeight] = useState<number>(initialEnvelope.size?.height);
    const [envelopeWidth, setEnvelopeWidth] = useState<number>(initialEnvelope.size?.width);

    const parentDiv = useCallback((node: any) => {
        if (node !== null) {
            setHeight(node.getBoundingClientRect().height);
            setWidth(node.getBoundingClientRect().width);
        }
    }, []);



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
        [string: string]: { left: number; top: number };
    }

    const handleOkClick = async () => {
        setLoading(true);
        // let positions = {
        //   "recipient": `${recipientPosition.X},${recipientPosition.Y}`,
        //   "sender": `${senderPosition.X},${senderPosition.Y}`,
        //   "barcode": `${barcodePosition.X},${barcodePosition.Y}`,
        // }

        mutate()

        let positions: EnvelopePosition = {
            "recipient": { left: recipientPosition.left, top: recipientPosition.top },
            "sender": { left: senderPosition.left, top: senderPosition.top },
            "barcode": { left: barcodePosition.left, top: barcodePosition.top }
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
        window.location.reload();
        // onClose();
    };

    const handleLabelPrint = async () => {
        // console.log("fetch('/user/print-label")
        let access_token = Cookies.get('access');
        let inp_data: LabelPrintInputData = {
            barcode: orderItem.post.barcode,
            mashul: orderItem.post.total_cost,
            recipient: {
                address: orderItem.post.recipient.address,
                district: orderItem.post.recipient.district || '',
                name: orderItem.post.recipient.name || '',
                phone: orderItem.post.recipient.phone || '',
                policestation: orderItem.post.recipient.police_station || '',
                postoffice: orderItem.post.recipient.post_office || '',

            },
            sender: {
                address: orderItem.post.sender.address,
                district: orderItem.post.sender.district || '',
                name: orderItem.post.sender.name || '',
                phone: orderItem.post.sender.phone || '',
                policestation: orderItem.post.sender.police_station || '',
                postoffice: orderItem.post.sender.post_office || '',

            },
            tracking_number: orderItem.tracking_number,
            type: labelTypes[activeLabelIndex].name,
        }

        try {
            const response = await fetch('/api/user/print_label', {
                headers: {
                    'Authorization': `Bearer ${access_token}`
                },
                method: 'POST',
                body: JSON.stringify(inp_data),
            });
            if (!response.ok) {
                throw new Error('Failed to fetch the PDF');
            }
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const pdfWindow = window.open(url);
            if (pdfWindow) {
                pdfWindow.onload = () => {
                    pdfWindow.print();
                };
                // Listen for when the print dialog is closed
                pdfWindow.onafterprint = () => {
                    console.log('Print dialog closed.');
                    // Perform any action after print dialog closes
                };


            }


        } catch (error) {
            console.error('Error printing the label:', error);

        }
    }



    const handleEnvelopePrint = async () => {
        let inp_data: EnvelopePrintInputData = {
            barcode: orderItem.post.barcode,
            mashul: orderItem.post.total_cost,
            sender_position: { ...senderPosition, left: senderPosition.left, top: senderPosition.top },
            recipient_position: { ...recipientPosition, left: recipientPosition.left, top: recipientPosition.top },
            recipient: {
                address: orderItem.post.recipient.address,
                district: orderItem.post.recipient.district || '',
                name: orderItem.post.recipient.name || '',
                phone: orderItem.post.recipient.phone || '',
                policestation: orderItem.post.recipient.police_station || '',
                postoffice: orderItem.post.recipient.post_office || '',

            },
            sender: {
                address: orderItem.post.sender.address,
                district: orderItem.post.sender.district || '',
                name: orderItem.post.sender.name || '',
                phone: orderItem.post.sender.phone || '',
                policestation: orderItem.post.sender.police_station || '',
                postoffice: orderItem.post.sender.post_office || '',

            },
            tracking_number: orderItem.tracking_number,
            type: `${envelopeTypes[activeEnvelopeIndex].name}`,
        }
        // console.log("inp_data", inp_data);
        try {
            const response = await fetch('/api/user/print_envelope', {
                method: 'POST',
                body: JSON.stringify(inp_data),
            });
            if (!response.ok) {
                throw new Error('Failed to fetch the PDF');
            }
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);

            // Create an iframe to display the PDF in the current tab
            const iframe = document.createElement('iframe');
            iframe.style.position = 'fixed';
            iframe.style.width = '100%';
            iframe.style.height = '100%';
            iframe.style.top = '0';
            iframe.style.left = '0';
            iframe.src = url;
            document.body.appendChild(iframe);

            iframe.onload = () => {
                iframe.contentWindow?.print();
                window.onfocus = () => {
                    console.log('Print dialog closed, window regained focus.');
                    document.body.removeChild(iframe);

                    // Remove the focus event listener
                    window.onfocus = null;
                };
            };

            // window.onafterprint = () => {
            //   console.log('Print dialog closed.');
            //   document.body.removeChild(iframe);
            // };




        } catch (error) {
            console.error('Error printing the envelope:', error);

        }
    };




    const handleLabelSelectionChange = (value: Selection) => {
        const selectedValue = Array.from(value)[0] as string;

        const selectedIndex = labelTypes.findIndex(
            (item) => item.name === selectedValue
        );

        if (selectedIndex !== -1) {
            setActiveLabelName(new Set([selectedValue]));
            setActiveLabelIndex(selectedIndex);
        }
    };

    const handlePrinterSelectionChange = (value: Selection) => {
        const selectedValue = Array.from(value)[0] as string;

        const selectedIndex = initialPrinterState.printers.findIndex(
            (item) => item.name === selectedValue
        );

        if (selectedIndex !== -1) {
            setActivePrinterName(new Set([selectedValue]));
            setActivePrinterIndex(selectedIndex);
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

    const handleEnvelopePrintTypeSelectionChange = (value: Selection) => {
        const selectedValue = Array.from(value)[0] as string;

        const selectedIndex = initialPrintTypeState.findIndex(
            (item) => item.name === selectedValue
        );

        if (selectedIndex !== -1) {
            setSelectedType(new Set([selectedValue]));
            setPrintType(initialPrintTypeState[selectedIndex]);
        }
    };

    const mm_to_pixel = (mm: number) => {
        return Math.round(mm * 3.7795275591);
    }

    const inch_to_pixel = (inch: number) => {
        return Math.round(inch * 96);
    }

    const get_pixel_value = (v_type: LabelType): { width: number, height: number } => {
        // console.log("v_type", v_type);
        let width = v_type.width;
        let height = v_type.height;

        return {
            width: inch_to_pixel(width),
            height: inch_to_pixel(height)
        };
    }

    const eventLogger = (e: DraggableEvent, data: DraggableData) => {
        console.log('Event: ', e);
        console.log('Data: ', data);
    };

    const handleSenderDragStart = (e: DraggableEvent, data: DraggableData) => {
        console.log('Dragging started');
        setSenderPosition({ left: data.x, top: data.y });
        eventLogger(e, data);
    };
    const handleRecipientDragStart = (e: DraggableEvent, data: DraggableData) => {
        console.log('Dragging started');
        setRecipientPosition({ left: data.x, top: data.y });
        eventLogger(e, data);
    };

    const handleSenderDrag = (e: DraggableEvent, data: DraggableData) => {
        console.log('Sender Dragging...', data.x, data.y);
        setSenderPosition({ left: data.x, top: data.y });
        // eventLogger(e, data);
    };
    const handleRecipientDrag = (e: DraggableEvent, data: DraggableData) => {
        console.log('Dragging...');
        setRecipientPosition({ left: data.x, top: data.y });
        eventLogger(e, data);
    };

    const handleSenderDragStop = (e: DraggableEvent, data: DraggableData) => {
        console.log('Dragging stopped');
        setSenderPosition({ left: data.x, top: data.y });
        eventLogger(e, data);
    };
    const handleRecipientDragStop = (e: DraggableEvent, data: DraggableData) => {
        console.log('Dragging stopped');
        setRecipientPosition({ left: data.x, top: data.y });
        eventLogger(e, data);
    };



    return (
        <div key={orderItem.id} className="flex flex-col w-full px-4">

            <div className="flex w-full">
                <svg width="400" height="400" style={{ border: '1px solid black' }}>
                    {/* First draggable text group */}
                    <motion.g
                        drag
                        dragConstraints={{ left: 0, right: 350, top: 0, bottom: 350 }}
                        onDrag={(event, info) => handleDrag(info, setPosition1)}
                        style={{ x: position1.left, y: position1.top }}
                    >
                        <text x={position1.left} y={position1.top + 30} fontSize="16" fill="blue">
                            Drag Group 1 - Line 1
                        </text>
                        <text x={position1.left} y={position1.top + 50} fontSize="16" fill="blue">
                            Drag Group 1 - Line 2
                        </text>
                    </motion.g>

                    {/* Second draggable text group */}
                    <motion.g
                        drag
                        dragConstraints={{ left: 0, right: 350, top: 0, bottom: 350 }}
                        onDrag={(event, info) => handleDrag(info, setPosition2)}
                        style={{ x: position2.left, y: position2.top }}
                    >
                        <text x={position2.left} y={position2.top + 30} fontSize="16" fill="green">
                            Drag Group 2 - Line 1
                        </text>
                        <text x={position2.left} y={position2.top + 50} fontSize="16" fill="green">
                            Drag Group 2 - Line 2
                        </text>
                    </motion.g>
                </svg>
                <div>
                    <p className="text-postDark text-lg font-bold pl-2">{printingLocale.printer}</p>
                    <Select
                        size="sm"
                        aria-label="printer"
                        variant="bordered"
                        placeholder="Choose Printer"
                        labelPlacement="outside"
                        id="printer"
                        name="printer"
                        className="text-postDark dark:text-postLight"
                        selectedKeys={activePrinterName}
                        onSelectionChange={(value) =>
                            handlePrinterSelectionChange(value)
                        }
                        classNames={{
                            base: "w-[150px] mx-2 text-postDark",
                            value: "text-md text-postDark",
                            trigger: "text-md text-postDark",
                        }}
                    >
                        {initialPrinterState.printers.map((printer) => (
                            <SelectItem
                                key={printer.name}
                                // value={printer.name}
                                className="text-md text-postDark dark:text-postLight"
                            >
                                {printer.name}
                            </SelectItem>
                        ))}
                    </Select>
                </div>
                <div>
                    <p className="text-postDark text-lg font-bold pl-2">{printingLocale.label}</p>
                    <Select
                        size="sm"
                        aria-label="label"
                        variant="bordered"
                        placeholder="Choose Label"
                        labelPlacement="outside"
                        id="label"
                        name="label"
                        className="text-postDark dark:text-postLight"
                        selectedKeys={activeLabelName}
                        onSelectionChange={(value) =>
                            handleLabelSelectionChange(value)
                        }
                        classNames={{
                            base: "w-[150px] mx-2 text-postDark",
                            value: "text-md text-postDark",
                            trigger: "text-md text-postDark",
                        }}
                    >
                        {labelTypes.map((sizeLabel) => (
                            <SelectItem
                                key={sizeLabel.name}
                                // value={sizeLabel.name}
                                className="text-md text-postDark dark:text-postLight"
                            >
                                {sizeLabel.label}
                            </SelectItem>
                        ))}
                    </Select>
                </div>

            </div>
            <div className="flex items-start justify-center w-full pt-4">
                <div className="flex items-start justify-center w-full pt-4">
                    <div style={{ width: `${get_pixel_value(labelTypes[activeLabelIndex]).width}px`, height: `${get_pixel_value(labelTypes[activeLabelIndex]).height}px` }} className={`flex flex-col border border-postDark border-dashed bg-postLight`}>
                        <div className="flex justify-between">
                            <div className="hover:border border-dashed ss:text-[6px] xxs:text-[6px] xs:text-[8px] sm:text-[10px] md:text-[12px] lg:text-[14px]">
                                <Barcode value={orderItem.post.barcode || "DK20746426CL0001"} height={30} width={1} fontSize={14} />

                            </div>
                            <Image
                                src="/static/images/postcost.jpeg"
                                alt="costlogo"
                                width={130}
                                height={130}
                            />
                        </div>



                        <div id="dragDivContainer" className={`grow relative flex`}>
                            <div className="">

                                <Draggable
                                    axis="both"
                                    bounds="#dragDivContainer"
                                    scale={1}
                                    position={{ x: senderPosition.left, y: senderPosition.top }}
                                    onStart={handleSenderDragStart}
                                    onDrag={handleSenderDrag}
                                    onStop={handleSenderDragStop}

                                >
                                    <div className="cursor-move">
                                        {/* <p>{senderPosition.left} - {senderPosition.top}</p> */}
                                        <div className="px-1 lg:px-2 ss:text-[6px] xxs:text-[6px] xs:text-[8px] sm:text-[10px] md:text-[12px] lg:text-[14px]">
                                            <div className=''>
                                                <p className='text-black bnText'>{addressLocale.sender}</p>
                                                <p className='text-black '>{orderItem.post.sender?.name}</p>
                                                <p className='text-black ' style={{ whiteSpace: 'pre-line' }}>{orderItem.post.sender?.address}</p>
                                                <p className='text-black '>{orderItem.post.sender?.post_office}</p>
                                                <p className='text-black '>{orderItem.post.sender?.police_station}, {orderItem.post.sender?.district}</p>
                                            </div>

                                        </div>

                                    </div>
                                </Draggable>
                            </div>
                            <div className="">

                                <Draggable
                                    axis="both"
                                    bounds="#dragDivContainer"
                                    scale={1}
                                    position={{ x: recipientPosition.left, y: recipientPosition.top }}
                                    onStart={handleRecipientDragStart}
                                    onDrag={handleRecipientDrag}
                                    onStop={handleRecipientDragStop}

                                >
                                    <div className="cursor-move">
                                        {/* <p>{recipientPosition.left} - {recipientPosition.top}</p> */}

                                        <div className="px-1 lg:px-2 ss:text-[6px] xxs:text-[6px] xs:text-[8px] sm:text-[10px] md:text-[12px] lg:text-[14px]">
                                            <div className=''>
                                                <p className='text-black bnText'>{addressLocale.recipient}</p>
                                                <p className='text-black '>{orderItem.post.recipient?.name}</p>
                                                <p className='text-black ' style={{ whiteSpace: 'pre-line' }}>{orderItem.post.recipient?.address}</p>
                                                <p className='text-black '>{orderItem.post.recipient?.post_office}</p>
                                                <p className='text-black '>{orderItem.post.recipient?.police_station}, {orderItem.post.recipient?.district}</p>
                                            </div>
                                        </div>
                                    </div>
                                </Draggable>
                            </div>

                        </div>
                    </div>



                </div>



                {/* <svg
                    width={get_pixel_value(labelTypes[activeLabelIndex]).width}
                    height={get_pixel_value(labelTypes[activeLabelIndex]).height}
                    viewBox={`0 0 ${get_pixel_value(labelTypes[activeLabelIndex]).width} ${get_pixel_value(labelTypes[activeLabelIndex]).height}`}
                    ref={svgRef}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                >
                    <rect
                        x="0"
                        y="0"
                        width={get_pixel_value(labelTypes[activeLabelIndex]).width}
                        height={get_pixel_value(labelTypes[activeLabelIndex]).height}
                        fill="none"
                        stroke="black"
                        strokeWidth="1"
                        strokeDasharray="5, 5"
                    />
                    <text
                        x={400}
                        y={50}
                        fontFamily="roboto_mono"
                        fontSize="26"
                        fill="black"
                    >
                        {orderItem.post.total_cost}
                    </text>

                    <text
                        x="400"
                        y="30"
                        fontFamily="roboto_mono"
                        fontSize="18"
                        fill="black"
                    >
                        Unpaid
                    </text>

                    <g className="draggable" transform={`translate(${translation.x}, ${translation.y})`}>
                        <text x="30" y="100" fontFamily="kalpurush" fontSize="22" fill="black">
                            প্রাপক
                        </text>
                        <text x="30" y="135" fontFamily="roboto_mono" fontSize="14" fill="black">
                            {orderItem.post.recipient.name}
                        </text>
                        <text x="30" y="160" fontFamily="roboto_mono" fontSize="14" fill="black">
                            {orderItem.post.recipient.address}
                        </text>
                        <text x="30" y="185" fontFamily="roboto_mono" fontSize="14" fill="black">
                            {orderItem.post.recipient.post_office}
                        </text>
                        <text x="30" y="210" fontFamily="roboto_mono" fontSize="14" fill="black">
                            {orderItem.post.recipient.police_station}, {orderItem.post.recipient.district}
                        </text>
                        <text x="30" y="235" fontFamily="roboto_mono" fontSize="14" fill="black">
                            {orderItem.post.recipient.phone}
                        </text>
                        <text x="30" y="260" fontFamily="roboto_mono" fontSize="14" fill="black">
                            {orderItem.tracking_number}
                        </text>
                    </g>

                    <g className="draggable" transform={`translate(${translation.x}, ${translation.y})`}>
                        <text x="300" y="100" fontFamily="kalpurush" fontSize="22" fill="black">
                            প্রেরক
                        </text>
                        <text x="300" y="135" fontFamily="roboto_mono" fontSize="14" fill="black">
                            {orderItem.post.sender.name}
                        </text>
                        <text x="300" y="160" fontFamily="roboto_mono" fontSize="14" fill="black">
                            {orderItem.post.sender.address}
                        </text>
                        <text x="300" y="185" fontFamily="roboto_mono" fontSize="14" fill="black">
                            {orderItem.post.sender.post_office}
                        </text>
                        <text x="300" y="210" fontFamily="roboto_mono" fontSize="14" fill="black">
                            {orderItem.post.sender.police_station}, {orderItem.post.sender.district}
                        </text>
                        <text x="300" y="235" fontFamily="roboto_mono" fontSize="14" fill="black">
                            {orderItem.post.sender.phone}
                        </text>
                    </g>
                </svg> */}
            </div>

        </div>
    );
}