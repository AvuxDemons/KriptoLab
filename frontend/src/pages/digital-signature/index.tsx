import { Link } from "react-router-dom";
import {
    KeyRound,
    Key,
    PenTool,
    CheckCircle,
    ArrowRight,
    Shield,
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

export default function DigitalSignatureOverview() {
    const features = [
        {
            title: "Generate Keys",
            description: "Buat pasangan kunci RSA (public & private key)",
            icon: Key,
            path: "/digital-signature/generate",
            color: "text-blue-500",
            bgColor: "bg-blue-500/10",
        },
        {
            title: "Sign Message",
            description: "Tandatangani pesan dengan private key RSA",
            icon: PenTool,
            path: "/digital-signature/sign",
            color: "text-purple-500",
            bgColor: "bg-purple-500/10",
        },
        {
            title: "Verify Signature",
            description: "Verifikasi tanda tangan dengan public key",
            icon: CheckCircle,
            path: "/digital-signature/verify",
            color: "text-green-500",
            bgColor: "bg-green-500/10",
        },
    ];

    return (
        <div className="container max-w-6xl mx-auto py-12 px-4">
            {/* Header */}
            <div className="text-center mb-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-6">
                    <KeyRound className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-4xl font-bold tracking-tight mb-4">
                    Digital Signature RSA
                </h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Tandatangani dan verifikasi pesan menggunakan algoritma RSA untuk
                    memastikan keaslian dan integritas data.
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

            {/* Combined Workflows */}
            <Card className="border-border/50 bg-gradient-to-r from-purple-500/5 to-blue-500/5 mb-8">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-primary" />
                        Workflow Terintegrasi
                    </CardTitle>
                    <CardDescription>
                        Kombinasikan Digital Signature dengan Steganografi
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-2 gap-4">
                        <Link to="/digital-signature/sign">
                            <Card className="border-border/50 hover:border-primary/50 transition-all cursor-pointer group">
                                <CardContent className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                                                <PenTool className="w-5 h-5 text-purple-500" />
                                            </div>
                                            <ArrowRight className="w-4 h-4 mx-2 text-muted-foreground" />
                                            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                                <Image className="w-5 h-5 text-blue-500" />
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-medium">Sign & Hide</h4>
                                            <p className="text-xs text-muted-foreground">
                                                Tandatangani pesan lalu sembunyikan dalam gambar
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>

                        <Link to="/digital-signature/verify">
                            <Card className="border-border/50 hover:border-primary/50 transition-all cursor-pointer group">
                                <CardContent className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                                <Image className="w-5 h-5 text-blue-500" />
                                            </div>
                                            <ArrowRight className="w-4 h-4 mx-2 text-muted-foreground" />
                                            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                                                <CheckCircle className="w-5 h-5 text-green-500" />
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-medium">Extract & Verify</h4>
                                            <p className="text-xs text-muted-foreground">
                                                Ekstrak pesan dari gambar lalu verifikasi signature
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    </div>
                </CardContent>
            </Card>

            {/* About Section */}
            <Card className="border-border/50 bg-muted/20">
                <CardHeader>
                    <CardTitle>Tentang Digital Signature RSA</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-muted-foreground leading-relaxed">
                        Digital Signature menggunakan kriptografi asimetris (RSA) untuk membuktikan
                        keaslian dan integritas suatu pesan atau dokumen. Pengirim menggunakan
                        private key untuk membuat signature, dan penerima menggunakan public key
                        untuk memverifikasi.
                    </p>

                    <div className="grid md:grid-cols-2 gap-6 mt-6">
                        <div className="space-y-3">
                            <h4 className="font-medium">Cara Kerja:</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0"></span>
                                    Hash pesan menggunakan SHA-256
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0"></span>
                                    Enkripsi hash dengan private key (signing)
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0"></span>
                                    Dekripsi signature dengan public key (verify)
                                </li>
                            </ul>
                        </div>

                        <div className="space-y-3">
                            <h4 className="font-medium">Keamanan:</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 shrink-0"></span>
                                    RSA 2048-bit: Standar keamanan tinggi
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 shrink-0"></span>
                                    RSA 4096-bit: Keamanan ekstra tinggi
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 shrink-0"></span>
                                    PKCS#1 v1.5 padding scheme
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="flex justify-center pt-4">
                        <Link to="/digital-signature/generate">
                            <Button size="lg" className="gap-2">
                                <Key className="w-4 h-4" />
                                Mulai Generate Keys
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
