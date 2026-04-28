import fs from 'fs';
import * as XLSX from 'xlsx';

const buf = fs.readFileSync('Inventario.xlsx');
const wb = XLSX.read(buf);
const sheet = wb.Sheets[wb.SheetNames[0]];
const headers = XLSX.utils.sheet_to_json(sheet, { header: 1 })[0];
console.log(JSON.stringify(headers));
