import polytechnique from "@/assets/polytechnique-douala.png.asset.json";
import sciences from "@/assets/universite-douala-sciences.png.asset.json";
import vogt from "@/assets/college-vogt.png.asset.json";

export function SchoolName({ name }: { name: string }) {
  const logo = name === "École Nationale Supérieure Polytechnique de Douala"
    ? polytechnique
    : name === "Université de Douala · Faculté des sciences"
      ? sciences
      : name === "Collège François-Xavier Vogt"
        ? vogt
        : undefined;
  return (
    <p className="school-name">
      {logo && <img src={logo.url} alt="" width={44} height={44} loading="lazy" />}
      {name}
    </p>
  );
}