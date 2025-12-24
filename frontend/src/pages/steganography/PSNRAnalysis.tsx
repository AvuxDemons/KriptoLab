import { useState } from "react";
import {
    Upload,
    BarChart3,
    Loader2,
    CheckCircle,
    AlertCircle,
} from "lucide-react";
import { calculatePSNR } from "@/api";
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

export default function PSNRAnalysis() {
    const [originalImage, setOriginalImage] = useState<File | null>(null);
    const [originalPreview, setOriginalPreview] = useState<string | null>(null);
    const [stegoImage, setStegoImage] = useState<File | null>(null);
    const [stegoPreview, setStegoPreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const handleOriginalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setOriginalImage(file);
            setOriginalPreview(URL.createObjectURL(file));
            setResult(null);
            setError(null);
        }
    };

    const handleStegoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setStegoImage(file);
            setStegoPreview(URL.createObjectURL(file));
            setResult(null);
            setError(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!originalImage || !stegoImage) {
            setError("Please provide both images");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const data = await calculatePSNR(originalImage, stegoImage);
            setResult(data.result);
        } catch (err: any) {
            setError(err.response?.data?.error || "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const getPSNRQuality = (psnr: number) => {
        if (psnr >= 40)
            return {
                text: "Sangat Baik (≥ 40 dB)",
                color: "text-green-600",
                bg: "bg-green-100",
                border: "border-green-200",
            };
        if (psnr >= 30)
            return {
                text: "Baik (30-40 dB)",
                color: "text-yellow-600",
                bg: "bg-yellow-100",
                border: "border-yellow-200",
            };
        return {
            text: "Perlu Diperbaiki (< 30 dB)",
            color: "text-red-600",
            bg: "bg-red-100",
            border: "border-red-200",
        };
    };

    return (
        <div className="container max-w-6xl mx-auto py-12 px-4">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-bold tracking-tight mb-4">Hitung PSNR</h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Bandingkan kualitas gambar asli dengan gambar hasil steganografi untuk
                    mengukur tingkat distorsi.
                </p>
            </div>

            <div className="grid gap-8">
                <Card className="border-border/50 shadow-lg">
                    <CardHeader>
                        <CardTitle>Upload Gambar</CardTitle>
                        <CardDescription>
                            Upload gambar asli dan gambar steganografi untuk dibandingkan.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="grid md:grid-cols-2 gap-8">
                                {/* Original Image Upload */}
                                <div className="space-y-2">
                                    <Label htmlFor="original-upload">
                                        Gambar Asli (Original)
                                    </Label>
                                    <div className="flex flex-col items-center justify-center w-full">
                                        <label
                                            htmlFor="original-upload"
                                            className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted/80 border-border hover:border-primary/50 transition-all"
                                        >
                                            {originalPreview ? (
                                                <img
                                                    src={originalPreview}
                                                    alt="Original"
                                                    className="h-full w-full object-contain p-2 rounded-lg"
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                    <Upload className="w-8 h-8 mb-3 text-muted-foreground" />
                                                    <p className="mb-2 text-sm text-muted-foreground">
                                                        <span className="font-semibold">
                                                            Upload Original
                                                        </span>
                                                    </p>
                                                </div>
                                            )}
                                            <Input
                                                id="original-upload"
                                                type="file"
                                                className="hidden"
                                                accept="image/png,image/jpeg,image/jpg"
                                                onChange={handleOriginalChange}
                                            />
                                        </label>
                                    </div>
                                </div>

                                {/* Stego Image Upload */}
                                <div className="space-y-2">
                                    <Label htmlFor="stego-upload">
                                        Gambar Steganografi (Result)
                                    </Label>
                                    <div className="flex flex-col items-center justify-center w-full">
                                        <label
                                            htmlFor="stego-upload"
                                            className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted/80 border-border hover:border-primary/50 transition-all"
                                        >
                                            {stegoPreview ? (
                                                <img
                                                    src={stegoPreview}
                                                    alt="Stego"
                                                    className="h-full w-full object-contain p-2 rounded-lg"
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                    <Upload className="w-8 h-8 mb-3 text-muted-foreground" />
                                                    <p className="mb-2 text-sm text-muted-foreground">
                                                        <span className="font-semibold">Upload Stego</span>
                                                    </p>
                                                </div>
                                            )}
                                            <Input
                                                id="stego-upload"
                                                type="file"
                                                className="hidden"
                                                accept="image/png,image/jpeg,image/jpg"
                                                onChange={handleStegoChange}
                                            />
                                        </label>
                                    </div>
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
                                disabled={loading || !originalImage || !stegoImage}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Menghitung...
                                    </>
                                ) : (
                                    <>
                                        <BarChart3 className="mr-2 h-4 w-4" />
                                        Hitung PSNR
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {result && (
                    <Card className="border-border/50 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <CardHeader>
                            <div className="flex items-center gap-2 text-primary mb-2">
                                <CheckCircle className="w-6 h-6" />
                                <span className="font-semibold text-lg">
                                    Perhitungan Selesai!
                                </span>
                            </div>
                            <CardTitle>Hasil Analisis</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col items-center justify-center mb-8">
                                <p className="text-sm font-medium text-muted-foreground mb-2">
                                    Nilai PSNR
                                </p>
                                <div className="relative">
                                    <p className="text-7xl font-bold tracking-tighter text-foreground">
                                        {result.psnr}
                                    </p>
                                    <span className="absolute -right-8 top-2 text-xl text-muted-foreground font-medium">
                                        dB
                                    </span>
                                </div>
                                {(() => {
                                    const quality = getPSNRQuality(result.psnr);
                                    return (
                                        <div
                                            className={`inline-flex items-center px-4 py-1.5 rounded-full ${quality.bg} ${quality.color} border ${quality.border} font-medium mt-4 text-sm`}
                                        >
                                            {quality.text}
                                        </div>
                                    );
                                })()}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <Card className="bg-muted/30 border-border/50">
                                    <CardContent className="pt-6 text-center">
                                        <p className="text-sm text-muted-foreground mb-1">
                                            Dimensi Original
                                        </p>
                                        <p className="text-lg font-semibold">
                                            {result.original_image.width} ×{" "}
                                            {result.original_image.height}
                                        </p>
                                    </CardContent>
                                </Card>
                                <Card className="bg-muted/30 border-border/50">
                                    <CardContent className="pt-6 text-center">
                                        <p className="text-sm text-muted-foreground mb-1">
                                            Dimensi Stego
                                        </p>
                                        <p className="text-lg font-semibold">
                                            {result.stego_image.width} × {result.stego_image.height}
                                        </p>
                                    </CardContent>
                                </Card>
                                <Card className="bg-muted/30 border-border/50">
                                    <CardContent className="pt-6 text-center">
                                        <p className="text-sm text-muted-foreground mb-1">
                                            Ukuran File
                                        </p>
                                        <p className="text-lg font-semibold">
                                            {result.original_image.size_kb} KB /{" "}
                                            {result.stego_image.size_kb} KB
                                        </p>
                                    </CardContent>
                                </Card>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <Card className="border-border/50 bg-muted/20">
                    <CardHeader>
                        <CardTitle className="text-lg">Tentang PSNR</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
                            PSNR (Peak Signal-to-Noise Ratio) mengukur kualitas gambar setelah
                            proses steganografi. Nilai yang lebih tinggi menunjukkan kualitas
                            yang lebih baik (lebih sedikit distorsi).
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                            <div className="flex items-center gap-3 p-3 bg-background rounded-lg border border-border/50">
                                <div className="w-3 h-3 bg-green-500 rounded-full shrink-0"></div>
                                <span>≥ 40 dB: Sangat Baik</span>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-background rounded-lg border border-border/50">
                                <div className="w-3 h-3 bg-yellow-500 rounded-full shrink-0"></div>
                                <span>30-40 dB: Baik</span>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-background rounded-lg border border-border/50">
                                <div className="w-3 h-3 bg-red-500 rounded-full shrink-0"></div>
                                <span>&lt; 30 dB: Perlu diperbaiki</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
