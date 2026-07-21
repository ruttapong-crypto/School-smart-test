import { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { push, ref, serverTimestamp, set } from 'firebase/database';
import { db } from '../firebase';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

const LEVEL_STYLES = {
  M1: 'from-blue-500 to-blue-600',
  M2: 'from-green-500 to-green-600',
  M3: 'from-orange-400 to-orange-500',
  M4: 'from-purple-500 to-purple-600',
  M5: 'from-pink-500 to-rose-600',
  M6: 'from-teal-600 to-cyan-700'
};

const BASE_URL = 'http://omnischool.info/dtc/cwkpy/index.php';

export default function QRCodes() {
  const [copied, setCopied] = useState(null);
  const [savedAt, setSavedAt] = useState(null);

  const levels = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'];

  function urlFor(level) {
    return `${BASE_URL}?level=${level}`;
  }

  async function copyUrl(level) {
    await navigator.clipboard.writeText(urlFor(level));
    setCopied(level);
    setTimeout(() => setCopied(null), 1500);
  }

  function openUrl(level) {
    window.open(urlFor(level), '_blank');
  }

  function printCard(level) {
    const w = window.open('', '_blank');
    const canvas = document.getElementById(`qr-${level}`);
    w.document.write(`<img src="${canvas.toDataURL()}" style="width:300px"/><p style="font-family:sans-serif">${urlFor(level)}</p>`);
    w.document.close();
    w.print();
  }

  async function saveQr(level) {
    const qrRef = push(ref(db, 'qr_codes'));
    await set(qrRef, { level, url: urlFor(level), created_at: serverTimestamp() });
    setSavedAt(level);
    setTimeout(() => setSavedAt(null), 1500);
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1">
        <Topbar icon="🔲" title="QR Code สำหรับเข้าสอบแยกตามระดับชั้น" subtitle="ให้นักเรียนสแกน QR Code ของระดับตนเอง ระบบจะกรองข้อสอบให้ตรงกับระดับชั้นโดยอัตโนมัติ" />

        <div className="p-6">
          <div className="flex justify-end mb-4">
            <button className="bg-primary text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-light">
              + สร้าง QR ใหม่
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {levels.map((level, idx) => (
              <div key={level} className="bg-white rounded-xl shadow overflow-hidden">
                <div className={`bg-gradient-to-r ${LEVEL_STYLES[level]} text-white px-4 py-3 flex items-center justify-between`}>
                  <span className="font-semibold">🎓 ระดับชั้น ม.{level.slice(1)}</span>
                  <span className="text-[10px] bg-white/25 px-2 py-0.5 rounded-full">พร้อมใช้งาน</span>
                </div>
                <div className="p-4 flex flex-col items-center">
                  <QRCodeCanvas id={`qr-${level}`} value={urlFor(level)} size={160} includeMargin />
                  <div className="text-xs text-slate-400 mt-2">QR {idx + 1}/6</div>
                  <div className="text-sm font-medium text-slate-700 mt-2">ลิงก์เข้าสอบ ม.{level.slice(1)}</div>
                  <p className="text-xs text-slate-400 text-center mt-1">
                    สแกนแล้วระบบจะเลือกข้อสอบของ ม.{level.slice(1)} โดยอัตโนมัติ
                  </p>
                  <div className="w-full bg-slate-50 border rounded-lg px-2 py-1.5 text-xs text-slate-500 mt-3 truncate">
                    {urlFor(level)}
                  </div>
                  <div className="grid grid-cols-4 gap-2 w-full mt-3 text-xs">
                    <button onClick={() => copyUrl(level)} className="border rounded-lg py-1.5 hover:bg-slate-50">
                      {copied === level ? '✓' : '📋'}
                    </button>
                    <button onClick={() => openUrl(level)} className="border rounded-lg py-1.5 hover:bg-slate-50">🔗</button>
                    <button onClick={() => printCard(level)} className="border rounded-lg py-1.5 hover:bg-slate-50">🖨️</button>
                    <button onClick={() => saveQr(level)} className="border rounded-lg py-1.5 hover:bg-slate-50">
                      {savedAt === level ? '✓' : '💾'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
