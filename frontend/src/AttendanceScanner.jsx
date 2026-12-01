import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { QrCode, Camera, CheckCircle, XCircle } from "lucide-react";

export default function AttendanceScanner({
  events = [],
  apiBaseUrl,
  token,
}) {
  const scannerRef = useRef(null);
  const processingRef = useRef(false);

  const [selectedEventId, setSelectedEventId] = useState("");
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    if (events.length > 0 && !selectedEventId) {
      setSelectedEventId(events[0]._id);
    }
  }, [events, selectedEventId]);

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;
      if (scanner?.isScanning) {
        scanner.stop().catch(() => {});
      }
    };
  }, []);

  const stopScanner = async () => {
    const scanner = scannerRef.current;

    if (scanner?.isScanning) {
      try {
        await scanner.stop();
      } catch (error) {
        console.error("Scanner stop error:", error);
      }
    }

    setScanning(false);
  };

  const handleScan = async (decodedText) => {
    if (processingRef.current || !selectedEventId) return;

    processingRef.current = true;
    setLoading(true);
    setMessage("Verifying QR pass...");
    setMessageType("");

    try {
      const response = await fetch(`${apiBaseUrl}/attendance/scan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          qrToken: decodedText,
          eventId: selectedEventId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Attendance verification failed"
        );
      }

      setMessage(
        data.message || "Attendance marked successfully! 10 points awarded."
      );
      setMessageType("success");
      await stopScanner();
    } catch (error) {
      setMessage(error.message || "Unable to verify QR pass.");
      setMessageType("error");
    } finally {
      setLoading(false);
      processingRef.current = false;
    }
  };

  const startScanner = async () => {
    if (!selectedEventId) {
      setMessage("Please select an event first.");
      setMessageType("error");
      return;
    }

    setMessage("");
    setMessageType("");

    try {
      const scanner = new Html5Qrcode("clubconnect-qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        handleScan,
        () => {}
      );

      setScanning(true);
    } catch (error) {
      setMessage("Camera access failed. Please allow camera permission.");
      setMessageType("error");
      console.error("Camera error:", error);
    }
  };

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-[#7b263f]/10 p-3">
          <QrCode size={25} className="text-[#7b263f]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            QR Attendance Scanner
          </h2>
          <p className="text-sm text-gray-500">
            Scan student event passes to mark attendance
          </p>
        </div>
      </div>

      <label className="mb-2 block text-sm font-semibold text-gray-700">
        Select Event
      </label>

      <select
        value={selectedEventId}
        onChange={(e) => setSelectedEventId(e.target.value)}
        disabled={scanning || loading}
        className="mb-5 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none focus:border-[#7b263f]"
      >
        <option value="">Choose an event</option>
        {events.map((event) => (
          <option key={event._id} value={event._id}>
            {event.title || event.name || "Untitled Event"}
          </option>
        ))}
      </select>

      <div className="overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50 p-3">
        <div id="clubconnect-qr-reader" className="min-h-[250px] w-full" />
        {!scanning && (
          <div className="py-5 text-center text-sm text-gray-500">
            <Camera size={30} className="mx-auto mb-2 text-gray-400" />
            Camera preview will appear here
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        {!scanning ? (
          <button
            onClick={startScanner}
            disabled={loading || !selectedEventId}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#7b263f] px-5 py-3 font-semibold text-white transition hover:bg-[#641d33] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Camera size={18} />
            Start Scanner
          </button>
        ) : (
          <button
            onClick={stopScanner}
            className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100"
          >
            Stop Scanner
          </button>
        )}
      </div>

      {message && (
        <div
          className={`mt-4 flex items-start gap-2 rounded-xl p-4 text-sm ${
            messageType === "success"
              ? "bg-green-50 text-green-700"
              : messageType === "error"
              ? "bg-red-50 text-red-700"
              : "bg-gray-50 text-gray-700"
          }`}
        >
          {messageType === "success" ? (
            <CheckCircle size={19} />
          ) : messageType === "error" ? (
            <XCircle size={19} />
          ) : null}
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}
