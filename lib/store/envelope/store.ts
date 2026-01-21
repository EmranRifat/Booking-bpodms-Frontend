import { Envelope, EnvelopeType, LabelType, PrinterState, PrintType } from "./types";

export const initialPrintTypeState: PrintType[] = [

    {
        id: 1,
        name: "envelope",
        label: "Envelope",
        width: 162,
        height: 229,
        unit: "mm",
    },
    {
        id: 2,
        name: "label",
        label: "Label",
        width: 210,
        height: 297,
        unit: "mm",
    }
]

export const initialLabelTypeState: LabelType[] = [

]

export const initialEnvelopeTypeState: EnvelopeType[] = [
    {
        id: 1,
        name: "A4_210x297mm_Envelope",
        label: "A4 210x297mm Envelope",
        width: 210,
        height: 297,
        unit: "mm",
        scale: .96
    },
    {
        id: 2,
        name: "A4_297x210mm_Envelope",
        label: "A4 297x210mm Envelope",
        width: 297,
        height: 210,
        unit: "mm",
        scale: .68
    },
    {
        id: 3,
        name: "C5_162x229mm_Envelope",
        label: "C5 162x229mm Envelope",
        width: 162,
        height: 229,
        unit: "mm",
        scale: 1.24
    },
    {
        id: 4,
        name: "C5_229x162mm_Envelope",
        label: "C5 229x162xmm Envelope",
        width: 229,
        height: 162,
        unit: "mm",
        scale: .88
    },
    {
        id: 5,
        name: "C4_229x324mm_Envelope",
        label: "C4 229x324mm Envelope",
        width: 229,
        height: 324,
        unit: "mm",
        scale: .88
    },
    {
        id: 6,
        name: "C4_324x229mm_Envelope",
        label: "C4 324x229mm Envelope",
        width: 324,
        height: 229,
        unit: "mm",
        scale: .62
    },
    {
        id: 7,
        name: "DL_110x220mm_Envelope",
        label: "DL 110x220mm Envelope",
        width: 110,
        height: 220,
        unit: "mm",
        scale: 1.83
    },
    {
        id: 8,
        name: "DL_220x110mm_Envelope",
        label: "DL 220x110mm Envelope",
        width: 220,
        height: 110,
        unit: "mm",
        scale: .91
    },
    {
        id: 9,
        name: "6x4in_label",
        label: "6x4in Label",
        width: 6,
        height: 4,
        unit: "in",
        scale: 1.32
    },
    {
        id: 10,
        name: "4x6in_label",
        label: "4x6in Label",
        width: 4,
        height: 6,
        unit: "in",
        scale: 1.98
    },
    {
        id: 11,
        name: "2x3in_label",
        label: "2x3in Label",
        width: 2,
        height: 3,
        unit: "in",
        scale: 3.97
    },
    {
        id: 12,
        name: "3x2in_label",
        label: "3x2in Label",
        width: 3,
        height: 2,
        unit: "in",
        scale: 2.64
    },
]

export const initialEnvelopeState: Envelope =
{
    id: 0,
    order_item_id: 0,
    envelope_type_id: 1,
    post_id: 0,
    name: "A4_Envelope",
    en_name: "A4_Envelope",
    bn_name: "A4_Envelope",
    size: {
        width: 210,
        height: 297,
        unit: "mm",
    },
    color: "transparent",
    position: {
        recipient: {
            left: 400,
            top: 190
        },
        sender: {
            left: 100,
            top: 190
        },
        barcode: {
            left: 250,
            top: 50
        }
    },
    updated_at: "",
    created_at: "",
    fontsizes: "20,20",
}

export const initialPrinterState: PrinterState = {
    printers: [
        {
            id: 1,
            name: "printer1",
            dpi: 300,
        },
        {
            id: 2,
            name: "printer2",
            dpi: 600,
        }
    ]
}



export const label_w2_h3 = ``
export const label_w2_h3_specimen = ``

export const label_w3_h2 = ``
export const label_w3_h2_specimen = ``

export const label_w6_h4 = ``
export const label_w6_h4_specimen = ``

export const label_w4_h6 = ``
export const label_w4_h6_specimen = ``

export const envelope_a4_w210_h297 = ``
export const envelope_a4_w210_h297_specimen = ``

export const envelope_a4_w297_h210 = ``
export const envelope_a4_w297_h210_specimen = ``


export const envelope_c4_w229_h324 = ``
export const envelope_c4_w229_h324_specimen = ``

export const envelope_c4_w324_h229 = ``
export const envelope_c4_w324_h229_specimen = ``

export const envelope_c5_w162_h229 = ``
export const envelope_c5_w162_h229_specimen = ``

export const envelope_c5_w229_h162 = ``
export const envelope_c5_w229_h162_specimen = ``

export const envelope_c6_w162_h114 = ``
export const envelope_c6_w162_h114_specimen = ``

export const envelope_c6_w114_h162 = ``
export const envelope_c6_w114_h162_specimen = ``

export const envelope_dl110_h210 = ``
export const envelope_dl_w110_h210_specimen = ``

export const envelope_dl_w210_h110 = ``
export const envelope_dl_w210_h110_specimen = ``


