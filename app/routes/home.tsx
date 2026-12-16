import type { Route } from "./+types/home";
import { AntivirusLanding } from "../components/AntivirusLanding";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Antivirus.tj | Ҳифзи ҳаёти рақамии шумо" },
    { name: "description", content: "Антивируси боэътимод барои компютер, телефон ва планшетҳои шумо." },
  ];
}

export default function Home() {
  return <AntivirusLanding />;
}
