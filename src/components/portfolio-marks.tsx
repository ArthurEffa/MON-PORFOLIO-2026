import polytechnique from "@/assets/polytechnique-douala.png.asset.json";
import sciences from "@/assets/universite-douala-sciences-detoure.png";
import vogt from "@/assets/college-vogt-detoure.png";

export function SchoolName({ name }: { name: string }) {
  const logo = name === "École Nationale Supérieure Polytechnique de Douala"
    ? polytechnique.url
    : name === "Université de Douala · Faculté des sciences"
      ? sciences
      : name === "Collège François-Xavier Vogt"
        ? vogt
        : undefined;
  return (
    <p className="school-name">
      {logo && <img src={logo} alt="" width={44} height={44} loading="lazy" />}
      {name}
    </p>
  );
}