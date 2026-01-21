import {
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
import React, { useCallback, useEffect, useRef, useState } from "react";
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
import { initialEnvelopeState, initialPrintTypeState } from "@/lib/store/envelope/store";
import BookingLabelSVGComponent from "../Order/BookingLabelSVGComponent";
import { Locale } from "@/dictionaries/dictionaty";
import MaterialInput from "../common/MaterialInput";
import { usePrint } from "@/lib/hooks/printEnvelope";
import { useSearchParams } from "next/navigation";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import Cookies from "js-cookie";


interface PrintEnvelopeModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: Post;
  orderItem: OrderItem;
  initialEnvelope: Envelope;
  addressLocale: AddressLocale;
  printingLocale: PrintingLocale;
  commonLocale: CommonLocale;
  serviceLocale: ServiceLocale;
  lang: Locale;
  envelopeTypes: EnvelopeType[];
}


export default function PrintEnvelopeModal({
  isOpen,
  onClose,
  post,
  initialEnvelope,
  orderItem,
  addressLocale,
  printingLocale,
  serviceLocale,
  lang,
  commonLocale,
  envelopeTypes,
}: PrintEnvelopeModalProps) {
  // Independent motion values



  const [activeEnvelopeName, setActiveEnvelopeName] = React.useState<Selection>(
    new Set([envelopeTypes[0].name])
  );


  const [activeLabelIndex, setActiveLabelIndex] = useState<number>(0);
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



  const [senderPosition, setSenderPosition] = useState<Position>(orderItem.envelope.position.sender || { top: 150, left: 70 });
  const [barcodePosition, setBarcodePosition] = useState<Position>(orderItem.envelope.position.barcode || { top: 50, left: 250 });

  const [recipientPosition, setRecipientPosition] = useState<Position>(orderItem.envelope.position.recipient || { top: 190, left: 400 });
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

  useEffect(() => {
    // console.log("orderItem", orderItem);
    // console.log("post", post);
  }, [height, width]);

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
      type: envelopeTypes[activeLabelIndex].name,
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

  return (
    <div key={orderItem.id}>
      <Modal
        key={orderItem.id}
        backdrop="blur"
        isOpen={isOpen}
        onClose={onClose}
        scrollBehavior={"inside"}
        radius="sm"
        size="full"
        classNames={{
          body: "px-1 sm:px-1 lg:px-6",
          base: "border-dgenLight",
          header: "border-b-1 border-dgenLight",
          footer: "border-t-1 border-dgenLight",
          closeButton: "hover:bg-white/5 active:bg-white/10",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1 text-postDark dark:text-postLight">
                <div className="flex justify-between items-center">
                  <p>{printingLocale.printing}</p>

                </div>
              </ModalHeader>

              <ModalBody>
                <div className="flex w-full flex-col min-h-[60%] relative">

                  <Tabs aria-label="PrintType" color="primary" variant="bordered" className="">
                    {initialPrintTypeState.map(print_type => (
                      <Tab
                        key={print_type.name}
                        title={
                          <div className="flex items-center">

                            <span>{print_type.label}</span>
                          </div>
                        }
                      >
                        {
                          print_type.name == "label" && (
                            <div>


                              <div>
                                <BookingLabelSVGComponent
                                  commonLocale={commonLocale}
                                  serviceLocale={serviceLocale}
                                  addressLocale={addressLocale}
                                  lang={lang}
                                  item={orderItem}
                                />
                              </div>
                            </div>

                          )
                        }
                        {
                          (
                            <div className="">

                              <div>
                                <div className="flex items-center absolute top-2 right-0">

                                  <p className="text-postDark dark:text-postLight">{envelopeTypes[activeEnvelopeIndex].width}x{envelopeTypes[activeEnvelopeIndex].height}{envelopeTypes[activeEnvelopeIndex].unit || "mm"}</p>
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
                                  <div className="flex cursor-pointer" onClick={handleEnvelopePrint}>

                                    <Image
                                      src="/static/images/print.svg"
                                      alt="print"
                                      width={40}
                                      height={40}
                                    />
                                  </div>
                                </div>

                              </div>

                              <div className="flex justify-center items-center">



                                <div className="flex items-stretch bg-postEnvelopeOne border border-1 border-postDark relative" style={{ width: `${envelopeTypes[activeEnvelopeIndex].height * 3}px`, height: `${envelopeTypes[activeEnvelopeIndex].width * 3}px` }}>
                                  <div ref={constraintsRef} style={{ width: `${envelopeTypes[activeEnvelopeIndex].height * 3}px`, height: `${envelopeTypes[activeEnvelopeIndex].width * 3}px` }}>

                                    <EnvelopeDesigner
                                      barcodePosition={barcodePosition}
                                      recipientPosition={recipientPosition}
                                      senderPosition={senderPosition}
                                      setBarcodePosition={setBarcodePosition}
                                      setRecipientPosition={setRecipientPosition}
                                      setSenderPosition={setSenderPosition}
                                      addressLocale={addressLocale}
                                      orderItem={orderItem}
                                      envelopeType="Standard"
                                      envelopeSize={{ width: envelopeTypes[activeEnvelopeIndex].height * 3, height: envelopeTypes[activeEnvelopeIndex].width * 3 }}
                                    />
                                  </div>



                                </div>
                              </div>

                            </div>
                          )
                        }


                      </Tab>
                    ))}

                  </Tabs>
                </div>

              </ModalBody>

              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  {commonLocale.close}
                </Button>
                <Button color="success" onPress={handleOkClick} isLoading={loading}>
                  {commonLocale.ok}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
      <ToastContainer />
    </div>
  );
}