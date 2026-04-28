import * as XLSX from 'xlsx';
import * as fs from 'fs';

const buf = fs.readFileSync('Inventario.xlsx');
const wb = XLSX.read(buf);
const sheet = wb.Sheets[wb.SheetNames[0]];
const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
console.log('Headers:', data[0]);
console.log('Row 1:', data[1]);
