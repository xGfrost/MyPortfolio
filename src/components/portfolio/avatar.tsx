import Image from "next/image";

export default function Avatar({ large = false }: { large?: boolean }) {
  return <span className={`brand-avatar ${large ? "brand-avatar-large" : ""}`}><Image src="/images/avatar.webp" alt="Fadel’s illustrated avatar wearing glasses and blue headphones" width={large ? 160 : 48} height={large ? 160 : 48} priority={!large} /></span>;
}
