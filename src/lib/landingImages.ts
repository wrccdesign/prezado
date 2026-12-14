import original0 from "@/assets/landing/reuniao-documentos.webp.asset.json";
import image0_0 from "@/assets/landing/optimized/reuniao-documentos-480.webp.asset.json";
import image0_1 from "@/assets/landing/optimized/reuniao-documentos-960.webp.asset.json";
import image0_2 from "@/assets/landing/optimized/reuniao-documentos-1344.webp.asset.json";
import original1 from "@/assets/landing/livros-juridicos.webp.asset.json";
import image1_0 from "@/assets/landing/optimized/livros-juridicos-480.webp.asset.json";
import image1_1 from "@/assets/landing/optimized/livros-juridicos-960.webp.asset.json";
import image1_2 from "@/assets/landing/optimized/livros-juridicos-1344.webp.asset.json";
import original2 from "@/assets/landing/justica-fontes.webp.asset.json";
import image2_0 from "@/assets/landing/optimized/justica-fontes-480.webp.asset.json";
import image2_1 from "@/assets/landing/optimized/justica-fontes-960.webp.asset.json";
import image2_2 from "@/assets/landing/optimized/justica-fontes-1344.webp.asset.json";
import original3 from "@/assets/landing/redacao-peticao.webp.asset.json";
import image3_0 from "@/assets/landing/optimized/redacao-peticao-480.webp.asset.json";
import image3_1 from "@/assets/landing/optimized/redacao-peticao-960.webp.asset.json";
import image3_2 from "@/assets/landing/optimized/redacao-peticao-1344.webp.asset.json";
import original4 from "@/assets/landing/profissional-escritorio.webp.asset.json";
import image4_0 from "@/assets/landing/optimized/profissional-escritorio-480.webp.asset.json";
import image4_1 from "@/assets/landing/optimized/profissional-escritorio-864.webp.asset.json";
import original5 from "@/assets/landing/fachada-tribunal.png.asset.json";
import image5_0 from "@/assets/landing/optimized/fachada-tribunal-480.webp.asset.json";
import image5_1 from "@/assets/landing/optimized/fachada-tribunal-960.webp.asset.json";
import image5_2 from "@/assets/landing/optimized/fachada-tribunal-1344.webp.asset.json";
import original6 from "@/assets/landing/mesa-calculos.png.asset.json";
import image6_0 from "@/assets/landing/optimized/mesa-calculos-480.webp.asset.json";
import image6_1 from "@/assets/landing/optimized/mesa-calculos-960.webp.asset.json";
import image6_2 from "@/assets/landing/optimized/mesa-calculos-1344.webp.asset.json";
import original7 from "@/assets/landing/advogada-revisao.png.asset.json";
import image7_0 from "@/assets/landing/optimized/advogada-revisao-480.webp.asset.json";
import image7_1 from "@/assets/landing/optimized/advogada-revisao-960.webp.asset.json";
import image7_2 from "@/assets/landing/optimized/advogada-revisao-1344.webp.asset.json";
import original8 from "@/assets/landing/painel-honorifico-tablet.webp.asset.json";
import image8_0 from "@/assets/landing/optimized/painel-honorifico-tablet-480.webp.asset.json";

// Immutable variants of the approved images; browsers select for slot width and pixel density.
const images: Record<string, { src: string; srcSet: string }> = {
  [original0.url]: { src: image0_2.url, srcSet: [`${image0_0.url} 480w`, `${image0_1.url} 960w`, `${image0_2.url} 1344w`].join(", ") },
  [original1.url]: { src: image1_2.url, srcSet: [`${image1_0.url} 480w`, `${image1_1.url} 960w`, `${image1_2.url} 1344w`].join(", ") },
  [original2.url]: { src: image2_2.url, srcSet: [`${image2_0.url} 480w`, `${image2_1.url} 960w`, `${image2_2.url} 1344w`].join(", ") },
  [original3.url]: { src: image3_2.url, srcSet: [`${image3_0.url} 480w`, `${image3_1.url} 960w`, `${image3_2.url} 1344w`].join(", ") },
  [original4.url]: { src: image4_1.url, srcSet: [`${image4_0.url} 480w`, `${image4_1.url} 864w`].join(", ") },
  [original5.url]: { src: image5_2.url, srcSet: [`${image5_0.url} 480w`, `${image5_1.url} 960w`, `${image5_2.url} 1344w`].join(", ") },
  [original6.url]: { src: image6_2.url, srcSet: [`${image6_0.url} 480w`, `${image6_1.url} 960w`, `${image6_2.url} 1344w`].join(", ") },
  [original7.url]: { src: image7_2.url, srcSet: [`${image7_0.url} 480w`, `${image7_1.url} 960w`, `${image7_2.url} 1344w`].join(", ") },
  [original8.url]: { src: original8.url, srcSet: [`${image8_0.url} 480w`, `${original8.url} 1000w`].join(", ") },
};

export function landingImageProps(src: string, sizes: string) {
  return { ...(images[src] ?? { src }), sizes, decoding: "async" as const };
}
