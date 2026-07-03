import { useState,useEffect } from "react";
import {
  Link2,
  Copy,
  Calendar,
  Loader2,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Notyf } from "notyf";
import "notyf/notyf.min.css";
import { 
  BrowserRouter,Routes,
  Route,useParams } from "react-router-dom";

const notyf = new Notyf({
  duration: 3000,
  position: {
    x: "right",
    y: "top",
  },
});

function UrlShortener() {
  const [longUrl, setLongUrl] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [expiresAt, setExpiresAt] = useState("1M");
  const [shortUrl, setShortUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const isValidUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleShorten = async () => {
    if (!longUrl.trim()) {
      notyf.error("Please enter a URL");
      return;
    }

    if (!isValidUrl(longUrl)) {
      notyf.error("Please enter a valid URL");
      return;
    }

    setShortUrl("");

    let now = new Date();
    let expireDate = new Date(now);

    switch (expiresAt) {
      case "1D":
        expireDate.setDate(now.getDate() + 1);
        break;

      case "5D":
        expireDate.setDate(now.getDate() + 5);
        break;

      case "7D":
        expireDate.setDate(now.getDate() + 7);
        break;

      case "1M":
        expireDate.setMonth(now.getMonth() + 1);
        break;

      default:
        expireDate.setMonth(now.getMonth() + 1);
    }

    const body = {
      originalUrl: longUrl,
      customAlias: customAlias || null,
      expiresAt: expireDate.toISOString(),
    };

    try {
      setLoading(true);

      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/shorten`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        const data = await res.json();

        const frontendUrl = `${import.meta.env.VITE_FRONTEND_URL}/${data.code}`;

        setShortUrl(frontendUrl);

        notyf.success("URL shortened successfully!");
      } else if (res.status === 400) {
        notyf.error("Bad request. Check your URL.");
      } else if (res.status === 404) {
        notyf.error("URL not found.");
      } else if (res.status === 409) {
        notyf.error("Alias already exists. Try a different alias.");
      } else {
        notyf.error("Something went wrong.");
      }
    } catch (err) {
      notyf.error("Error connecting to server.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      notyf.success("Copied to clipboard");
    } catch {
      notyf.error("Failed to copy URL");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="w-full max-w-xl">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-indigo-500/10 mb-4">
              <Link2 className="h-7 w-7 text-indigo-400" />
            </div>

            <h1 className="text-3xl font-bold text-white">URL Shortener</h1>

            <p className="text-slate-400 mt-2">
              Create clean, shareable links instantly.
            </p>
          </div>

          <div className="space-y-5">
            {/* Long URL */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Long URL
              </label>

              <input
                type="text"
                value={longUrl}
                onChange={(e) => setLongUrl(e.target.value)}
                placeholder="https://example.com/very-long-url"
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />

              {longUrl && (
                <div className="mt-2 flex items-center gap-2 text-sm">
                  {isValidUrl(longUrl) ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-green-400" />
                      <span className="text-green-400">Valid URL</span>
                    </>
                  ) : (
                    <span className="text-red-400">Invalid URL</span>
                  )}
                </div>
              )}
            </div>

            {/* Alias */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Custom Alias (Optional)
              </label>

              <input
                type="text"
                value={customAlias}
                onChange={(e) => setCustomAlias(e.target.value)}
                placeholder="my-custom-link"
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Link Expiry
              </label>

              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "1 Day", value: "1D" },
                  { label: "5 Days", value: "5D" },
                  { label: "7 Days", value: "7D" },
                  { label: "1 Month", value: "1M" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setExpiresAt(option.value)}
                    className={`rounded-xl border py-3 text-sm font-medium transition-all cursor-pointer
          ${
            expiresAt === option.value
              ? "border-indigo-500 bg-indigo-500 text-white"
              : "border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600"
          }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <p className="text-xs text-slate-500 mt-2">
                Choose how long this short link should remain active.
              </p>
            </div>

            {/* Button */}
            <button
              onClick={handleShorten}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed px-5 py-3 text-white font-medium transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Shortening...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  Shorten URL
                </>
              )}
            </button>
          </div>

          {/* Result */}
          {shortUrl && (
            <div className="mt-8 border border-green-500/20 bg-green-500/5 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="h-5 w-5 text-green-400" />
                <span className="font-medium text-green-400">
                  URL Shortened Successfully
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  readOnly
                  value={shortUrl}
                  className="flex-1 rounded-lg bg-slate-800 border border-slate-700 px-4 py-3 text-white"
                />

                <button
                  onClick={copyToClipboard}
                  className="px-4 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 transition cursor-pointer"
                >
                  <Copy className="h-5 w-5 text-white" />
                </button>
              </div>
            </div>
          )}

          {!shortUrl && (
            <div className="mt-8 text-center text-slate-500 text-sm">
              Enter a URL above to generate a shortened link.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RedirectPage() {
  const { code } = useParams();

  useEffect(() => {
    const url = `${import.meta.env.VITE_API_BASE_URL}/${code}`
    window.location.href = url;
  }, [code]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <p className="text-gray-800 font-semibold text-lg">Redirecting...</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<UrlShortener />} />
        <Route path="/:code" element={<RedirectPage />} />
      </Routes>
    </BrowserRouter>
  );
}
