import { useEffect } from "react";
import { Link } from "react-router-dom";
import Button from "./components/Button.jsx";
import { requestSampleRequest } from "./requests/sample-requests";

function App() {
    useEffect(() => {
        requestSampleRequest({ message: "Ping" })
            .then((data) => console.log(data.user_message))
            .catch((error) => console.error(error.status, error.message));
    }, []);

    return (
        <>
            <div className="min-h-screen bg-base-200 text-base-content flex items-center">
                <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-12">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div className="lg:col-span-2 card bg-base-100 shadow hover:shadow-lg transition-shadow">
                            <div className="card-body p-4 sm:p-6 md:p-8">
                                <span className="text-2xl sm:text-3xl font-bold">Blur Teknoloji</span>
                                <span className="text-base sm:text-lg font-semibold">
                                    Tam Zamanlı Full-Stack Pozisyonu
                                </span>
                                <span className="font-semibold">Kodlama Mülakatı</span>
                            </div>
                        </div>

                        <div className="card bg-base-100 shadow hover:shadow-lg transition-shadow">
                            <div className="card-body p-4 sm:p-6 md:p-8">
                                <span className="text-sm sm:text-base">
                                    Mülakat kodlama mücadelesine hoşgeldiniz!
                                </span>
                                <span className="text-sm sm:text-base">
                                    Proje içerik ve gerekçelerini <code>README.md</code> dosyasında bulabilirsiniz.
                                </span>
                                <span className="text-sm sm:text-base font-semibold">Başarılar dileriz!</span>
                            </div>
                        </div>

                        <div className="card bg-base-100 shadow hover:shadow-lg transition-shadow">
                            <div className="card-body p-4 sm:p-6 md:p-8">
                                <span className="text-sm sm:text-base">
                                    Oluşturacağınız yeni sayfaya erişim sağlayacak öğeyi (buton, link vs.) buraya ekleyiniz.
                                </span>

                                <div className="mt-4">
                                    <Button
                                        as={Link}
                                        to="/enterprises"
                                        variant="blue"
                                        fullWidth
                                        className="sm:w-auto"
                                        aria-label="Şirketler sayfasına git"
                                    >
                                        Şirketler sayfasına git
                                    </Button>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
}

export default App;
