import { useState } from "react";
import {
    Upload,
    Eye,
    Download,
    CheckCircle,
    Loader2,
    AlertCircle,
    FileImage,
    FileText,
    Type,
    Zap,
} from "lucide-react";
import { hideMessage, getResultURL, getDownloadURL } from "@/api";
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

import { ImageComparisonSlider } from "@/components/ui/image-comparison-slider";

export default function Hide() {
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [inputMode, setInputMode] = useState<"manual" | "file">("manual");

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
            setResult(null);
            setError(null);
        }
    };

    const handleTextFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.type !== "text/plain") {
                setError("Please upload a valid .txt file");
                return;
            }
            const reader = new FileReader();
            reader.onload = (event) => {
                setMessage(event.target?.result as string);
                setError(null);
            };
            reader.readAsText(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!image || !message) {
            setError("Please provide both image and message");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const data = await hideMessage(image, message);
            setResult(data.result);
        } catch (err: any) {
            setError(err.response?.data?.error || "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-bold tracking-tight mb-4">
                    Sembunyikan Pesan
                </h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Sisipkan pesan rahasia ke dalam gambar menggunakan metode Least
                    Significant Bit (LSB) yang aman dan tak terlihat.
                </p>
            </div>

            <div className="grid gap-8">
                <Card className="border-border/50 shadow-lg">
                    <CardHeader>
                        <CardTitle>Konfigurasi Steganografi</CardTitle>
                        <CardDescription>
                            Upload gambar cover dan masukkan pesan yang ingin disembunyikan.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="image-upload">Gambar Cover</Label>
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

                            <div className="space-y-4">
                                <Label>Pesan Rahasia</Label>

                                {/* Toggle Buttons */}
                                <div className="flex bg-muted rounded-lg p-1 w-fit">
                                    <button
                                        type="button"
                                        onClick={() => setInputMode("manual")}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${inputMode === "manual"
                                                ? "bg-background shadow-sm text-foreground"
                                                : "text-muted-foreground hover:text-foreground"
                                            }`}
                                    >
                                        <Type className="w-4 h-4" />
                                        Input Manual
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setInputMode("file")}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${inputMode === "file"
                                                ? "bg-background shadow-sm text-foreground"
                                                : "text-muted-foreground hover:text-foreground"
                                            }`}
                                    >
                                        <FileText className="w-4 h-4" />
                                        Upload File
                                    </button>
                                </div>

                                {/* Manual Input Mode */}
                                {inputMode === "manual" && (
                                    <div className="space-y-2 animate-in fade-in slide-in-from-left-2 duration-200">
                                        <Textarea
                                            id="message"
                                            placeholder="Ketik pesan rahasia Anda di sini..."
                                            className="min-h-[120px] resize-y"
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                        />
                                        <p className="text-xs text-muted-foreground text-right">
                                            {message.length} karakter
                                        </p>
                                    </div>
                                )}

                                {/* File Upload Mode */}
                                {inputMode === "file" && (
                                    <div className="space-y-2 animate-in fade-in slide-in-from-right-2 duration-200">
                                        <div className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted/80 border-border hover:border-primary/50 transition-all">
                                            <input
                                                id="text-file-upload"
                                                type="file"
                                                accept=".txt"
                                                className="hidden"
                                                onChange={handleTextFileChange}
                                            />
                                            <label
                                                htmlFor="text-file-upload"
                                                className="flex flex-col items-center justify-center w-full h-full cursor-pointer"
                                            >
                                                <FileText className="w-8 h-8 mb-2 text-muted-foreground" />
                                                <p className="text-sm text-muted-foreground text-center">
                                                    <span className="font-semibold">
                                                        Klik untuk upload file .txt
                                                    </span>
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Max 16MB
                                                </p>
                                            </label>
                                        </div>
                                        {message && (
                                            <div className="space-y-2">
                                                <p className="text-sm text-muted-foreground mb-1">
                                                    Preview:
                                                </p>
                                                <div className="p-3 bg-muted/50 rounded-lg max-h-[80vh] overflow-y-auto">
                                                    <p
                                                        className={`${message.length > 200000 ? "text-xs" : "text-sm"
                                                            }`}
                                                    >
                                                        {message}
                                                    </p>
                                                </div>
                                                <p className="text-xs text-muted-foreground text-right">
                                                    {message.length} karakter
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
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
                                disabled={loading || !image || !message}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Memproses...
                                    </>
                                ) : (
                                    <>
                                        <Eye className="mr-2 h-4 w-4" />
                                        Sembunyikan Pesan
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {result && (
                    <Card className="border-green-500/20 bg-green-500/5 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <CardHeader>
                            <div className="flex items-center gap-2 text-green-600 mb-2">
                                <CheckCircle className="w-6 h-6" />
                                <span className="font-semibold text-lg">Proses Berhasil!</span>
                            </div>
                            <CardTitle>Hasil Steganografi</CardTitle>
                            <CardDescription>
                                Pesan berhasil disembunyikan ke dalam gambar.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            {/* Image Comparison Slider */}
                            <div className="space-y-4">
                                <Label className="text-lg font-semibold">
                                    Perbandingan Gambar
                                </Label>
                                {imagePreview && result?.stego_filename ? (
                                    <>
                                        <ImageComparisonSlider
                                            beforeImage={imagePreview}
                                            afterImage={getResultURL(result.stego_filename)}
                                            beforeLabel="Gambar Asli"
                                            afterLabel="Gambar Stego"
                                        />
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-sm text-muted-foreground">
                                            <div className="flex items-center gap-2">
                                                <FileImage className="size-8" />
                                                <div>
                                                    <p>
                                                        {result.original_filename} (
                                                        {result.original_image?.format})
                                                    </p>
                                                    <p className="text-xs">
                                                        {result.original_image?.width} ×{" "}
                                                        {result.original_image?.height} px
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-end text-right gap-2">
                                                <div>
                                                    <p>
                                                        {result.stego_filename} (
                                                        {result.stego_image?.format})
                                                    </p>
                                                    <p className="text-xs">
                                                        {result.stego_image?.width} ×{" "}
                                                        {result.stego_image?.height} px
                                                    </p>
                                                </div>
                                                <FileImage className="size-8" />
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex items-center justify-center h-64 bg-muted rounded-lg">
                                        <p className="text-muted-foreground">
                                            Gambar sedang dimuat...
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Metrics and Details */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="p-4 bg-background rounded-lg border shadow-sm">
                                    <div className="flex items-center gap-2 mb-2">
                                        <FileImage className="w-4 h-4 text-muted-foreground" />
                                        <p className="text-sm text-muted-foreground">File Size</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm">
                                            <span className="font-medium">Original:</span>{" "}
                                            {result.original_image?.size_kb
                                                ? `${result.original_image.size_kb.toFixed(1)} KB`
                                                : "N/A"}
                                        </p>
                                        <p className="text-sm">
                                            <span className="font-medium">Stego:</span>{" "}
                                            {result.stego_image?.size_kb
                                                ? `${result.stego_image.size_kb.toFixed(1)} KB`
                                                : "N/A"}
                                        </p>
                                    </div>
                                </div>

                                <div className="p-4 bg-background rounded-lg border shadow-sm">
                                    <p className="text-sm text-muted-foreground mb-1">
                                        Kualitas (PSNR)
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {result.psnr}{" "}
                                        <span className="text-sm font-normal text-muted-foreground">
                                            dB
                                        </span>
                                    </p>
                                    <div className="mt-2 h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${result.psnr >= 40
                                                    ? "bg-green-500"
                                                    : result.psnr >= 30
                                                        ? "bg-yellow-500"
                                                        : "bg-red-500"
                                                }`}
                                            style={{ width: `${Math.min(result.psnr, 100)}%` }}
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {result.psnr >= 40
                                            ? "Sangat baik"
                                            : result.psnr >= 30
                                                ? "Baik"
                                                : "Perlu diperbaiki"}
                                    </p>
                                </div>

                                <div className="p-4 bg-background rounded-lg border shadow-sm">
                                    <p className="text-sm text-muted-foreground mb-1">
                                        Ukuran Pesan
                                    </p>
                                    <p className="text-2xl font-bold">{result.message_length}</p>
                                    <p className="text-xs text-muted-foreground">karakter</p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Kapasitas: {result.stego_image?.capacity || "N/A"} karakter
                                    </p>
                                </div>
                            </div>

                            {/* Noise/Error Visualization */}
                            {result?.diff_filename && (
                                <div className="space-y-4">
                                    <Label className="text-lg font-semibold flex items-center gap-2">
                                        <Zap className="w-5 h-5" />
                                        Visualisasi Noise/Error
                                    </Label>
                                    <Card className="border-orange-500/20 bg-orange-500/5">
                                        <CardContent className="p-6">
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-center">
                                                    <img
                                                        src={getResultURL(result.diff_filename)}
                                                        alt="Difference/Noise visualization"
                                                        className="max-h-64 w-auto object-contain rounded-lg border shadow-sm"
                                                    />
                                                </div>
                                                <div className="text-center space-y-2">
                                                    <p className="text-sm text-muted-foreground">
                                                        Gambar ini menunjukkan perbedaan (noise) antara
                                                        gambar asli dan gambar stego.
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Area terang menunjukkan perubahan yang lebih
                                                        signifikan pada bit LSB.
                                                    </p>
                                                    <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                                                        <div className="flex items-center gap-1">
                                                            <div className="w-3 h-3 bg-black rounded"></div>
                                                            <span>Tidak ada perubahan</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <div className="w-3 h-3 bg-white rounded border"></div>
                                                            <span>Perubahan kecil</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <div className="w-3 h-3 bg-red-500 rounded"></div>
                                                            <span>Perubahan besar</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            {/* Download Section */}
                            <div className="space-y-4">
                                <Label className="text-lg font-semibold">Download</Label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <a
                                        href={getDownloadURL(result.stego_filename)}
                                        download
                                        className="block"
                                    >
                                        <Button variant="outline" className="w-full gap-2 h-12">
                                            <Download className="w-4 h-4" />
                                            Download Gambar Stego
                                        </Button>
                                    </a>
                                    <Button
                                        variant="secondary"
                                        className="w-full gap-2 h-12"
                                        onClick={() => {
                                            setResult(null);
                                            setImage(null);
                                            setImagePreview(null);
                                            setMessage("");
                                        }}
                                    >
                                        <Eye className="w-4 h-4" />
                                        Proses Lagi
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
