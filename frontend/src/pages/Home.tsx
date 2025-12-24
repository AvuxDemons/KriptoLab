import { Link } from "react-router-dom";
import {
  Image,
  KeyRound,
  Lock,
  Hash,
  ArrowRight,
  Sparkles,
  Shield,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import DecryptedText from "@/components/DecryptedText";

export default function Home() {
  const features = [
    {
      title: "Steganografi",
      description: "Sembunyikan pesan rahasia dalam gambar digital menggunakan metode LSB",
      icon: Image,
      path: "/steganography",
      status: "available",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/20",
    },
    {
      title: "Digital Signature",
      description: "Tanda tangan digital untuk verifikasi keaslian dan integritas dokumen",
      icon: KeyRound,
      path: "/digital-signature",
      status: "available",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      borderColor: "border-purple-500/20",
    },
    {
      title: "Enkripsi & Dekripsi",
      description: "Lindungi data sensitif dengan algoritma enkripsi modern",
      icon: Lock,
      path: "/encryption",
      status: "coming-soon",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      borderColor: "border-green-500/20",
    },
    {
      title: "Hashing",
      description: "Generate hash untuk verifikasi integritas file dan data",
      icon: Hash,
      path: "/hashing",
      status: "coming-soon",
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      borderColor: "border-orange-500/20",
    },
  ];

  return (
    <div className="relative min-h-screen">
      {/* Hero Section */}
      <section className="relative z-10 px-6 py-16 lg:py-24">
        <div className="flex flex-col justify-center items-center gap-10 w-full max-w-6xl mx-auto min-h-[60vh]">
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="flex justify-center gap-2 mb-12">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 mb-6 border border-primary/10">
                <Shield className="w-10 h-10 text-primary" />
              </div>
              <div className="flex justify-center w-[500px]">
                <DecryptedText
                  text="KriptoLab"
                  speed={100}
                  maxIterations={20}
                  sequential={false}
                  animateOn="auto"
                  infinite={true}
                  encryptDuration={2000}
                  displayDuration={3000}
                  className="text-5xl lg:text-7xl font-bold mb-4 tracking-tight"
                  parentClassName="text-5xl lg:text-7xl font-bold mb-4 tracking-tight"
                  encryptedClassName="encrypted"
                />
              </div>
            </div>
            <p className="text-xl text-muted-foreground mb-2 font-medium">
              Platform Kriptografi Universal
            </p>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed text-center">
              Eksplorasi berbagai teknik kriptografi dan keamanan informasi
              dalam satu platform yang terintegrasi.
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-5xl">
            {features.map((feature) => (
              <Link
                key={feature.path}
                to={feature.status === "available" ? feature.path : "#"}
                className={feature.status === "coming-soon" ? "cursor-not-allowed" : ""}
              >
                <Card
                  className={`h-full border-border/50 bg-card/50 backdrop-blur-sm transition-all ${feature.status === "available"
                    ? "hover:border-primary/50 hover:shadow-lg cursor-pointer group"
                    : "opacity-60"
                    }`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between mb-2">
                      <div
                        className={`w-10 h-10 rounded-lg ${feature.bgColor} flex items-center justify-center ${feature.status === "available" ? "group-hover:scale-110 transition-transform" : ""
                          }`}
                      >
                        <feature.icon className={`w-5 h-5 ${feature.color}`} />
                      </div>
                      {feature.status === "coming-soon" && (
                        <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                          Segera
                        </span>
                      )}
                      {feature.status === "available" && (
                        <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-primary" />
                      )}
                    </div>
                    <CardTitle className="text-base">{feature.title}</CardTitle>
                    <CardDescription className="text-xs">
                      {feature.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="relative z-10 px-6 py-16 bg-muted/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4 flex items-center justify-center gap-3">
              <Sparkles className="w-7 h-7 text-primary" />
              Tentang KriptoLab
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Platform pembelajaran dan implementasi teknik-teknik kriptografi
              modern
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Image className="w-5 h-5 text-primary" />
                  Steganografi
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground leading-relaxed">
                <p>
                  Teknik menyembunyikan informasi dalam media digital tanpa
                  terdeteksi. KriptoLab mengimplementasikan metode LSB (Least
                  Significant Bit) untuk menyisipkan pesan dalam gambar.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-primary" />
                  Digital Signature
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground leading-relaxed">
                <p>
                  Mekanisme untuk memverifikasi keaslian dan integritas dokumen
                  digital. Menggunakan kriptografi asimetris untuk memastikan
                  dokumen tidak dimodifikasi.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Lock className="w-5 h-5 text-primary" />
                  Enkripsi Modern
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground leading-relaxed">
                <p>
                  Implementasi algoritma enkripsi untuk melindungi data
                  sensitif. Termasuk berbagai metode seperti AES, RSA, dan
                  algoritma hash untuk keamanan data.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Technology Stack */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm mt-8">
            <CardHeader>
              <CardTitle className="text-lg">Teknologi yang Digunakan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { icon: "⚛️", name: "React", desc: "UI Frontend" },
                  { icon: "🐍", name: "Python", desc: "Backend" },
                  { icon: "🧪", name: "Flask", desc: "Web Framework" },
                  { icon: "🖼️", name: "PIL", desc: "Image Processing" },
                ].map((tech) => (
                  <div
                    key={tech.name}
                    className="text-center bg-muted/30 rounded-lg p-4 border border-border/30"
                  >
                    <div className="text-2xl mb-2">{tech.icon}</div>
                    <h4 className="font-medium text-sm">{tech.name}</h4>
                    <p className="text-xs text-muted-foreground">{tech.desc}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
