import { createWorker, PSM, type Page } from 'tesseract.js';

const moneyAtEnd = /(?:^|[\s:])(?:₱\s*|PHP\s*|P\s*)?((?:\d{1,3}(?:,\d{3})+|\d+)\s*\.\s*\d{2})\s*[AVTEN]?\s*[|]*$/i;
const totalLabel = /^(?:grand total|amount (?:due|payable)|total (?:amount(?: due)?|sales|due|payable)|net (?:sales|total)|balance due|total)\b[\s:.-]*$/i;
const finalTotal = /^(?:grand total|amount (?:due|payable)|total (?:amount(?: due)?|due|payable)|balance due)\b/i;
const totalsSection = /\bsub\s*total\b|^(?:grand total|total|net (?:sales|total)|amount (?:due|payable)|balance due|cash(?: tendered)?|change)\b/i;
const nonItem = /^(?:\d+\s+items?|qty|quantity|items?|description|price|unit price|thank you|sales invoice|official receipt|tax invoice|receipt|invoice|cashier|terminal|card|gcash|maya|pax|table|order|tin|date|time|tel|phone|branch|address|vat(?:able)?|tax|discount|senior citizen|pwd|service charge|zero[- ]rated)\b/i;
const genericHeader = /^(?:welcome|(?:official |sales |tax )?(?:receipt|invoice)|(?:non[- ]?)?vat\b|tin\b|tel\b|date\b|time\b|no\.|cashier\b|branch\b|www\.|https?:|pos\b|si#|min#|trans#)/i;

function isoDate(year: number, month: number, day: number) {
  if (year < 2000 || year > 2099 || month < 1 || month > 12 || day < 1 || day > 31) return '';
  const value = new Date(Date.UTC(year, month - 1, day));
  return value.getUTCMonth() === month - 1 && value.getUTCDate() === day
    ? value.toISOString().slice(0, 10)
    : '';
}

function dateOnLine(line: string) {
  const iso = line.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
  if (iso) return isoDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const named = line.match(/\b(?:(\d{1,2})[-\s]+)?(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)[-\s]+(?:(\d{1,2})[,\s-]+)?(\d{4}|\d{2})\b/i);
  if (named && Boolean(named[1]) !== Boolean(named[3])) {
    const month = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
      .indexOf(named[2].slice(0, 3).toLowerCase()) + 1;
    return isoDate(Number(named[4]) + (named[4].length === 2 ? 2000 : 0), month, Number(named[1] || named[3]));
  }
  const numeric = line.match(/\b(\d{1,2})[-/](\d{1,2})[-/](\d{4}|\d{2})\b/);
  if (!numeric) return '';
  const [first, second, rawYear] = numeric.slice(1).map(Number);
  if (first <= 12 && second <= 12 && first !== second) return '';
  return isoDate(rawYear + (numeric[3].length === 2 ? 2000 : 0), first > 12 ? second : first, first > 12 ? first : second);
}

export function parseReceiptText(text: string) {
  const lines = text.normalize('NFKC').split(/\r?\n/).map(line => line.trim().replace(/\s+/g, ' ')).filter(Boolean);
  const merchantIndex = lines.slice(0, 7).findIndex(line =>
    /[a-z]{2}/i.test(line) && !genericHeader.test(line) && !nonItem.test(line)
    && !totalsSection.test(line) && !moneyAtEnd.test(line) && !dateOnLine(line)
  );
  const dates = [...new Set(lines.map(dateOnLine).filter(Boolean))];
  const finalTotals = new Set<number>();
  const totals = new Set<number>();
  let printedSubtotal: number | null = null;
  let cash: number | null = null;
  let change: number | null = null;
  const items: { name: string; qty: number; unit: string; unitPrice: number; uncertain: boolean }[] = [];
  let collectingItems = merchantIndex !== -1;

  for (const [index, line] of lines.entries()) {
    const entry = line.match(moneyAtEnd);
    const label = entry ? line.slice(0, entry.index).trim() : line;
    const amount = entry ? numberFromMoney(entry[1]) : null;
    if (/\bsub\s*total\b/i.test(label) && amount !== null) printedSubtotal = amount;
    if (/^cash(?: tendered)?$/i.test(label) && amount !== null) cash = amount;
    if (/^change$/i.test(label) && amount !== null) change = amount;

    if (totalLabel.test(label)) {
      const nextLineAmount = lines[index + 1]?.match(moneyAtEnd);
      const nextValue = nextLineAmount?.index === 0 ? numberFromMoney(nextLineAmount[1]) : null;
      const total = amount ?? nextValue;
      if (total !== null) (finalTotal.test(label) ? finalTotals : totals).add(total);
    }
    if (totalsSection.test(label)) collectingItems = false;
    if (!collectingItems || index <= merchantIndex || amount === null || !/[a-z]{2}/i.test(label) || nonItem.test(label)) continue;

    const explicit = label.match(/^([1-9]\d{0,2})\s*[x×]\s*(.+)$/i);
    const leading = label.match(/^([1-9]\d?)\s+([a-z].+)$/i);
    const qty = Number((explicit ?? leading)?.[1]) || 1;
    const name = (explicit ?? leading)?.[2] ?? label;
    const price = name.match(/\s+@\s*(\d+(?:\.\d{2})?)$/);
    const cleanName = price ? name.slice(0, price.index).trim() : name;
    const matchesPrintedPrice = price && Math.abs(Number(price[1]) * qty - amount) < 0.015;
    items.push({
      name: cleanName,
      qty,
      unit: 'pcs',
      unitPrice: amount / qty,
      uncertain: !explicit && !matchesPrintedPrice
    });
  }

  const selectedTotals = finalTotals.size ? finalTotals : totals;
  const cashTotal = cash !== null && change !== null ? cash - change : null;
  const matchingSubtotal = cashTotal !== null && cashTotal > 0 && printedSubtotal !== null
    && Math.abs(cashTotal - printedSubtotal) < 0.015;
  return {
    merchant: lines[merchantIndex] ?? '',
    date: dates.length === 1 ? dates[0] : '',
    total: selectedTotals.size === 1 ? [...selectedTotals][0]
      : selectedTotals.size === 0 && matchingSubtotal ? printedSubtotal : null,
    items
  };
}

function numberFromMoney(value: string) {
  return Number(value.replace(/[,\s]/g, ''));
}

async function preparePhoto(source: string, rotation: number) {
  const image = new Image();
  image.src = source;
  await image.decode();
  const scale = Math.min(1, 2400 / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const sideways = rotation % 180 !== 0;
  const canvas = document.createElement('canvas');
  canvas.width = sideways ? height : width;
  canvas.height = sideways ? width : height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not prepare the photo');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(rotation * Math.PI / 180);
  context.drawImage(image, -width / 2, -height / 2, width, height);
  return { canvas, context };
}

function boostPrint(context: CanvasRenderingContext2D) {
  const { width, height } = context.canvas;
  const image = context.getImageData(0, 0, width, height);
  const { data } = image;
  const gray = new Uint8Array(width * height);
  for (let n = 0, i = 0; i < gray.length; n += 4, i++) {
    gray[i] = Math.round(data[n] * 0.299 + data[n + 1] * 0.587 + data[n + 2] * 0.114);
  }
  const step = Math.max(6, Math.round(Math.min(width, height) / 45));
  const stride = width + 1;
  const sums = new Uint32Array(stride * (height + 1));
  for (let y = 0; y < height; y++) {
    let row = 0;
    for (let x = 0; x < width; x++) {
      row += gray[y * width + x];
      sums[(y + 1) * stride + x + 1] = row + sums[y * stride + x + 1];
    }
  }
  for (let y = 0; y < height; y++) {
    const top = Math.max(0, y - step);
    const bottom = Math.min(height, y + step + 1);
    for (let x = 0; x < width; x++) {
      const left = Math.max(0, x - step);
      const right = Math.min(width, x + step + 1);
      const sum = sums[bottom * stride + right] - sums[top * stride + right]
        - sums[bottom * stride + left] + sums[top * stride + left];
      const localMean = sum / ((bottom - top) * (right - left));
      const index = y * width + x;
      const level = Math.max(0, Math.min(255, 232 + (gray[index] - localMean) * 3));
      data[index * 4] = data[index * 4 + 1] = data[index * 4 + 2] = level;
    }
  }
  context.putImageData(image, 0, 0);
}

function receiptArea(source: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const { width, height } = source;
  const image = context.getImageData(0, 0, width, height);
  const bands = 60;
  const light = Array.from({ length: bands }, (_, band) => {
    const values: number[] = [];
    for (let y = Math.floor(height * 0.12); y < height * 0.88; y += Math.max(1, Math.floor(height / 50))) {
      const x = Math.floor((band + 0.5) * width / bands);
      const i = (y * width + x) * 4;
      values.push(image.data[i] * 0.299 + image.data[i + 1] * 0.587 + image.data[i + 2] * 0.114);
    }
    return values.sort((a, b) => a - b)[Math.floor(values.length * 0.65)] || 0;
  });
  const center = bands / 2;
  const threshold = Math.max(80, light.slice(center - 5, center + 5).reduce((sum, value) => sum + value, 0) / 10 * 0.75);
  let left = 0;
  let right = bands;
  for (let i = center - 1; i >= 2; i--) {
    if (light.slice(i - 2, i + 1).every(value => value < threshold)) {
      left = i;
      break;
    }
  }
  for (let i = center + 1; i <= bands - 3; i++) {
    if (light.slice(i, i + 3).every(value => value < threshold)) {
      right = i + 1;
      break;
    }
  }
  if (right - left < bands * 0.4) { left = 0; right = bands; }
  const scale = Math.max(1, Math.min(2, 1800 / height));
  const x = Math.floor(left * width / bands);
  const cropWidth = Math.max(1, Math.floor((right - left) * width / bands));
  const crop = document.createElement('canvas');
  crop.width = Math.round(cropWidth * scale);
  crop.height = Math.round(height * scale);
  const cropContext = crop.getContext('2d');
  if (!cropContext) return source;
  cropContext.drawImage(source, x, 0, cropWidth, height, 0, 0, crop.width, crop.height);
  boostPrint(cropContext);
  return crop;
}

function receiptRows(page: Page) {
  const lines = page.blocks?.flatMap(block => block.paragraphs.flatMap(paragraph => paragraph.lines))
    .filter(line => line.text.trim());
  if (!lines?.length) return page.text;
  const center = ({ y0, y1 }: { y0: number; y1: number }) => (y0 + y1) / 2;
  const rows: typeof lines[] = [];
  lines.sort((a, b) => center(a.bbox) - center(b.bbox));
  for (const line of lines) {
    const previous = rows.at(-1);
    const anchor = previous?.[0].bbox;
    const box = line.bbox;
    if (previous && anchor && Math.abs(center(anchor) - center(box)) <= Math.min(anchor.y1 - anchor.y0, box.y1 - box.y0) * 0.5) {
      previous.push(line);
    } else {
      rows.push([line]);
    }
  }
  return rows.map(row => row.sort((a, b) => a.bbox.x0 - b.bbox.x0).map(line => line.text.trim()).join(' ')).join('\n');
}

function rateDraft(receipt: ReturnType<typeof parseReceiptText>, confidence: number) {
  const subtotal = receipt.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  const matches = receipt.total !== null && receipt.items.length > 0 && Math.abs(subtotal - receipt.total) < 0.05;
  return (receipt.total === null ? 0 : 5) + (receipt.date ? 2 : 0) + (receipt.merchant ? 1 : 0)
    + Math.min(receipt.items.length, 4) + (matches ? 4 : 0) + confidence / 100;
}

export async function readReceiptPhoto(source: string, rotation: number, onProgress: (status: string) => void) {
  if (location.protocol === 'file:') {
    throw new Error('Use the browser preview link to read a photo, or enter details manually.');
  }

  const { canvas, context } = await preparePhoto(source, rotation);
  const photo = canvas.toDataURL('image/jpeg', 0.88);
  const assets = new URL('./ocr/', location.href);
  const worker = await new Promise<Awaited<ReturnType<typeof createWorker>>>((resolve, reject) => {
    let failed = false;
    const fail = (error: unknown) => {
      failed = true;
      clearTimeout(timer);
      reject(error);
    };
    const timer = setTimeout(() => fail(new Error('OCR startup timed out')), 30000);
    createWorker('eng', 1, {
      workerPath: new URL('worker.min.js', assets).href,
      workerBlobURL: false,
      corePath: new URL('tesseract-core-lstm.wasm.js', assets).href,
      langPath: assets.href,
      errorHandler: fail,
      logger: ({ status, progress }) => {
        if (status === 'recognizing text') onProgress('Reading receipt… ' + Math.round(progress * 100) + '%');
      }
    }).then((instance) => {
      clearTimeout(timer);
      if (failed) {
        void instance.terminate();
      } else {
        resolve(instance);
      }
    }, fail);
  });
  try {
    const { data } = await worker.recognize(canvas, {}, { blocks: true });
    const rawText = receiptRows(data);
    const receipt = parseReceiptText(rawText);
    const score = rateDraft(receipt, data.confidence);
    if (score >= 14.8) return { photo, receipt, rawText };

    onProgress('Trying a clearer view of the print…');
    try {
      const crop = receiptArea(canvas, context);
      await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_COLUMN });
      const alternate = await worker.recognize(crop, {}, { blocks: true });
      const alternateText = receiptRows(alternate.data);
      const alternateReceipt = parseReceiptText(alternateText);
      if (rateDraft(alternateReceipt, alternate.data.confidence) > score) {
        return { photo, receipt: alternateReceipt, rawText: alternateText };
      }
    } catch (error) {
      if (!rawText.trim()) throw error;
    }
    return { photo, receipt, rawText };
  } finally {
    await worker.terminate();
  }
}
