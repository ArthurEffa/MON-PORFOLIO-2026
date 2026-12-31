import polytechnique from "@/assets/polytechnique-douala.png.asset.json";
import sciences from "@/assets/universite-douala-sciences-detoure.png";
import vogt from "@/assets/college-vogt-detoure.png";

const logos = new Map([
  ["École Nationale Supérieure Polytechnique de Douala", polytechnique.url],
  ["Université de Douala · Faculté des sciences", sciences],
  ["Collège François-Xavier Vogt", vogt],
]);

// The logo chosen in the administration, else the one supplied for that school.
export function SchoolLogo({ name, chosen }: { name: string; chosen: string | undefined }) {
  const logo = chosen ?? logos.get(name);
  return <span className="school-logo">{logo && <img src={logo} alt="" width={60} height={60} loading="lazy" />}</span>;
}
