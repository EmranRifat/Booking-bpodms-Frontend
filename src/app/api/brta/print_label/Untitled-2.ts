import { NextResponse } from 'next/server';
import PDFDocument from 'pdfkit';
import SVGtoPDF from 'svg-to-pdfkit';
import { DOMImplementation, XMLSerializer } from 'xmldom';
import stream from 'stream';
import JsBarcode from 'jsbarcode';
import { formatNumber } from '@/lib/utils/formatNumberToMashul';


const backgroundSvg_w2_h3 = `<svg ...`

const backgroundSvg_w2_h3_specimen = `<svg ...`

const backgroundSvg_w4_h6 = `<svg ...`;

const backgroundSvg_w4_h6_specimen = `<svg ...`

interface InputData {
	user: string;
	account_user_uuid: string;
	merchant_name: string;
	custname: string;
	custaddress: string;
	post_office: string;
	post_code: string;
	police_station: string;
	district: string;
	custphone: string;
	orderid: string;
	barcode: string;
	weight: string;
	cash: string;
	mashul: number;
	reprint: string;
	tracking_number: number;
}

let bengaliFont = 'fonts/kalpurush.ttf';
let englishFont = 'fonts/roboto_mono.ttf';
let englishBoldFont = 'fonts/roboto-mono/RobotoMono-Bold.ttf';
// let englishFont = 'fonts/roboto-mono/RobotoMono-Bold.ttf';

function isBengali(text: string): boolean {
	// Unicode range for Bengali characters
	const bengaliRange = /[\u0980-\u09FF]/;

	if (bengaliRange.test(text)) {
		return true;
	} else {
		return false;
	}
}

function formatCurrentDateTime(): { date: string, time: string } {
	const now = new Date();

	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0'); // Months are zero-based
	const day = String(now.getDate()).padStart(2, '0');

	const hours = String(now.getHours()).padStart(2, '0');
	const minutes = String(now.getMinutes()).padStart(2, '0');
	const seconds = String(now.getSeconds()).padStart(2, '0');

	return { date: `${year}-${month}-${day}`, time: `${hours}:${minutes}:${seconds}` };
}

function handleMixedText(doc: any, text: string, x: number, y: number, english_font_name: string, bengali_font_name: string, english_font_size: number, bengali_font_size: number, linegap: number) {
	let currentX = x;
	let currentText = '';
	let currentFontIsBengali = isBengali(text[0]);

	for (let i = 0; i < text.length; i++) {
		const char = text[i];
		const charIsBengali = isBengali(char);

		if (charIsBengali !== currentFontIsBengali) {
			if (currentFontIsBengali) {
				doc.font(bengaliFont).fontSize(bengali_font_size).text(currentText, currentX, y, { continued: true });
			} else {
				doc.font(englishFont).fontSize(english_font_size).text(currentText, currentX, y, { continued: true });
			}

			currentText = '';
			currentFontIsBengali = charIsBengali;
		}

		// Accumulate the current character
		currentText += char;
	}

	// Render the final block of text
	if (currentFontIsBengali) {
		doc.font(bengali_font_name).fontSize(bengali_font_size).text(currentText, currentX, y, { continued: true, lineGap: linegap, width: 550 });
	} else {
		doc.font(english_font_name).fontSize(english_font_size).text(currentText, currentX, y, { continued: true, lineGap: linegap, width: 550 });
	}

	// Finalize the text block
	doc.text('', currentX, y);
}


// Function to validate input data
function validateInput(body: any): InputData | null {
	// Validate and parse input data
	const { custname, custaddress, custphone, orderid, barcode, cash, mashul, tracking_number, user, merchant_name, post_office, post_code, police_station, district, weight, reprint, account_user_uuid } = body;
	// console.log("----------->", custname, custaddress, custphone, orderid, barcode, cash)
	// Basic validation example - you can add more complex validation as needed
	if (!custname || !custaddress || !custphone || !orderid || !barcode || !cash || !mashul || !tracking_number || !user || !merchant_name || !post_office || !post_code || !police_station || !district || !weight || !account_user_uuid) {
		return null;
	}
	// console.log(custaddress.length)

	return {
		user: String(user),
		account_user_uuid: String(account_user_uuid),
		custname: custname == 'N/A' ? "" : String(custname),
		custaddress: custaddress == 'N/A' ? "" : String(custaddress),
		post_office: post_office == 'N/A' ? "" : String(post_office),
		post_code: post_code == 'N/A' ? "" : String(post_code),
		police_station: police_station == 'N/A' ? "" : String(police_station),
		district: district == 'N/A' ? "" : String(district),
		custphone: custphone == 'N/A' ? "" : String(custphone),
		weight: String(weight),
		orderid: String(orderid),
		barcode: String(barcode),
		cash: cash == 'N/A' ? "" : cash,
		mashul: mashul,
		reprint: reprint && reprint.length > 0 ? String(reprint) : "N",
		merchant_name: merchant_name == 'N/A' ? "" : merchant_name,
		tracking_number: tracking_number == 'N/A' ? "" : tracking_number
	};
}

export async function POST(request: Request) {

	

	// console.log("post req label print hit", request)
	let req_json = await request.json();
	const inputData: InputData | null = validateInput(req_json);
	if (!inputData) {
		return NextResponse.json({ error: 'Invalid input data. Please provide all required fields.' }, { status: 400 });
	}
	console.log("inputData", inputData)
	

	console.log("inputData", JSON.stringify(inputData))


	let width = 580

	const doc = new PDFDocument({ layout: "portrait", font: englishFont, size: [width, width * 1.5] });
	// console.log("inputData", inputData)
	// Stream the PDF to a buffer
	const pdfStream = new stream.PassThrough();
	doc.pipe(pdfStream);
	if (inputData.user == "test") {
		SVGtoPDF(doc, backgroundSvg_w2_h3_specimen, 0, 0);
	} else {
		SVGtoPDF(doc, backgroundSvg_w2_h3, 0, 0);
	}

	// doc.font('fonts/kalpurush.ttf').fontSize(30).text("প্রাপক", 80, 370, {})
	let english_font_size = 35
	let bengali_font_size = 34
	let cust_start = 300
	let cust_start_x = 20
	let cust_gap = 40
	let paragraph_line_gap = 1
	let last_cust_start = cust_start
	function get_gap() {
		last_cust_start = last_cust_start + cust_gap
		return last_cust_start
	}
	function addGap(gap: number) {
		last_cust_start = last_cust_start + gap
	}


	const xmlSerializer = new XMLSerializer();

	// Create a new document with the XHTML namespace
	const document = new DOMImplementation().createDocument('http://www.w3.org/1999/xhtml', 'html', null);

	// Create a new SVG element with the SVG namespace
	const svgNode = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

	// Generate the barcode and append it to the SVG element
	JsBarcode(svgNode, inputData.barcode, {
		xmlDocument: document,
		width: 4.4,
		height: 120,
		fontOptions: 'bold',
		fontSize: 45
	});

	// Serialize the SVG element to a string
	const svgText = xmlSerializer.serializeToString(svgNode);

	// Output the serialized SVG text
	// // console.log(svgText);

	// const barcodeSVG = await generateBarcodeSVG('DP700044425BD');
	SVGtoPDF(doc, svgText, cust_start_x, 190);
	// doc.font(englishFont).fontSize(26).text(`${formatNumber(Number(inputData.mashul))}`, 367, 125, {})


	doc.font(englishBoldFont).fontSize(22).text("7xgNwCvQxRwp", 275, 105, {})

	
    doc.font('fonts/ArialMT.ttf').fontSize(30).text(`${formatNumber(Number(inputData.mashul))}`, 305, 77, {})
    // doc.font('fonts/ArialMT.ttf').fontSize(20).text("Postage Unpaid", 348, 180, {})
    doc.font('fonts/ArialMT.ttf').fontSize(20).text("Postage Paid", 294, 135, {})

	


	doc.save() // Save the current graphic state
		.rotate(-90, { origin: [200, 175] }) // Rotate by 45 degrees around the point (358, 130)
		.font('fonts/ArialMT.ttf')
		.fontSize(26)
		.text("DMS Online", 200, 175);
	doc.restore();

	doc.save() // Save the current graphic state
		.rotate(-90, { origin: [492, 172] }) // Rotate by 45 degrees around the point (358, 130)
		.font('fonts/ArialMT.ttf')
		.fontSize(26)
		.text(`${formatCurrentDateTime().date}`, 492, 172, { width: 180 });
	doc.restore();

	doc.save() // Save the current graphic state
		.rotate(-90, { origin: [520, 157] }) // Rotate by 45 degrees around the point (358, 130)
		.font('fonts/ArialMT.ttf')
		.fontSize(26)
		.text(`${formatCurrentDateTime().time}`, 520, 157, { width: 180 });
	doc.restore();


	handleMixedText(doc, `${inputData.custname}`, cust_start_x, get_gap(), englishBoldFont, bengaliFont, english_font_size, bengali_font_size, paragraph_line_gap)
	
	handleMixedText(doc, `${inputData.custaddress}`, cust_start_x, get_gap(), englishBoldFont, bengaliFont, english_font_size, bengali_font_size, -5)
	
	let po_name = `${inputData.post_office} ${inputData.post_code}, ${inputData.district}`
	handleMixedText(doc, po_name, cust_start_x, get_gap(), englishBoldFont, bengaliFont, english_font_size, bengali_font_size, -5)
	
	if (inputData.custphone.length > 0) {
		if (isBengali(inputData.custphone)) {
			doc.font(bengaliFont).fontSize(bengali_font_size).text(`Phone: ${inputData.custphone}`, cust_start_x, get_gap(), {})
		} else {
			doc.font(englishBoldFont).fontSize(english_font_size).text(`Phone: ${inputData.custphone}`, cust_start_x, get_gap(), {})
		}
	}
	
	handleMixedText(doc, `${inputData.merchant_name}.  COD: ${inputData.cash == "Y" ? "Yes" : "No"}`, cust_start_x, get_gap(), englishBoldFont, bengaliFont, english_font_size, bengali_font_size, paragraph_line_gap)
	doc.font(englishBoldFont).fontSize(english_font_size).text(`${inputData.orderid}`, cust_start_x, get_gap(), {})
	doc.font(englishBoldFont).fontSize(english_font_size).text(`Weight: ${numberWithCommas(Number(inputData.weight))} gm`, cust_start_x, get_gap(), {})
	// doc.font(englishFont).fontSize(20).text(`Cash: ${inputData.cash == "Y" ? "True" : "False"}`, cust_start_x, get_gap(), {})

	doc.end();

	// Wait for the PDF to be fully generated
	const buffer = await new Promise<Buffer>((resolve, reject) => {
		const chunks: Uint8Array[] = [];
		pdfStream.on('data', (chunk) => chunks.push(chunk));
		pdfStream.on('end', () => resolve(Buffer.concat(chunks)));
		pdfStream.on('error', reject);
	});

	return new NextResponse(buffer, {
		headers: {
			'Content-Type': 'application/pdf',
			'Content-Disposition': `attachment; filename="order-label-${inputData.orderid}.pdf"`,
		},
	});
}

function numberWithCommas(x: number) {
	let numStr = x.toString();
	let lastThree = numStr.substring(numStr.length - 3);
	let otherNumbers = numStr.substring(0, numStr.length - 3);

	if (otherNumbers !== '') {
		lastThree = ',' + lastThree;
	}

	return otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;
}
