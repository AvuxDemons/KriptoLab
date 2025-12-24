import { useState } from "react";
import {
  Key,
  Download,
  Copy,
  CheckCircle,
  Loader2,
  AlertCircle,
  Shield,
  Eye,
  EyeOff,
} from "lucide-react";
import { generateKeyPair } from "@/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function GenerateKeys() {
  const [keySize, setKeySize] = useState<512 | 1024 | 2048>(1024);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    private_key: string;
    public_key: string;
    key_size: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"public" | "private" | null>(null);
  const [showPrivateKey, setShowPrivateKey] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await generateKeyPair(keySize);
      setResult(data.result);
    } catch (err: any) {
      setError(err.response?.data?.error || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (type: "public" | "private") => {
    if (!result) return;
    const key = type === "public" ? result.public_key : result.private_key;
    navigator.clipboard.writeText(key);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const downloadKey = (type: "public" | "private") => {
    if (!result) return;
    const key = type === "public" ? result.public_key : result.private_key;
    const filename = type === "public" ? "public_key.pem" : "private_key.pem";

    const blob = new Blob([key], { type: "application/x-pem-file" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          Generate RSA Keys
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Buat pasangan kunci RSA (public & private key) untuk digital
          signature.
        </p>
      </div>

      <div className="grid gap-8">
        <Card className="border-border/50 shadow-lg">
          <CardHeader>
            <CardTitle>Konfigurasi Key</CardTitle>
            <CardDescription>
              Pilih ukuran key untuk generate pasangan kunci RSA.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <button
                onClick={() => setKeySize(512)}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  keySize === 512
                    ? "border-red-500 bg-red-500/5"
                    : "border-border hover:border-red-500/50"
                }`}
              >
                <div className="text-2xl font-bold mb-1">512-bit</div>
                <div className="text-xs text-red-500 font-medium mb-1">
                  ⚠️ TIDAK AMAN
                </div>
                <div className="text-xs text-muted-foreground">
                  Hanya untuk demo. Dapat di-crack dalam hitungan jam dengan
                  komputer modern.
                </div>
              </button>
              <button
                onClick={() => setKeySize(1024)}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  keySize === 1024
                    ? "border-yellow-500 bg-yellow-500/5"
                    : "border-border hover:border-yellow-500/50"
                }`}
              >
                <div className="text-2xl font-bold mb-1">1024-bit</div>
                <div className="text-xs text-yellow-600 font-medium mb-1">
                  ⚠️ DEPRECATED
                </div>
                <div className="text-xs text-muted-foreground">
                  Standar lama (pre-2010). Sudah tidak direkomendasikan untuk
                  penggunaan nyata.
                </div>
              </button>
              <button
                onClick={() => setKeySize(2048)}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  keySize === 2048
                    ? "border-green-500 bg-green-500/5"
                    : "border-border hover:border-green-500/50"
                }`}
              >
                <div className="text-2xl font-bold mb-1">2048-bit</div>
                <div className="text-xs text-green-600 font-medium mb-1">
                  ✓ STANDAR INDUSTRI
                </div>
                <div className="text-xs text-muted-foreground">
                  Direkomendasikan NIST hingga 2030. Aman untuk penggunaan
                  produksi.
                </div>
              </button>
            </div>

            {error && (
              <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            <Button
              onClick={handleGenerate}
              className="w-full"
              size="lg"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Key className="mr-2 h-4 w-4" />
                  Generate Key Pair
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {result && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Success Message */}
            <Card className="border-green-500/20 bg-green-500/5">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">
                    RSA {result.key_size}-bit key pair generated successfully!
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Public Key */}
            <Card className="border-border/50 shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-green-500" />
                    <CardTitle className="text-lg">Public Key</CardTitle>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard("public")}
                    >
                      {copied === "public" ? (
                        <>
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 mr-1" />
                          Copy
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadKey("public")}
                    >
                      <Download className="w-3 h-3 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
                <CardDescription>
                  Bagikan public key ini untuk verifikasi signature.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-xs font-mono">
                  {result.public_key}
                </pre>
              </CardContent>
            </Card>

            {/* Private Key */}
            <Card className="border-orange-500/20 bg-orange-500/5 shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Key className="w-5 h-5 text-orange-500" />
                    <CardTitle className="text-lg">Private Key</CardTitle>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowPrivateKey(!showPrivateKey)}
                    >
                      {showPrivateKey ? (
                        <>
                          <EyeOff className="w-3 h-3 mr-1" />
                          Hide
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3 mr-1" />
                          Show
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard("private")}
                    >
                      {copied === "private" ? (
                        <>
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 mr-1" />
                          Copy
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadKey("private")}
                    >
                      <Download className="w-3 h-3 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
                <CardDescription className="text-orange-600">
                  ⚠️ Simpan private key dengan aman! Jangan bagikan kepada
                  siapapun.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {showPrivateKey ? (
                  <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-xs font-mono">
                    {result.private_key}
                  </pre>
                ) : (
                  <div className="p-4 bg-muted rounded-lg text-center text-muted-foreground">
                    <EyeOff className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">
                      Private key tersembunyi. Klik "Show" untuk menampilkan.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
