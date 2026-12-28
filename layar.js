const BERJUDUL = 0x00C00000;
const LATAR = new Set(['Progman', 'WorkerW', 'Shell_TrayWnd', 'Shell_SecondaryTrayWnd', 'Windows.UI.Core.CoreWindow', 'XamlExplorerHostIslandWindow']);

function bacaJendela() {
  const koffi = require('koffi');
  const user32 = koffi.load('user32.dll');
  const RECT = koffi.struct('RECT', { left: 'int32', top: 'int32', right: 'int32', bottom: 'int32' });
  const MONITORINFO = koffi.struct('MONITORINFO', { cbSize: 'uint32', rcMonitor: RECT, rcWork: RECT, dwFlags: 'uint32' });
  const GetForegroundWindow = user32.func('intptr __stdcall GetForegroundWindow()');
  const GetWindowRect = user32.func('int __stdcall GetWindowRect(intptr hWnd, _Out_ RECT *lpRect)');
  const GetClassNameW = user32.func('int __stdcall GetClassNameW(intptr hWnd, _Out_ uint16_t *lpClassName, int nMaxCount)');
  const GetWindowLongW = user32.func('int32 __stdcall GetWindowLongW(intptr hWnd, int nIndex)');
  const IsWindowVisible = user32.func('int __stdcall IsWindowVisible(intptr hWnd)');
  const MonitorFromWindow = user32.func('intptr __stdcall MonitorFromWindow(intptr hWnd, uint32 dwFlags)');
  const GetMonitorInfoW = user32.func('int __stdcall GetMonitorInfoW(intptr hMonitor, _Inout_ MONITORINFO *lpmi)');
  const kosong = { left: 0, top: 0, right: 0, bottom: 0 };

  function periksa(h) {
    if (!h || !IsWindowVisible(h)) return null;
    const huruf = new Uint16Array(256);
    const kelas = String.fromCharCode(...huruf.subarray(0, GetClassNameW(h, huruf, 256)));
    const r = {};
    const info = { cbSize: koffi.sizeof(MONITORINFO), rcMonitor: kosong, rcWork: kosong, dwFlags: 0 };
    const monitor = MonitorFromWindow(h, 2);
    if (!GetWindowRect(h, r) || !GetMonitorInfoW(monitor, info)) return null;
    const m = info.rcMonitor;
    const berjudul = (GetWindowLongW(h, -16) & BERJUDUL) === BERJUDUL;
    const menutupi = r.left <= m.left && r.top <= m.top && r.right >= m.right && r.bottom >= m.bottom;
    return { monitor, penuh: menutupi && !berjudul && !LATAR.has(kelas) };
  }

  return { depan: GetForegroundWindow, periksa };
}

function pendeteksi({ depan, periksa }) {
  let terakhir = 0;
  return () => {
    const h = depan();
    const d = periksa(h);
    if (d && d.penuh) {
      terakhir = h;
      return true;
    }
    if (!terakhir) return false;
    const t = periksa(terakhir);
    if (!t || !t.penuh) {
      terakhir = 0;
      return false;
    }
    return !d || d.monitor !== t.monitor;
  };
}

module.exports = { bacaJendela, pendeteksi };
