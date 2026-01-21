import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import React, { useRef, } from "react";
import { MdPrint } from "react-icons/md";
import html2canvas from "html2canvas";
import { Post } from "@/lib/store/post/types";
import { Order, OrderItem } from "@/lib/store/order/types";
import {
  AddressLocale,
  CommonLocale,
  PrintingLocale,
  ServiceLocale,
} from "@/dictionaries/types";
import Barcode from "react-barcode";
import { ToastContainer, toast } from "react-toastify";
import BookingLabelSVGComponent from "../Order/BookingLabelSVGComponent";
import { Locale } from "@/dictionaries/dictionaty";

interface PrintLabelModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: Post;
  orderItem: OrderItem;
  lang: Locale;
  addressLocale: AddressLocale;
  printingLocale: PrintingLocale;
  serviceLocale: ServiceLocale;
  commonLocale: CommonLocale;
}

export default function PrintLabelModal({
  isOpen,
  onClose,
  post,
  lang,
  orderItem,
  addressLocale,
  printingLocale,
  serviceLocale,
  commonLocale,
}: PrintLabelModalProps) {
  // Independent motion values




  const constraintsRef = useRef<HTMLDivElement>(null);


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



  const handleOkClick = async () => {
    onClose();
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


  return (
    <div key={orderItem.id}>
      <Modal
        key={orderItem.id}
        backdrop="blur"
        isOpen={isOpen}
        onClose={onClose}
        scrollBehavior={"inside"}
        radius="sm"
        size="4xl"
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
                {printingLocale.printing}
              </ModalHeader>

              <ModalBody className="">
                <div className="w-full flex justify-between  my-2 text-gray-500 overflow-hidden" >

                  <div className="flex gap-4">
                    <p className="text-xl text-postDark dark:text-postLight">
                      Label Design
                    </p>

                    <div
                      className="relative group cursor-pointer text-postDark dark:text-postLight text-2xl pt-1"
                      onClick={handlePrint}
                    >
                      <MdPrint />
                    </div>
                  </div>

                  <div className="flex space-x-8">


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

                <div ref={constraintsRef}>
                  <BookingLabelSVGComponent
                    commonLocale={commonLocale}
                    serviceLocale={serviceLocale}
                    addressLocale={addressLocale}
                    lang={lang}
                    item={orderItem}
                  />
                </div>


              </ModalBody>

              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  {commonLocale.close}
                </Button>
                <Button color="success" onPress={handleOkClick} >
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