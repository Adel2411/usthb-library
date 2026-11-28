import Image from "next/image";
import { withBase } from "@/lib/base-path";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
      <h1>
        <Image
          src={withBase("/brand/logo-full-dark.svg")}
          alt="USTHB Library"
          width={341}
          height={64}
          preload
        />
      </h1>
      <p className="text-text-muted">
        Bientôt disponible · Coming soon
      </p>
    </main>
  );
}
