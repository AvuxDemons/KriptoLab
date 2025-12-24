import { Link } from "react-router-dom";
import {
    EyeOff,
    Search,
    BarChart3,
    ArrowRight,
    Image,
} from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SteganographyOverview() {
    const features = [
        {
            title: "Sembunyikan Pesan",
            description: "Sisipkan pesan rahasia ke dalam gambar menggunakan metode LSB",
            icon: EyeOff,
            path: "/steganography/hide",
            color: "text-blue-500",
            bgColor: "bg-blue-500/10",
        },
        {
            title: "Ekstrak Pesan",
            description: "Baca dan ekstrak pesan tersembunyi dari gambar stego",
            icon: Search,
            path: "/steganography/extract",
            color: "text-green-500",
            bgColor: "bg-green-500/10",
        },
        {
            title: "Analisis PSNR",
            description: "Ukur kualitas gambar hasil steganografi dengan metrik PSNR",
            icon: BarChart3,
            path: "/steganography/psnr",
            color: "text-purple-500",
            bgColor: "bg-purple-500/10",
        },
    ];

    return (
        <div className="container max-w-6xl mx-auto py-12 px-4">
            {/* Header */}
            <div className="text-center mb-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-6">
                    <Image className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-4xl font-bold tracking-tight mb-4">
                    Steganografi LSB
                </h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Sembunyikan pesan rahasia dalam gambar digital menggunakan metode
                    Least Significant Bit (LSB) yang tak terlihat oleh mata manusia.
                </p>
            </div>

            {/* Feature Cards */}
            <div className="grid md:grid-cols-3 gap-6 mb-12">
                {features.map((feature) => (
                    <Link key={feature.path} to={feature.path}>
                        <Card className="h-full border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer group">
                            <CardHeader>
                                <div className={`w-12 h-12 rounded-xl ${feature.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                    <feature.icon className={`w-6 h-6 ${feature.color}`} />
                                </div>
                                <CardTitle className="flex items-center justify-between">
                                    {feature.title}
                                    <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                </CardTitle>
                                <CardDescription>{feature.description}</CardDescription>
                            </CardHeader>
                        </Card>
                    </Link>
                ))}
            </div>

            {/* About Section */}
            <Card className="border-border/50 bg-muted/20">
                <CardHeader>
                    <CardTitle>Tentang Steganografi LSB</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-muted-foreground leading-relaxed">
                        Steganografi adalah seni menyembunyikan informasi dalam media lain
                        sehingga keberadaannya tidak dapat dideteksi. Metode LSB (Least Significant Bit)
                        bekerja dengan mengganti bit terakhir dari setiap komponen warna pixel gambar
                        dengan bit dari pesan rahasia.
                    </p>

                    <div className="grid md:grid-cols-2 gap-6 mt-6">
                        <div className="space-y-3">
                            <h4 className="font-medium">Cara Kerja:</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0"></span>
                                    Setiap pixel memiliki 3 komponen warna (RGB)
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0"></span>
                                    Bit terakhir dimodifikasi untuk menyimpan pesan
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0"></span>
                                    Perubahan sangat kecil (maks 1/256 per komponen)
                                </li>
                            </ul>
                        </div>

                        <div className="space-y-3">
                            <h4 className="font-medium">Keunggulan:</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 shrink-0"></span>
                                    Tidak terlihat oleh mata manusia
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 shrink-0"></span>
                                    Kapasitas penyimpanan tinggi (3 bit/pixel)
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 shrink-0"></span>
                                    Mudah diimplementasikan dan cepat
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="flex justify-center pt-4">
                        <Link to="/steganography/hide">
                            <Button size="lg" className="gap-2">
                                <EyeOff className="w-4 h-4" />
                                Mulai Menyembunyikan Pesan
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
