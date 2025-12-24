import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
    Upload,
    Search,
    Copy,
    CheckCircle,
    Loader2,
    AlertCircle,
    KeyRound,
    Shield,
    ArrowRight,
} from "lucide-react";
import { extractMessage } from "@/api";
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

// Helper function to parse signed message
function parseSignedMessage(rawMessage: string): {
    isSigned: boolean;
    signature: string | null;
    message: string;
} {
    if (rawMessage.startsWith("[SIGNED]")) {
        const content = rawMessage.slice(8); // Remove "[SIGNED]"
        const separatorIndex = content.indexOf("|");
        if (separatorIndex !== -1) {
            return {
                isSigned: true,
                signature: content.slice(0, separatorIndex),
                message: content.slice(separatorIndex + 1),
            };
        }
    }
    return {
        isSigned: false,
        signature: null,
        message: rawMessage,
    };
}

export default function Extract() {
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState<"message" | "signature" | null>(null);

    // Parse the message to detect if it's signed
    const parsedMessage = useMemo(() => {
        if (result?.extracted_message) {
            return parseSignedMessage(result.extracted_message);
        }
        return null;
    }, [result?.extracted_message]);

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
        if (!image) {
            setError("Please provide an image");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const data = await extractMessage(image);
            setResult(data.result);
            if (!data.success) {
                setError(data.message);
            }
        } catch (err: any) {
            setError(err.response?.data?.error || "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (type: "message" | "signature") => {
        if (!parsedMessage) return;
        const text = type === "message" ? parsedMessage.message : parsedMessage.signature;
        if (text) {
            navigator.clipboard.writeText(text);
            setCopied(type);
            setTimeout(() => setCopied(null), 2000);
        }
    };

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-bold tracking-tight mb-4">
                    Ekstrak Pesan
                </h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Upload gambar steganografi untuk mengekstrak dan membaca pesan rahasia
                    yang tersembunyi di dalamnya.
                </p>
            </div>

            <div className="grid gap-8">
                <Card className="border-border/50 shadow-lg">
                    <CardHeader>
                        <CardTitle>Upload Stego Image</CardTitle>
                        <CardDescription>
                            Pilih gambar yang mengandung pesan rahasia.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="image-upload">Gambar Steganografi</Label>
                                <div className="flex flex-col items-center justify-center w-full">
                                    <label
                                        htmlFor="image-upload"
                                        className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted/80 border-border hover:border-primary/50 transition-all"
                                    >
                                        {imagePreview ? (
                                            <img
                                                src={imagePreview}
                                                alt="Preview"
                                                className="h-full w-full object-contain p-2 rounded-lg"
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                <Upload className="w-10 h-10 mb-3 text-muted-foreground" />
                                                <p className="mb-2 text-sm text-muted-foreground">
                                                    <span className="font-semibold">
                                                        Klik untuk upload
                                                    </span>{" "}
                                                    atau drag and drop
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
                                disabled={loading || !image}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Mengekstrak...
                                    </>
                                ) : (
                                    <>
                                        <Search className="mr-2 h-4 w-4" />
                                        Ekstrak Pesan
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {parsedMessage && (
                    <Card className="border-green-500/20 bg-green-500/5 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <CardHeader>
                            <div className="flex items-center gap-2 text-green-600 mb-2">
                                <CheckCircle className="w-6 h-6" />
                                <span className="font-semibold text-lg">Pesan Ditemukan!</span>
                            </div>
                            <CardTitle>Pesan Rahasia</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Signed Message Indicator */}
                            {parsedMessage.isSigned && (
                                <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                                    <div className="flex items-start gap-3">
                                        <KeyRound className="w-5 h-5 text-purple-500 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="font-medium text-purple-600 mb-1">
                                                Pesan Ini Ditandatangani Digital
                                            </p>
                                            <p className="text-sm text-muted-foreground mb-3">
                                                Pesan ini memiliki signature digital. Untuk memverifikasi keasliannya,
                                                gunakan halaman Digital Signature → Verify dengan public key pengirim.
                                            </p>
                                            <Link to="/digital-signature/verify">
                                                <Button variant="outline" size="sm" className="gap-2">
                                                    <Shield className="w-3 h-3" />
                                                    Verifikasi Signature
                                                    <ArrowRight className="w-3 h-3" />
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Message Stats */}
                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>
                                    Jumlah karakter pesan: {parsedMessage.message.length}
                                </span>
                                <span>
                                    Ukuran file gambar: {(image?.size || 0).toLocaleString()}{" "}
                                    bytes
                                </span>
                            </div>

                            {/* Message Content */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label>Pesan</Label>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => copyToClipboard("message")}
                                        className="h-8"
                                    >
                                        {copied === "message" ? (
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
                                <div className="min-h-[100px] max-h-[400px] overflow-y-auto p-4 bg-background rounded-lg border shadow-sm whitespace-pre-wrap break-words font-mono text-sm">
                                    {parsedMessage.message}
                                </div>
                            </div>

                            {/* Signature (if signed) */}
                            {parsedMessage.isSigned && parsedMessage.signature && (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-muted-foreground">Signature (Base64)</Label>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => copyToClipboard("signature")}
                                            className="h-8"
                                        >
                                            {copied === "signature" ? (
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
                                    <pre className="p-3 bg-muted/50 rounded-lg text-xs font-mono overflow-x-auto whitespace-pre-wrap break-all text-muted-foreground">
                                        {parsedMessage.signature}
                                    </pre>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
