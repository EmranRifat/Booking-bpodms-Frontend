import { AddressLocale } from '@/dictionaries/types';
import { OrderItem, Position } from '@/lib/store/order/types';
import { Post } from '@/lib/store/post/types';
import { e_to_b } from '@/lib/utils/EnglishNumberToBengali';
import { formatNumber } from '@/lib/utils/formatNumberToMashul';
import Image from 'next/image';
import React, { useEffect, useState, useRef } from 'react';
import Barcode from 'react-barcode';


interface EnvelopeProps {
    setSenderPosition: React.Dispatch<React.SetStateAction<Position>>;
    setRecipientPosition: React.Dispatch<React.SetStateAction<Position>>;
    setBarcodePosition: React.Dispatch<React.SetStateAction<Position>>;
    recipientPosition: Position;
    senderPosition: Position;
    barcodePosition: Position;
    envelopeType: string;
    orderItem: OrderItem;
    envelopeSize: { width: number; height: number };
    addressLocale: AddressLocale;
}

const EnvelopeDesigner: React.FC<EnvelopeProps> = ({
    envelopeType,
    setSenderPosition,
    setRecipientPosition,
    setBarcodePosition,
    barcodePosition,
    recipientPosition,
    senderPosition,
    envelopeSize,
    addressLocale,
    orderItem
}) => {


    const envelopeRef = useRef<HTMLDivElement>(null);


    const handleDrag = (event: React.MouseEvent, setPosition: React.Dispatch<React.SetStateAction<Position>>) => {

        const envelopeRect = envelopeRef.current!.getBoundingClientRect();

        const newTop = event.clientY - envelopeRect.top - 10;
        const newLeft = event.clientX - envelopeRect.left - 50;

        setPosition(prevPosition => {
            // console.log('recipientPosition:', recipientPosition);
            // console.log('senderPosition:', senderPosition);
            const updatedPosition = {
                top: Math.max(0, Math.min(newTop, envelopeSize.height - 20)),
                left: Math.max(0, Math.min(newLeft, envelopeSize.width - 100))
            };
            return updatedPosition;
        });
    };

    const handleSave = () => {
        const positions = {
            senderPosition,
            recipientPosition
        };
        // axios.post('/api/save-positions', positions)
        //   .then(response => {
        //     // console.log('Positions saved:', response.data);
        //   })
        //   .catch(error => {
        //     console.error('Error saving positions:', error);
        //   });
    };

    return (
        <div style={{ width: envelopeSize.width, height: envelopeSize.height, border: "1px dashed #000000" }} ref={envelopeRef} >
            <div className='absolute top-0 right-0'>
                <div className="relative">

                    <Image
                        src="/static/images/dakmashul.png"
                        alt="costlogo"
                        width={150}
                        height={150}
                    />

                    <p className='absolute top-0 right-0 color-postDarkest'></p>
                    <p className="absolute top-[27%] right-[22%] text-[18px] text-postDarkest font-bold">

                        {formatNumber(orderItem.post.total_cost)}
                    </p>
                    <p className="text-[10px] text-postDarkest font-semibold absolute top-[60%] right-[25%]">Postage Unpaid</p>

                </div>



            </div>

            <div
                style={{ position: 'absolute', top: '20%', left: "50%", cursor: 'move', transform: 'translate(-50%, -50%)' }}>
                <Barcode
                    value={`${orderItem.post.barcode}`}
                    width={1.5}
                    height={50}
                />
            </div>
            <div
                style={{ position: 'absolute', top: senderPosition.top, left: senderPosition.left, cursor: 'move' }}
                onMouseDown={(event) => {
                    const onMouseMove = (e: MouseEvent) => handleDrag(e as unknown as React.MouseEvent, setSenderPosition);
                    const onMouseUp = () => {
                        window.removeEventListener('mousemove', onMouseMove);
                        window.removeEventListener('mouseup', onMouseUp);
                    };
                    window.addEventListener('mousemove', onMouseMove);
                    window.addEventListener('mouseup', onMouseUp);
                }}
            >
                {/* <p className='text-postDark'>{senderPosition.left}, {senderPosition.top}</p> */}
                <p
                    style={{ color: "black" }}
                    // style={{ color: "black", fontSize: senderFontSize }}
                    className="font-bold"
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
            <div
                style={{ position: 'absolute', top: recipientPosition.top, left: recipientPosition.left, cursor: 'move' }}
                onMouseDown={(event) => {
                    const onMouseMove = (e: MouseEvent) => handleDrag(e as unknown as React.MouseEvent, setRecipientPosition);
                    const onMouseUp = () => {
                        window.removeEventListener('mousemove', onMouseMove);
                        window.removeEventListener('mouseup', onMouseUp);
                    };
                    window.addEventListener('mousemove', onMouseMove);
                    window.addEventListener('mouseup', onMouseUp);
                }}
            >
                {/* <p className='text-postDark'>{recipientPosition.left}, {recipientPosition.top}</p> */}
                <p
                    style={{ color: "black" }}
                    // style={{ color: "black", fontSize: recipientFontSize }}
                    className="font-bold"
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
            {/* <button onClick={handleSave} style={{ position: 'absolute', bottom: 10, right: 10 }}>Save</button> */}
        </div>
    );
};

export default EnvelopeDesigner;
