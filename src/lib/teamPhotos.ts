import antonio400 from "@/assets/equipe/antonio-paulo-da-costa-carvalho-400.webp.asset.json";
import antonio760 from "@/assets/equipe/antonio-paulo-da-costa-carvalho-760.webp.asset.json";

// Retrato 4:5 já recortado pelo rosto; o navegador escolhe a largura pelo espaço e pela densidade da tela.
export const antonioPhoto = antonio760.url;
export const antonioPhotoSrcSet = `${antonio400.url} 400w, ${antonio760.url} 760w`;
