import { useState } from "react";
import {
    PenTool,
    Upload,
    Copy,
    CheckCircle,
    Loader2,
    AlertCircle,
    FileText,
    Image,
    Download,
    ArrowRight,
} from "lucide-react";
import { signMessage, signAndHide, getResultURL, getDownloadURL } from "@/api";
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

type Mode = "sign-only" | "sign-and-hide";

export default function Sign() {
    const [mode, setMode] = useState<Mode>("sign-only");
    const [message, setMessage] = useState("");
    const [privateKey, setPrivateKey] = useState("");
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
                setPrivateKey(event.target?.result as string);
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
        if (!message || !privateKey) {
            setError("Message and private key are required");
            return;
        }

        if (mode === "sign-and-hide" && !image) {
            setError("Image is required for Sign & Hide mode");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            if (mode === "sign-only") {
                const data = await signMessage(message, privateKey);
                setResult({ type: "sign-only", ...data.result });
            } else {
                const data = await signAndHide(image!, message, privateKey);
                setResult({ type: "sign-and-hide", ...data.result });
            }
        } catch (err: any) {
            setError(err.response?.data?.error || "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const copySignature = () => {
        if (result?.signature) {
            navigator.clipboard.writeText(result.signature);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-bold tracking-tight mb-4">
                    Sign Message
                </h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Tandatangani pesan dengan private key RSA untuk membuktikan keaslian.
                </p>
            </div>

            <div className="grid gap-8">
                {/* Mode Selection */}
                <Card className="border-border/50 shadow-lg">
                    <CardHeader>
                        <CardTitle>Mode</CardTitle>
                        <CardDescription>
                            Pilih apakah hanya menandatangani atau sekaligus menyembunyikan dalam gambar.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => setMode("sign-only")}
                                className={`p-4 rounded-lg border-2 transition-all text-left ${mode === "sign-only"
                                        ? "border-primary bg-primary/5"
                                        : "border-border hover:border-primary/50"
                                    }`}
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <PenTool className="w-5 h-5 text-purple-500" />
                                    <span className="font-semibold">Sign Only</span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Hanya generate signature dari pesan
                                </p>
                            </button>
                            <button
                                onClick={() => setMode("sign-and-hide")}
                                className={`p-4 rounded-lg border-2 transition-all text-left ${mode === "sign-and-hide"
                                        ? "border-primary bg-primary/5"
                                        : "border-border hover:border-primary/50"
                                    }`}
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="flex items-center">
                                        <PenTool className="w-5 h-5 text-purple-500" />
                                        <ArrowRight className="w-3 h-3 mx-1" />
                                        <Image className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <span className="font-semibold">Sign & Hide</span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Sign lalu sembunyikan dalam gambar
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
                            Masukkan pesan dan private key untuk menandatangani.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Message Input */}
                            <div className="space-y-2">
                                <Label htmlFor="message">Pesan</Label>
                                <Textarea
                                    id="message"
                                    placeholder="Ketik pesan yang ingin ditandatangani..."
                                    className="min-h-[120px] resize-y"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                />
                                <p className="text-xs text-muted-foreground text-right">
                                    {message.length} karakter
                                </p>
                            </div>

                            {/* Private Key Input */}
                            <div className="space-y-2">
                                <Label>Private Key (PEM Format)</Label>
                                <div className="space-y-2">
                                    <Textarea
                                        placeholder="-----BEGIN RSA PRIVATE KEY-----&#10;...&#10;-----END RSA PRIVATE KEY-----"
                                        className="min-h-[100px] font-mono text-xs"
                                        value={privateKey}
                                        onChange={(e) => setPrivateKey(e.target.value)}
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
                                </div>
                            </div>

                            {/* Image Input (Sign & Hide mode) */}
                            {mode === "sign-and-hide" && (
                                <div className="space-y-2">
                                    <Label htmlFor="image-upload">Gambar Cover</Label>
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
                                disabled={loading || !message || !privateKey || (mode === "sign-and-hide" && !image)}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <PenTool className="mr-2 h-4 w-4" />
                                        {mode === "sign-only" ? "Sign Message" : "Sign & Hide in Image"}
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Result */}
                {result && (
                    <Card className="border-green-500/20 bg-green-500/5 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <CardHeader>
                            <div className="flex items-center gap-2 text-green-600 mb-2">
                                <CheckCircle className="w-6 h-6" />
                                <span className="font-semibold text-lg">
                                    {result.type === "sign-only" ? "Message Signed!" : "Signed & Hidden!"}
                                </span>
                            </div>
                            <CardTitle>Result</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Signature */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label>Signature (Base64)</Label>
                                    <Button variant="ghost" size="sm" onClick={copySignature}>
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
                                <pre className="p-4 bg-background rounded-lg border text-xs font-mono overflow-x-auto whitespace-pre-wrap break-all">
                                    {result.signature}
                                </pre>
                            </div>

                            {/* Stego Image (Sign & Hide mode) */}
                            {result.type === "sign-and-hide" && result.stego_filename && (
                                <>
                                    <div className="space-y-2">
                                        <Label>Gambar Stego</Label>
                                        <div className="flex items-center justify-center p-4 bg-background rounded-lg border">
                                            <img
                                                src={getResultURL(result.stego_filename)}
                                                alt="Stego result"
                                                className="max-h-48 object-contain rounded"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 bg-background rounded-lg border">
                                            <p className="text-sm text-muted-foreground mb-1">PSNR</p>
                                            <p className="text-xl font-bold">{result.psnr} dB</p>
                                        </div>
                                        <div className="p-4 bg-background rounded-lg border">
                                            <p className="text-sm text-muted-foreground mb-1">Message Length</p>
                                            <p className="text-xl font-bold">{result.message_length} chars</p>
                                        </div>
                                    </div>

                                    <a href={getDownloadURL(result.stego_filename)} download>
                                        <Button variant="outline" className="w-full gap-2">
                                            <Download className="w-4 h-4" />
                                            Download Stego Image
                                        </Button>
                                    </a>
                                </>
                            )}

                            <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                                <div className="flex items-start gap-2">
                                    <FileText className="w-4 h-4 mt-0.5 text-blue-500" />
                                    <div className="text-sm">
                                        <p className="font-medium text-blue-600 mb-1">Cara Verifikasi:</p>
                                        <p className="text-muted-foreground">
                                            Simpan signature dan bagikan bersama pesan asli. Penerima dapat
                                            memverifikasi menggunakan public key Anda di halaman Verify.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
