import { useState } from "react";
import {
    CheckCircle,
    XCircle,
    Upload,
    Copy,
    Loader2,
    AlertCircle,
    FileText,
    Image,
    ArrowRight,
    Shield,
} from "lucide-react";
import { verifySignature, extractAndVerify } from "@/api";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Mode = "verify-text" | "extract-and-verify";

export default function Verify() {
    const [mode, setMode] = useState<Mode>("verify-text");
    const [message, setMessage] = useState("");
    const [signature, setSignature] = useState("");
    const [publicKey, setPublicKey] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const handleKeyFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setPublicKey(event.target?.result as string);
                setError(null);
            };
            reader.readAsText(file);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
            setResult(null);
            setError(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (mode === "verify-text") {
            if (!message || !signature || !publicKey) {
                setError("Message, signature, and public key are required");
                return;
            }
        } else {
            if (!image) {
                setError("Image is required");
                return;
            }
        }

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            if (mode === "verify-text") {
                const data = await verifySignature(message, signature, publicKey);
                setResult({ type: "verify-text", ...data.result });
            } else {
                const data = await extractAndVerify(image!, publicKey || undefined);
                setResult({ type: "extract-and-verify", ...data.result });
            }
        } catch (err: any) {
            setError(err.response?.data?.error || "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const copyMessage = () => {
        if (result?.extracted_message) {
            navigator.clipboard.writeText(result.extracted_message);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-bold tracking-tight mb-4">
                    Verify Signature
                </h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Verifikasi keaslian pesan menggunakan public key.
                </p>
            </div>

            <div className="grid gap-8">
                {/* Mode Selection */}
                <Card className="border-border/50 shadow-lg">
                    <CardHeader>
                        <CardTitle>Mode</CardTitle>
                        <CardDescription>
                            Pilih verifikasi dari teks atau ekstrak dari gambar stego.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => setMode("verify-text")}
                                className={`p-4 rounded-lg border-2 transition-all text-left ${mode === "verify-text"
                                        ? "border-primary bg-primary/5"
                                        : "border-border hover:border-primary/50"
                                    }`}
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <FileText className="w-5 h-5 text-green-500" />
                                    <span className="font-semibold">Verify Text</span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Verifikasi dari pesan dan signature
                                </p>
                            </button>
                            <button
                                onClick={() => setMode("extract-and-verify")}
                                className={`p-4 rounded-lg border-2 transition-all text-left ${mode === "extract-and-verify"
                                        ? "border-primary bg-primary/5"
                                        : "border-border hover:border-primary/50"
                                    }`}
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="flex items-center">
                                        <Image className="w-5 h-5 text-blue-500" />
                                        <ArrowRight className="w-3 h-3 mx-1" />
                                        <CheckCircle className="w-5 h-5 text-green-500" />
                                    </div>
                                    <span className="font-semibold">Extract & Verify</span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Ekstrak dari gambar lalu verifikasi
                                </p>
                            </button>
                        </div>
                    </CardContent>
                </Card>

                {/* Form */}
                <Card className="border-border/50 shadow-lg">
                    <CardHeader>
                        <CardTitle>Input Data</CardTitle>
                        <CardDescription>
                            {mode === "verify-text"
                                ? "Masukkan pesan, signature, dan public key."
                                : "Upload gambar stego dan masukkan public key untuk verifikasi."}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Text Verification Mode */}
                            {mode === "verify-text" && (
                                <>
                                    {/* Message Input */}
                                    <div className="space-y-2">
                                        <Label htmlFor="message">Pesan Asli</Label>
                                        <Textarea
                                            id="message"
                                            placeholder="Masukkan pesan asli yang ditandatangani..."
                                            className="min-h-[100px] resize-y"
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                        />
                                    </div>

                                    {/* Signature Input */}
                                    <div className="space-y-2">
                                        <Label htmlFor="signature">Signature (Base64)</Label>
                                        <Textarea
                                            id="signature"
                                            placeholder="Masukkan signature dalam format Base64..."
                                            className="min-h-[80px] font-mono text-xs"
                                            value={signature}
                                            onChange={(e) => setSignature(e.target.value)}
                                        />
                                    </div>
                                </>
                            )}

                            {/* Extract & Verify Mode */}
                            {mode === "extract-and-verify" && (
                                <div className="space-y-2">
                                    <Label htmlFor="image-upload">Gambar Stego</Label>
                                    <div className="flex flex-col items-center justify-center w-full">
                                        <label
                                            htmlFor="image-upload"
                                            className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted/80 border-border hover:border-primary/50 transition-all"
                                        >
                                            {imagePreview ? (
                                                <img
                                                    src={imagePreview}
                                                    alt="Preview"
                                                    className="h-full w-full object-contain p-2 rounded-lg"
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                    <Image className="w-8 h-8 mb-3 text-muted-foreground" />
                                                    <p className="mb-2 text-sm text-muted-foreground">
                                                        <span className="font-semibold">Klik untuk upload</span>
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        PNG, JPG (Max 16MB)
                                                    </p>
                                                </div>
                                            )}
                                            <Input
                                                id="image-upload"
                                                type="file"
                                                className="hidden"
                                                accept="image/png,image/jpeg,image/jpg"
                                                onChange={handleImageChange}
                                            />
                                        </label>
                                    </div>
                                </div>
                            )}

                            {/* Public Key Input */}
                            <div className="space-y-2">
                                <Label>Public Key (PEM Format) {mode === "extract-and-verify" && "(Optional)"}</Label>
                                <div className="space-y-2">
                                    <Textarea
                                        placeholder="-----BEGIN PUBLIC KEY-----&#10;...&#10;-----END PUBLIC KEY-----"
                                        className="min-h-[100px] font-mono text-xs"
                                        value={publicKey}
                                        onChange={(e) => setPublicKey(e.target.value)}
                                    />
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-muted-foreground">atau</span>
                                        <label className="cursor-pointer">
                                            <Input
                                                type="file"
                                                accept=".pem,.key,.txt"
                                                className="hidden"
                                                onChange={handleKeyFileChange}
                                            />
                                            <Button type="button" variant="outline" size="sm" asChild>
                                                <span>
                                                    <Upload className="w-3 h-3 mr-1" />
                                                    Upload File
                                                </span>
                                            </Button>
                                        </label>
                                    </div>
                                    {mode === "extract-and-verify" && (
                                        <p className="text-xs text-muted-foreground">
                                            Jika tidak ada public key, pesan tetap akan diekstrak namun tidak diverifikasi.
                                        </p>
                                    )}
                                </div>
                            </div>

                            {error && (
                                <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
                                    {error}
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full"
                                size="lg"
                                disabled={loading ||
                                    (mode === "verify-text" && (!message || !signature || !publicKey)) ||
                                    (mode === "extract-and-verify" && !image)
                                }
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="mr-2 h-4 w-4" />
                                        {mode === "verify-text" ? "Verify Signature" : "Extract & Verify"}
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Result */}
                {result && (
                    <Card className={`shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-500 ${result.is_valid === true
                            ? "border-green-500/20 bg-green-500/5"
                            : result.is_valid === false
                                ? "border-red-500/20 bg-red-500/5"
                                : "border-yellow-500/20 bg-yellow-500/5"
                        }`}>
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                                {result.is_valid === true ? (
                                    <>
                                        <CheckCircle className="w-6 h-6 text-green-600" />
                                        <span className="font-semibold text-lg text-green-600">
                                            Signature Valid! ✓
                                        </span>
                                    </>
                                ) : result.is_valid === false ? (
                                    <>
                                        <XCircle className="w-6 h-6 text-red-600" />
                                        <span className="font-semibold text-lg text-red-600">
                                            Signature Invalid! ✗
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <Shield className="w-6 h-6 text-yellow-600" />
                                        <span className="font-semibold text-lg text-yellow-600">
                                            {result.is_signed ? "Signature Found (Not Verified)" : "Unsigned Message"}
                                        </span>
                                    </>
                                )}
                            </div>
                            <CardTitle>Result</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Verification Status */}
                            <div className={`p-4 rounded-lg border ${result.is_valid === true
                                    ? "bg-green-500/10 border-green-500/20"
                                    : result.is_valid === false
                                        ? "bg-red-500/10 border-red-500/20"
                                        : "bg-yellow-500/10 border-yellow-500/20"
                                }`}>
                                <div className="flex items-start gap-3">
                                    {result.is_valid === true ? (
                                        <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                                    ) : result.is_valid === false ? (
                                        <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                                    ) : (
                                        <Shield className="w-5 h-5 text-yellow-600 mt-0.5" />
                                    )}
                                    <div>
                                        <p className="font-medium">
                                            {result.is_valid === true && "Pesan ini asli dan tidak dimodifikasi."}
                                            {result.is_valid === false && "Pesan atau signature telah dimodifikasi, atau public key tidak cocok."}
                                            {result.is_valid === null && result.is_signed && "Pesan memiliki signature tapi belum diverifikasi (tidak ada public key)."}
                                            {result.is_valid === null && !result.is_signed && "Pesan ini tidak memiliki signature digital."}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Extracted Message (Extract & Verify mode) */}
                            {result.type === "extract-and-verify" && result.extracted_message && (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label>Pesan Diekstrak</Label>
                                        <Button variant="ghost" size="sm" onClick={copyMessage}>
                                            {copied ? (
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
                                    </div>
                                    <div className="p-4 bg-background rounded-lg border max-h-[200px] overflow-y-auto">
                                        <pre className="text-sm whitespace-pre-wrap break-words">
                                            {result.extracted_message}
                                        </pre>
                                    </div>
                                </div>
                            )}

                            {/* Signature (if present) */}
                            {result.signature && (
                                <div className="space-y-2">
                                    <Label>Signature</Label>
                                    <pre className="p-4 bg-background rounded-lg border text-xs font-mono overflow-x-auto whitespace-pre-wrap break-all">
                                        {result.signature}
                                    </pre>
                                </div>
                            )}

                            {/* Info */}
                            <div className="grid grid-cols-2 gap-4">
                                {result.is_signed !== undefined && (
                                    <div className="p-3 bg-background rounded-lg border">
                                        <p className="text-sm text-muted-foreground">Status</p>
                                        <p className="font-medium">{result.is_signed ? "Signed" : "Unsigned"}</p>
                                    </div>
                                )}
                                {result.message_length !== undefined && (
                                    <div className="p-3 bg-background rounded-lg border">
                                        <p className="text-sm text-muted-foreground">Message Length</p>
                                        <p className="font-medium">{result.message_length} chars</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
